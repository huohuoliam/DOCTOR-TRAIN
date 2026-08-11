"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { respiratoryCases, getCaseById, getDifficultyColor, type PatientCase } from "@/lib/respiratory-cases";

interface ChatMessage {
  id: string;
  role: "doctor" | "patient" | "system";
  content: string;
  timestamp: string;
}

type PagePhase = "home" | "chat" | "evaluating";

interface Props {
  onBack: () => void;
}

function generateId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

function formatFullTime(date: Date): string {
  return (
    date.getFullYear() +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0") +
    " " +
    date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  );
}

export default function RespiratoryTraining({ onBack }: Props) {
  const [phase, setPhase] = useState<PagePhase>("home");
  const [doctorName, setDoctorName] = useState("");
  const [nameError, setNameError] = useState("");
  const [selectedCase, setSelectedCase] = useState<PatientCase | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [violationSuspended, setViolationSuspended] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<string>("");
  const [simulatedTime, setSimulatedTime] = useState<Date>(new Date());

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 流式获取AI响应
  const streamAIResponse = useCallback(
    async (caseId: string, action: string, msgs: ChatMessage[], messageIndex: number) => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const apiMessages = msgs.slice(0, messageIndex + 1).map((m) => ({
        role: m.role === "doctor" ? "user" : m.role === "patient" ? "assistant" : "user",
        content: m.content,
      }));

      try {
        const res = await fetch("/api/respiratory/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ caseId, action, messages: apiMessages }),
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("响应失败");
        if (!res.body) throw new Error("无响应体");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";

        // 添加空消息占位
        const msgId = generateId();
        setMessages((prev) => {
          const next = [...prev];
          // 找最后一个患者/系统消息位置，用流式填充
          const lastIdx = next.length - 1;
          if (next[lastIdx]?.role === "patient" && next[lastIdx]?.content === "") {
            next[lastIdx] = { ...next[lastIdx], id: msgId };
          } else {
            next.push({ id: msgId, role: "patient", content: "", timestamp: formatFullTime(new Date()) });
          }
          return next;
        });

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  fullContent += parsed.content;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === msgId ? { ...m, content: fullContent } : m
                    )
                  );
                }
              } catch {
                // ignore
              }
            }
          }
        }

        // 判断是否为系统违规消息
        const isSystem = fullContent.startsWith("系统：");
        if (isSystem) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === msgId ? { ...m, role: "system" } : m
            )
          );
          setViolationSuspended(true);
        } else {
          // 更新模拟时间
          setSimulatedTime((prev) => new Date(prev.getTime() + 2 * 60 * 1000));
        }

        return fullContent;
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return "";
        console.error("AI响应失败:", err);
        throw err;
      } finally {
        abortRef.current = null;
      }
    },
    []
  );

  // 选择病例开始训练
  const handleStartCase = async (caseItem: PatientCase) => {
    if (!doctorName.trim()) {
      setNameError("请输入您的姓名");
      return;
    }
    setNameError("");
    setSelectedCase(caseItem);
    setPhase("chat");
    setViolationSuspended(false);
    setEvaluationResult("");
    setIsEvaluating(false);

    // 首条消息：主诉卡
    const welcomeMsg: ChatMessage = {
      id: generateId(),
      role: "system",
      content: `患者主诉卡：患者${caseItem.patientProfile.gender}，${caseItem.patientProfile.age}岁，主诉：${caseItem.patientProfile.complaint}`,
      timestamp: formatFullTime(new Date()),
    };
    setMessages([welcomeMsg]);
    setSimulatedTime(new Date());
  };

  // 发送消息
  const handleSend = async () => {
    if (!inputValue.trim() || isLoading || !selectedCase) return;
    const text = inputValue.trim();
    setInputValue("");

    // 违规挂起状态，只能输入"继续问诊"
    if (violationSuspended && text !== "继续问诊") {
      const remindMsg: ChatMessage = {
        id: generateId(),
        role: "system",
        content: "系统：请输入「继续问诊」继续练习。",
        timestamp: formatFullTime(new Date()),
      };
      setMessages((prev) => [...prev, remindMsg]);
      return;
    }

    // 结束问诊
    if (text === "结束问诊") {
      await handleEndSession();
      return;
    }

    // 继续问诊（从挂起恢复）
    if (violationSuspended && text === "继续问诊") {
      setViolationSuspended(false);
      // 不添加"继续问诊"到消息列表，直接让AI继续回复
      setIsLoading(true);
      try {
        await streamAIResponse(selectedCase.id, "resume", messages, messages.length - 1);
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
      return;
    }

    const doctorMsg: ChatMessage = {
      id: generateId(),
      role: "doctor",
      content: text,
      timestamp: formatFullTime(new Date()),
    };

    const newMessages = [...messages, doctorMsg];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      await streamAIResponse(selectedCase.id, "chat", newMessages, newMessages.length - 1);
    } catch {
      // 错误处理
    } finally {
      setIsLoading(false);
      setViolationSuspended((prev) => prev); // 保持当前状态
    }
  };

  // 结束问诊
  const handleEndSession = async () => {
    if (!selectedCase) return;
    setIsEvaluating(true);
    setPhase("evaluating");

    try {
      const res = await fetch("/api/respiratory/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: selectedCase.id,
          action: "evaluate",
          messages: messages.map((m) => ({
            role: m.role === "doctor" ? "user" : m.role === "patient" ? "assistant" : "user",
            content: m.content,
          })),
        }),
      });

      if (!res.ok) throw new Error("评估失败");

      const reader = res.body?.getReader();
      if (!reader) throw new Error("无响应流");

      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                fullText += parsed.content;
                setEvaluationResult(fullText);
              }
            } catch {
              // ignore
            }
          }
        }
      }
    } catch (err) {
      console.error("评估失败:", err);
      setEvaluationResult("评估失败，请重试。");
    }
  };

  // 重新开始
  const handleRestart = () => {
    setPhase("home");
    setSelectedCase(null);
    setMessages([]);
    setEvaluationResult("");
    setViolationSuspended(false);
    setIsEvaluating(false);
  };

  // 键盘回车
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ===== 首页 =====
  if (phase === "home") {
    const baseCount = respiratoryCases.filter((c) => c.difficulty === "基础").length;
    const advancedCount = respiratoryCases.filter((c) => c.difficulty === "进阶").length;
    const complexCount = respiratoryCases.filter((c) => c.difficulty === "复杂").length;

    return (
      <div className="min-h-screen bg-[#f5f5f5] pt-[60px]">
        <div className="max-w-[1200px] mx-auto px-6 py-8">
          {/* 返回按钮 */}
          <button
            onClick={onBack}
            className="mb-6 text-sm text-[#666] hover:text-[#37B092] flex items-center gap-1 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回训练仓
          </button>

          {/* 标题 + 姓名输入 */}
          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <h1 className="text-xl font-bold text-[#1a1a1a] mb-2">呼吸内科 — AI接诊训练室</h1>
            <p className="text-sm text-[#666] mb-6">模拟真实问诊场景，提升接诊能力与服务规范</p>

            <div className="flex items-end gap-4 flex-wrap">
              <div className="flex-1 min-w-[200px] max-w-sm">
                <label className="block text-sm text-[#333] mb-2">
                  医生姓名 <span className="text-[#dc2626]">*</span>
                </label>
                <input
                  type="text"
                  value={doctorName}
                  onChange={(e) => {
                    setDoctorName(e.target.value);
                    setNameError("");
                  }}
                  placeholder="请输入您的姓名"
                  className="w-full px-3 py-2 border border-[#e5e7eb] rounded-lg text-sm focus:outline-none focus:border-[#37B092] focus:ring-1 focus:ring-[#37B092]/30"
                />
                {nameError && <p className="text-xs text-[#dc2626] mt-1">{nameError}</p>}
              </div>
              <div className="text-sm text-[#666]">
                共 <span className="font-semibold text-[#37B092]">{respiratoryCases.length}</span> 个病例
              </div>
            </div>
          </div>

          {/* 统计卡片 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-[#37B092]">{respiratoryCases.length}</div>
              <div className="text-xs text-[#666] mt-1">全部病例</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">{baseCount}</div>
              <div className="text-xs text-[#666] mt-1">基础</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-orange-500">{advancedCount}</div>
              <div className="text-xs text-[#666] mt-1">进阶</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-red-500">{complexCount}</div>
              <div className="text-xs text-[#666] mt-1">复杂</div>
            </div>
          </div>

          {/* 病例列表 */}
          <h2 className="text-base font-semibold text-[#1a1a1a] mb-4">选择病例开始训练</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {respiratoryCases.map((c) => (
              <button
                key={c.id}
                onClick={() => handleStartCase(c)}
                className="bg-white rounded-xl p-5 shadow-sm text-left hover:shadow-md hover:-translate-y-0.5 transition-all border border-transparent hover:border-[#37B092]/30 group"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${getDifficultyColor(c.difficulty)}`}>
                    {c.difficulty}
                  </span>
                  <svg
                    className="w-5 h-5 text-[#ccc] group-hover:text-[#37B092] transition-colors"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <h3 className="font-semibold text-[#1a1a1a] mb-2">{c.title}</h3>
                <p className="text-xs text-[#666] mb-3 line-clamp-2">{c.description}</p>
                <div className="flex items-center gap-2 text-xs text-[#999]">
                  <span>👤 {c.patientProfile.age}岁{c.patientProfile.gender}</span>
                  <span>·</span>
                  <span className="truncate">{c.patientProfile.complaint}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-3">
                  {c.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 bg-[#f0f9ff] text-[#0284c7] rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ===== 评估报告页 =====
  if (phase === "evaluating" || (phase === "chat" && evaluationResult)) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] pt-[60px]">
        <div className="max-w-[900px] mx-auto px-6 py-8">
          {/* 顶部栏 */}
          <div className="bg-white rounded-xl p-4 shadow-sm mb-6 flex items-center justify-between">
            <button
              onClick={handleRestart}
              className="text-sm text-[#666] hover:text-[#37B092] flex items-center gap-1 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              返回病例列表
            </button>
            <h2 className="text-base font-semibold text-[#1a1a1a]">问诊服务质量评估报告</h2>
            <div className="text-sm text-[#37B092] font-medium">
              {selectedCase?.title}
            </div>
          </div>

          {/* 评估内容 */}
          <div className="bg-white rounded-xl p-6 shadow-sm min-h-[400px] whitespace-pre-wrap text-sm leading-relaxed text-[#333]">
            {evaluationResult || (
              <div className="flex items-center justify-center h-[300px] text-[#999]">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-2 border-[#37B092] border-t-transparent rounded-full animate-spin" />
                  <span>正在生成评估报告...</span>
                </div>
              </div>
            )}
          </div>

          {evaluationResult && (
            <div className="mt-6 flex justify-center gap-4">
              <button
                onClick={handleRestart}
                className="px-6 py-2.5 bg-[#37B092] text-white text-sm font-medium rounded-lg hover:bg-[#2d9a7e] transition-colors"
              >
                再练一次
              </button>
              <button
                onClick={() => setPhase("chat")}
                className="px-6 py-2.5 border border-[#e5e7eb] text-[#666] text-sm font-medium rounded-lg hover:bg-[#f9fafb] transition-colors"
              >
                查看对话记录
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ===== 聊天页 =====
  const caseInfo = selectedCase;

  return (
    <div className="h-screen flex flex-col pt-[60px] bg-[#f5f5f5]">
      {/* 顶部栏 */}
      <div className="bg-white border-b border-[#eee] px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={handleRestart}
            className="text-[#666] hover:text-[#37B092] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="w-10 h-10 rounded-full bg-[#E8F5F0] flex items-center justify-center text-lg">
            {caseInfo?.patientProfile.gender === "女" ? "👩" : "👨"}
          </div>
          <div>
            <div className="font-medium text-[#1a1a1a] text-sm">
              {caseInfo?.patientProfile.age}岁{caseInfo?.patientProfile.gender}性患者
            </div>
            <div className="text-xs text-[#999]">{caseInfo?.patientProfile.complaint}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-[#999] mr-2">
            模拟时间：{formatTime(simulatedTime)}
          </div>
          <span className={`text-xs px-2 py-1 rounded-full border ${getDifficultyColor(caseInfo?.difficulty || "基础")}`}>
            {caseInfo?.difficulty}
          </span>
          <button
            onClick={handleEndSession}
            disabled={isLoading}
            className="px-3 py-1.5 text-sm border border-[#e5e7eb] text-[#666] rounded-lg hover:bg-[#f9fafb] transition-colors disabled:opacity-50"
          >
            结束问诊
          </button>
        </div>
      </div>

      {/* 违规挂起提示条 */}
      {violationSuspended && (
        <div className="bg-[#FFF1F0] border-b border-[#FFCCC7] px-6 py-2 text-sm text-[#dc2626] flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          当前问诊已挂起，请阅读违规提示后输入「继续问诊」恢复训练。
        </div>
      )}

      {/* 消息区 */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "doctor" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[75%] ${msg.role === "doctor" ? "order-2" : "order-1"}`}>
                {msg.role === "patient" && (
                  <div className="text-xs text-[#999] mb-1 px-1">
                    患者 · {msg.timestamp.slice(11, 16)}
                  </div>
                )}
                {msg.role === "doctor" && (
                  <div className="text-xs text-[#999] mb-1 px-1 text-right">
                    {doctorName || "医生"} · {msg.timestamp.slice(11, 16)}
                  </div>
                )}
                {msg.role === "system" ? (
                  <div className="bg-[#FFF1F0] border border-[#FFCCC7] text-[#dc2626] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </div>
                ) : (
                  <div
                    className={`rounded-xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "doctor"
                        ? "bg-[#37B092] text-white"
                        : "bg-white border border-[#e5e7eb] text-[#333]"
                    }`}
                  >
                    {msg.content || <span className="opacity-50">...</span>}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && messages[messages.length - 1]?.role === "doctor" && (
            <div className="flex justify-start">
              <div className="bg-white border border-[#e5e7eb] rounded-xl px-4 py-2.5">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-[#ccc] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-[#ccc] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-[#ccc] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 输入区 */}
      <div className="flex-shrink-0 bg-white border-t border-[#eee] px-6 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3">
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={violationSuspended ? "请输入「继续问诊」恢复训练" : "输入回复内容，Enter 发送，Shift+Enter 换行"}
              className="flex-1 px-3 py-2 border border-[#e5e7eb] rounded-lg text-sm resize-none focus:outline-none focus:border-[#37B092] focus:ring-1 focus:ring-[#37B092]/30"
              rows={2}
              disabled={isEvaluating}
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading || isEvaluating}
              className="px-5 py-2 bg-[#37B092] text-white text-sm font-medium rounded-lg hover:bg-[#2d9a7e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end"
            >
              发送
            </button>
          </div>
          <div className="flex gap-2 mt-2 text-xs text-[#999]">
            <span>快捷操作：</span>
            <button
              onClick={() => setInputValue("结束问诊")}
              className="text-[#37B092] hover:underline"
              disabled={isLoading || isEvaluating}
            >
              结束问诊
            </button>
            {violationSuspended && (
              <button
                onClick={() => setInputValue("继续问诊")}
                className="text-[#dc2626] hover:underline"
              >
                继续问诊
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
