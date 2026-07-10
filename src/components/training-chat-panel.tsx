"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ArrowLeft, Send, RotateCcw } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface TrainingChatPanelProps {
  deptName: string;
  deptKey: string;
  caseIndex: number;
  caseName: string;
  chatKey: string;
  initialMessages?: Message[];
  onSave?: (chatKey: string, msgs: Message[]) => void;
  onBack: () => void;
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content: "医生您好，我是ai患者，您可以点击下方「开始」和我开始对话",
};

export function TrainingChatPanel({
  deptName,
  deptKey,
  caseIndex,
  caseName,
  chatKey,
  initialMessages,
  onSave,
  onBack,
}: TrainingChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>(
    initialMessages && initialMessages.length > 0
      ? initialMessages
      : [WELCOME_MESSAGE]
  );
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 同步聊天记录到父组件（messages 真的变化时才调用，避免循环）
  useEffect(() => {
    onSave?.(chatKey, messages);
  }, [messages, chatKey, onSave]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (heartbeatRef.current) clearTimeout(heartbeatRef.current);
    };
  }, []);

  // 滚动到底部
  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // 重置心跳计时器：如果超过 8 秒没收到数据，强制结束
  const resetHeartbeat = useCallback((aiMsgId: string, fullText: string) => {
    if (heartbeatRef.current) clearTimeout(heartbeatRef.current);
    heartbeatRef.current = setTimeout(() => {
      console.warn("[TrainingChat] 流式响应超时，强制结束");
      abortRef.current?.abort();
      // 兜底：如果有内容就保留，没有就显示错误
      if (!fullText) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? { ...m, content: "响应超时，请点击重新开始或检查网络。" }
              : m
          )
        );
      }
      setIsLoading(false);
    }, 8000);
  }, []);

  const clearHeartbeat = useCallback(() => {
    if (heartbeatRef.current) {
      clearTimeout(heartbeatRef.current);
      heartbeatRef.current = null;
    }
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      const userMsg: Message = {
        id: generateId(),
        role: "user",
        content: trimmed,
      };
      const aiMsgId = generateId();
      let accumulated = "";

      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: aiMsgId, role: "assistant", content: "" },
      ]);
      setIsLoading(true);
      scrollToBottom();

      // 取消上一个请求（如果存在）
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      // 启动心跳
      resetHeartbeat(aiMsgId, accumulated);

      try {
        const currentMessages = [...messages, userMsg];
        const res = await fetch("/api/training/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            messages: currentMessages.slice(-10),
            userId: "dr-" + Math.random().toString(36).slice(2, 8),
            dept: deptKey,
            caseIndex: caseIndex,
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("无响应流");

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // 按 SSE 事件分割（\n\n）
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() ?? "";

          for (const chunk of chunks) {
            if (!chunk.trim()) continue;

            const lines = chunk.split("\n");
            for (const line of lines) {
              if (!line.startsWith("data: ")) continue;
              const payload = line.slice(6).trim();
              if (payload === "[DONE]" || !payload) continue;

              try {
                const obj = JSON.parse(payload);
                if (typeof obj.content === "string" && obj.content) {
                  accumulated += obj.content;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === aiMsgId ? { ...m, content: accumulated } : m
                    )
                  );
                  // 收到数据，重置心跳
                  resetHeartbeat(aiMsgId, accumulated);
                }
              } catch (e) {
                // 忽略单条解析失败
                console.warn("[TrainingChat] 解析失败:", payload.slice(0, 50));
              }
            }
          }
        }

        // 正常结束：如果一直没内容，显示兜底
        if (!accumulated) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId
                ? { ...m, content: "抱歉，未收到回复，请重试。" }
                : m
            )
          );
        }
      } catch (err) {
        const name = (err as Error)?.name;
        if (name !== "AbortError") {
          console.error("[TrainingChat] 请求错误:", err);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId
                ? {
                    ...m,
                    content:
                      accumulated || "网络异常，请检查网络后重试。",
                  }
                : m
            )
          );
        }
      } finally {
        clearHeartbeat();
        setIsLoading(false);
        abortRef.current = null;
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    },
    [
      isLoading,
      messages,
      deptKey,
      caseIndex,
      resetHeartbeat,
      clearHeartbeat,
      scrollToBottom,
    ]
  );

  const handleSend = useCallback(() => {
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput("");
    sendMessage(text);
  }, [input, isLoading, sendMessage]);

  const handleQuickSend = useCallback(
    (text: string) => {
      if (isLoading) return;
      sendMessage(text);
    },
    [isLoading, sendMessage]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  // 手动重置（万一卡住了可以点这个）
  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    clearHeartbeat();
    setIsLoading(false);
  }, [clearHeartbeat]);

  // 重新开始：清空对话记录
  const handleRestart = useCallback(() => {
    if (isLoading) return;
    if (!confirm("确定要重新开始吗？当前对话记录将被清空。")) return;
    abortRef.current?.abort();
    clearHeartbeat();
    setIsLoading(false);
    setMessages([WELCOME_MESSAGE]);
  }, [isLoading, clearHeartbeat]);

  return (
    <div className="w-full">
      {/* Banner */}
      <div
        className="w-full py-10 text-center"
        style={{
          background: "linear-gradient(180deg, rgba(55,176,146,0.12) 0%, rgba(55,176,146,0.02) 100%)",
        }}
      >
        <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#37B092] shadow-sm">
          <span>🤖</span>
          <span>AI模拟训练仓</span>
        </div>
        <h1 className="text-xl font-bold text-[#1a1a1a]">
          <span className="text-[#37B092]">{deptName}</span> - {caseName}
        </h1>
      </div>

      {/* Chat container */}
      <div className="mx-auto max-w-[900px] px-6 -mt-4">
        <div className="flex flex-col rounded-xl bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]" style={{ height: "calc(100vh - 280px)", minHeight: "500px" }}>
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-[#eee] px-5 py-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1 text-sm text-[#666] hover:text-[#37B092] transition-colors"
            >
              <ArrowLeft size={16} />
              返回病例选择
            </button>
            <div className="flex items-center gap-2">
              {!isLoading && (
                <button
                  onClick={handleRestart}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#eee] text-[#37B092] transition-all hover:bg-[#F0FBF7]"
                >
                  <RotateCcw size={14} />
                  重新开始
                </button>
              )}
              {isLoading && (
                <button
                  onClick={handleReset}
                  className="p-1.5 rounded-lg text-[#999] hover:bg-gray-100 transition-colors"
                  title="重置连接"
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto px-5 py-4 bg-[#fafafa]">
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center mr-3 flex-shrink-0 text-white text-sm font-bold"
                      style={{ backgroundColor: "#37B092" }}
                    >
                      患
                    </div>
                  )}
                  <div
                    className="max-w-[70%] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap"
                    style={{
                      backgroundColor: msg.role === "user" ? "#37B092" : "#ffffff",
                      color: msg.role === "user" ? "#ffffff" : "#333",
                      borderRadius:
                        msg.role === "user"
                          ? "16px 4px 16px 16px"
                          : "4px 16px 16px 16px",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                    }}
                  >
                    {msg.content ? (
                      msg.content
                    ) : (
                      <div className="flex items-center gap-2 py-1 min-w-[100px]">
                        <div className="flex gap-1">
                          <span
                            className="w-2 h-2 rounded-full animate-bounce"
                            style={{
                              backgroundColor: "#37B092",
                              animationDelay: "0ms",
                            }}
                          />
                          <span
                            className="w-2 h-2 rounded-full animate-bounce"
                            style={{
                              backgroundColor: "#37B092",
                              animationDelay: "150ms",
                            }}
                          />
                          <span
                            className="w-2 h-2 rounded-full animate-bounce"
                            style={{
                              backgroundColor: "#37B092",
                              animationDelay: "300ms",
                            }}
                          />
                        </div>
                        <span className="text-xs text-[#999]">
                          患者输入中...
                        </span>
                      </div>
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center ml-3 flex-shrink-0 text-white text-sm font-bold"
                      style={{ backgroundColor: "#2D9A7E" }}
                    >
                      医
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input area */}
          <div className="border-t border-[#eee] bg-white px-5 py-4">
            {/* Quick action buttons */}
            <div className="flex flex-wrap gap-2 mb-3">
              <button
                onClick={() => handleQuickSend("开始")}
                disabled={isLoading}
                className="px-4 py-1.5 text-sm font-medium rounded-lg border transition-all hover:bg-[#F0FBF7] disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  borderColor: "#D5EDE5",
                  color: "#37B092",
                  backgroundColor: "#EDF7F3",
                }}
              >
                ▶ 开始
              </button>
              <button
                onClick={() => handleQuickSend("继续问诊")}
                disabled={isLoading}
                className="px-4 py-1.5 text-sm font-medium rounded-lg border transition-all hover:bg-[#F0FBF7] disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  borderColor: "#D5EDE5",
                  color: "#37B092",
                  backgroundColor: "#EDF7F3",
                }}
              >
                ⏭ 继续问诊
              </button>
              <button
                onClick={() => handleQuickSend("结束问诊")}
                disabled={isLoading}
                className="px-4 py-1.5 text-sm font-medium rounded-lg border transition-all hover:bg-[#FFF5F5] disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  borderColor: "#FFCCC7",
                  color: "#dc2626",
                  backgroundColor: "#FFF1F0",
                }}
              >
                ✕ 结束问诊
              </button>
            </div>
            <div className="flex items-end gap-3">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入您的问诊问题，Enter 发送，Shift+Enter 换行..."
                className="flex-1 resize-none px-4 py-2.5 text-sm border border-[#eee] rounded-lg focus:outline-none focus:border-[#37B092] focus:ring-1 focus:ring-[#37B092]/20 min-h-[44px] max-h-32"
                rows={1}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="px-5 py-2.5 text-white text-sm font-medium rounded-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 min-w-[80px] justify-center"
                style={{ backgroundColor: "#37B092" }}
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin"
                      width={14}
                      height={14}
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeOpacity="0.25"
                      />
                      <path
                        d="M12 2a10 10 0 0 1 10 10"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                    发送中
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    发送
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
