"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { RESP_CASES, type RespCase } from "@/lib/respiratory-cases";

type MessageRole = "doctor" | "patient" | "report" | "system";
interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  isStreaming?: boolean;
  timestamp?: string;
}

type Phase = "select" | "chatting" | "violation_pause" | "evaluating" | "completed";

interface EvaluationResult {
  score: number;
  deductions: Array<{ category: string; item: string; points: number }>;
  highlights: string[];
  suggestions: string[];
  isZeroScore: boolean;
  zeroScoreReason: string | null;
}

export default function RespiratoryTraining({ onBack }: { onBack: () => void }) {
  const [phase, setPhase] = useState<Phase>("select");
  const [selectedCase, setSelectedCase] = useState<RespCase | null>(null);
  const [doctorName, setDoctorName] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [deductionCount, setDeductionCount] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const generateId = () => `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const getTimeStr = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  };

  // 流式发送消息
  const streamResponse = useCallback(
    async (
      chatMessages: Array<{ role: "user" | "assistant"; content: string }>,
      action: "chat" | "evaluate",
      caseId?: string
    ): Promise<string> => {
      setIsStreaming(true);
      abortControllerRef.current = new AbortController();

      const assistantMsgId = generateId();
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: action === "evaluate" ? "report" : "patient",
          content: "",
          isStreaming: true,
        },
      ]);

      try {
        const url =
          action === "evaluate"
            ? "/api/respiratory/chat"
            : "/api/respiratory/chat";
        const method = action === "evaluate" ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ caseId: caseId || selectedCase?.id, messages: chatMessages, action }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) throw new Error("请求失败");

        const reader = response.body?.getReader();
        if (!reader) throw new Error("无法读取响应流");

        const decoder = new TextDecoder();
        let fullContent = "";
        let buffer = "";
        let evalResult: EvaluationResult | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (data === "[DONE]") continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.type === "result" && parsed.result) {
                  evalResult = parsed.result;
                } else if (parsed.content) {
                  fullContent += parsed.content;
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantMsgId ? { ...m, content: fullContent } : m
                    )
                  );
                }
              } catch {
                // skip parse errors
              }
            }
          }
        }

        setMessages((prev) =>
          prev.map((m) => {
            if (m.id === assistantMsgId) {
              return { ...m, isStreaming: false, timestamp: getTimeStr() };
            }
            return m;
          })
        );

        if (evalResult) {
          setEvaluation(evalResult);
        }

        return fullContent;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return "";
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, content: "网络错误，请重试。", isStreaming: false }
              : m
          )
        );
        return "";
      } finally {
        setIsStreaming(false);
      }
    },
    [selectedCase]
  );

  // 违规检测
  const checkForViolation = (response: string): { hasViolation: boolean; isHighRisk: boolean } => {
    const hasViolation = response.includes("违规警告") || response.includes("发现违规");
    const isHighRisk =
      response.includes("一票否决") ||
      response.includes("辱骂") ||
      response.includes("人身攻击");
    return { hasViolation, isHighRisk };
  };

  // 选择病例并开始
  const handleSelectCase = async (caseInfo: RespCase) => {
    if (!doctorName.trim()) return;
    setSelectedCase(caseInfo);
    setPhase("chatting");
    setMessages([]);
    setDeductionCount(0);
    setEvaluation(null);

    // 直接添加患者首条消息
    const patientMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "patient",
      content: `医生您好，我${caseInfo.patientProfile.complaint || "不舒服好几天了"}，想请您看看是怎么回事。`,
      timestamp: Date.now().toString(),
    };
    setMessages([patientMsg]);
  };

  // 发送消息
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isStreaming || !selectedCase) return;

    const doctorMessage = inputValue.trim();
    setInputValue("");

    setMessages((prev) => [
      ...prev,
      { id: generateId(), role: "doctor", content: doctorMessage, timestamp: getTimeStr() },
    ]);

    // 构建对话历史
    const chatHistory = messages
      .filter((m) => m.role === "patient" || m.role === "doctor")
      .map((m) => ({
        role: (m.role === "patient" ? "assistant" : "user") as "user" | "assistant",
        content: m.content,
      }));
    chatHistory.push({ role: "user", content: doctorMessage });

    const response = await streamResponse(chatHistory, "chat");

    // 检查违规
    const { hasViolation, isHighRisk } = checkForViolation(response);
    if (hasViolation) {
      setDeductionCount((prev) => prev + 1);
      if (isHighRisk) {
        setPhase("violation_pause");
      }
    }
  };

  // 违规后继续
  const handleContinue = async () => {
    setPhase("chatting");

    const chatHistory = messages
      .filter((m) => m.role === "patient" || m.role === "doctor")
      .map((m) => ({
        role: (m.role === "patient" ? "assistant" : "user") as "user" | "assistant",
        content: m.content,
      }));
    chatHistory.push({ role: "user", content: "继续问诊" });

    await streamResponse(chatHistory, "chat");
  };

  // 结束问诊
  const handleEndConsultation = async () => {
    if (!selectedCase) return;
    setPhase("evaluating");

    const chatHistory = messages
      .filter((m) => m.role === "patient" || m.role === "doctor")
      .map((m) => ({
        role: (m.role === "patient" ? "assistant" : "user") as "user" | "assistant",
        content: m.content,
      }));

    await streamResponse(chatHistory, "evaluate");
    setPhase("completed");
  };

  // 重新开始
  const handleRestart = () => {
    setPhase("select");
    setSelectedCase(null);
    setMessages([]);
    setEvaluation(null);
    setDeductionCount(0);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // ====== 病例选择页 ======
  if (phase === "select") {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-6 h-14 flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 -ml-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-base font-semibold text-gray-800">呼吸内科训练仓</h1>
          </div>
        </header>

        <div className="flex-1 max-w-3xl mx-auto w-full px-6 py-8">
          {/* 医生姓名 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              医生姓名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              placeholder="请输入您的姓名"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#2D9A7E] focus:ring-1 focus:ring-[#2D9A7E] transition-colors"
            />
          </div>

          {/* 病例列表 */}
          <h2 className="text-sm font-semibold text-gray-800 mb-3">选择病例</h2>
          <div className="space-y-3">
            {RESP_CASES.map((c: RespCase) => (
              <button
                key={c.id}
                onClick={() => handleSelectCase(c)}
                disabled={!doctorName.trim()}
                className="w-full bg-white rounded-xl shadow-sm border border-gray-200 p-5 text-left hover:border-[#37B092] hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#E8F5F0] flex items-center justify-center text-2xl flex-shrink-0">
                    {c.title.includes("哮喘") ? "😮" : c.title.includes("肺炎") ? "🌡️" : "🫁"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-800">{c.title}</span>
                      <span className="text-xs text-gray-500">{c.difficulty}</span>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">
                      {c.patientProfile.gender}性 · {c.patientProfile.age}岁
                    </p>
                    <p className="text-sm text-gray-600 line-clamp-2">{c.patientProfile.complaint}</p>
                  </div>
                  <div className="text-[#37B092] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 聊天界面（含违规暂停、评估中、已完成）
  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleRestart}
              className="p-2 -ml-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-sm font-semibold text-gray-800">{selectedCase?.title}</h1>
              <p className="text-xs text-gray-500">
                {selectedCase?.patientProfile.gender}性 · {selectedCase?.patientProfile.age}岁
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {deductionCount > 0 && (
              <span className="px-2.5 py-1 bg-red-50 text-red-600 text-xs font-medium rounded-full">
                违规 {deductionCount} 次
              </span>
            )}
            {phase === "chatting" && (
              <button
                onClick={handleEndConsultation}
                disabled={isStreaming}
                className="px-3 py-1.5 bg-[#37B092] text-white text-xs font-medium rounded-lg hover:bg-[#2D9A7E] transition-colors disabled:opacity-50"
              >
                结束问诊
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 消息区 */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-6 py-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg) => {
            if (msg.role === "doctor") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[75%]">
                    <div className="text-xs text-gray-400 mb-1 text-right">{msg.timestamp}</div>
                    <div className="bg-[#37B092] text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            }
            if (msg.role === "patient") {
              const isViolation = msg.content.includes("违规警告") || msg.content.includes("发现违规");
              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="max-w-[80%]">
                    <div className="text-xs text-gray-400 mb-1">{msg.timestamp || "患者"}</div>
                    <div
                      className={`rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                        isViolation
                          ? "bg-red-50 border border-red-200 text-red-700"
                          : "bg-white border border-gray-200 text-gray-800"
                      } ${msg.isStreaming ? "min-w-[30px]" : ""}`}
                    >
                      {msg.content || (msg.isStreaming ? "▍" : "")}
                    </div>
                  </div>
                </div>
              );
            }
            if (msg.role === "report") {
              return (
                <div key={msg.id} className="flex justify-center">
                  <div className="w-full max-w-md bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                    <div className="text-center mb-4">
                      <div className="text-3xl font-bold text-[#2D9A7E] mb-1">
                        {evaluation?.score ?? "--"}
                      </div>
                      <div className="text-xs text-gray-500">评估总分</div>
                    </div>
                    {evaluation?.deductions && evaluation.deductions.length > 0 && (
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-700 mb-2">扣分项</div>
                        <div className="space-y-2">
                          {evaluation.deductions.map((d, i) => (
                            <div key={i} className="flex items-start justify-between text-xs">
                              <span className="text-gray-600">
                                <span className="text-gray-400">[{d.category}]</span> {d.item}
                              </span>
                              <span className="text-red-500 font-medium ml-2">-{d.points}分</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {evaluation?.highlights && evaluation.highlights.length > 0 && (
                      <div className="mb-4">
                        <div className="text-sm font-medium text-gray-700 mb-2">亮点</div>
                        <div className="space-y-1">
                          {evaluation.highlights.map((h, i) => (
                            <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
                              <span className="text-green-500">✓</span>
                              <span>{h}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {evaluation?.suggestions && evaluation.suggestions.length > 0 && (
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">改进建议</div>
                        <div className="space-y-1">
                          {evaluation.suggestions.map((s, i) => (
                            <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
                              <span className="text-[#37B092] font-medium">{i + 1}.</span>
                              <span>{s}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            }
            return null;
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 违规暂停覆盖层 */}
      {phase === "violation_pause" && (
        <div className="max-w-4xl mx-auto w-full px-6 pb-4">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
            <div className="text-red-600 font-semibold mb-1">⚠️ 发现严重违规行为</div>
            <p className="text-sm text-red-500 mb-3">本次问诊已被暂停，请仔细阅读服务规范后再继续</p>
            <button
              onClick={handleContinue}
              className="px-4 py-2 bg-[#37B092] text-white text-sm font-medium rounded-lg hover:bg-[#2D9A7E] transition-colors"
            >
              我已知晓，继续训练
            </button>
          </div>
        </div>
      )}

      {/* 输入区 */}
      {phase === "chatting" && (
        <div className="sticky bottom-0 bg-white border-t border-gray-200">
          <div className="max-w-4xl mx-auto px-6 py-3">
            <div className="flex gap-3 items-end">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入您的问诊内容..."
                rows={2}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#37B092] focus:ring-1 focus:ring-[#37B092] transition-colors resize-none text-sm"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isStreaming}
                className="px-5 py-2.5 bg-[#37B092] text-white text-sm font-medium rounded-xl hover:bg-[#2D9A7E] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
              >
                发送
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">
              按 Enter 发送，Shift + Enter 换行
            </p>
          </div>
        </div>
      )}

      {/* 评估完成底部按钮 */}
      {phase === "completed" && (
        <div className="sticky bottom-0 bg-white border-t border-gray-200">
          <div className="max-w-4xl mx-auto px-6 py-3 flex gap-3">
            <button
              onClick={handleRestart}
              className="flex-1 py-2.5 bg-[#37B092] text-white text-sm font-medium rounded-xl hover:bg-[#2D9A7E] transition-colors"
            >
              重新开始
            </button>
            <button
              onClick={onBack}
              className="flex-1 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              返回训练仓
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
