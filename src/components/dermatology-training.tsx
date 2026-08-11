"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  DERM_CASES,
  DERM_FLOW_STAGES,
  type DermFlowStageId,
  type DermCaseInfo,
} from "@/lib/dermatology-cases";

// 图片触发关键词
const IMAGE_KEYWORDS = [
  "看", "检查", "患处", "皮肤", "长", "红", "肿", "疹", "痘",
  "疙瘩", "风团", "你看", "看看", "照片", "图片",
];

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
  timestamp: number;
  isStreaming?: boolean;
  isPrescription?: boolean;
  prescription?: {
    diagnosis: string;
    medication: string;
    dosage: string;
  };
}

interface EvaluationResult {
  score: number;
  breakdown: {
    inquiryTechnique: number;
    physicalExam: number;
    diagnosisAccuracy: number;
    medicationRationality: number;
    communicationSkill: number;
  };
  deductions: Array<{ item: string; points: number }>;
  highlights: string[];
  suggestions: string[];
}

interface DermatologyTrainingProps {
  deptName: string;
  onBack: () => void;
}

function generateId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// 流程阶段推断
function inferFlowStage(
  messages: ChatMessage[],
  hasPrescription: boolean
): DermFlowStageId {
  if (messages.length < 2) return "inquiry";
  const text = messages.map((m) => m.content).join(" ");
  if (hasPrescription && /建议|注意|护理|随访|生活|饮食|作息/.test(text))
    return "end";
  if (hasPrescription) return "lifestyle";
  if (/诊断|考虑|判断|应该是|确诊|湿疹|痤疮|荨麻疹/.test(text))
    return "medication";
  if (messages.length >= 4) return "diagnosis";
  return "inquiry";
}

export default function DermatologyTraining({
  deptName,
  onBack,
}: DermatologyTrainingProps) {
  // 阶段：病例选择 / 聊天中 / 评估中 / 评估完成
  const [phase, setPhase] = useState<"case" | "chatting" | "evaluating" | "done">(
    "case"
  );

  // 病例选择
  const [selectedCaseIndex, setSelectedCaseIndex] = useState<number | null>(null);
  const [doctorName, setDoctorName] = useState("");
  const [nameError, setNameError] = useState("");

  // 聊天状态
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // 处方
  const [showPrescription, setShowPrescription] = useState(false);
  const [prescription, setPrescription] = useState<{
    diagnosis: string;
    medication: string;
    dosage: string;
  } | null>(null);

  // 评估
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  // 图片轮播
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // 查看对话记录
  const [showTranscript, setShowTranscript] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 当前病例信息
  const caseInfo =
    selectedCaseIndex !== null ? DERM_CASES[selectedCaseIndex] : undefined;

  // 自动滚动
  useEffect(() => {
    if (phase === "chatting") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, phase]);

  // 选择病例开始问诊
  const handleSelectCase = (index: number) => {
    if (!doctorName.trim()) {
      setNameError("请输入医生姓名");
      return;
    }
    setNameError("");
    setSelectedCaseIndex(index);

    const caseData = DERM_CASES[index];
    const initialMsg: ChatMessage = {
      id: generateId(),
      role: "assistant",
      content: caseData.initialMessage,
      timestamp: Date.now(),
    };

    setMessages([initialMsg]);
    setPrescription(null);
    setEvaluation(null);
    setCurrentImageIndex(0);
    setShowTranscript(false);
    setPhase("chatting");
  };

  // 发送消息
  const sendMessage = useCallback(async () => {
    if (!inputValue.trim() || selectedCaseIndex === null || isLoading) return;

    const userMsg: ChatMessage = {
      id: generateId(),
      role: "user",
      content: inputValue.trim(),
      timestamp: Date.now(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputValue("");
    setIsLoading(true);

    // 检查是否需要显示图片
    const shouldShowImage = IMAGE_KEYWORDS.some((kw) =>
      userMsg.content.includes(kw)
    );
    let imageUrl: string | undefined;
    const caseData = DERM_CASES[selectedCaseIndex];

    if (shouldShowImage && caseData.imageUrls.length > 0) {
      imageUrl =
        caseData.imageUrls[currentImageIndex % caseData.imageUrls.length];
      setCurrentImageIndex((prev) => prev + 1);
    }

    try {
      const res = await fetch("/api/training/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          userId: doctorName || "doctor",
          dept: "dermatology2",
          caseIndex: selectedCaseIndex,
        }),
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let aiContent = "";

      const aiMsg: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: "",
        timestamp: Date.now(),
        imageUrl,
        isStreaming: true,
      };

      setMessages((prev) => [...prev, aiMsg]);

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
                aiContent += parsed.content;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === aiMsg.id ? { ...m, content: aiContent } : m
                  )
                );
              }
            } catch {
              // ignore parse errors
            }
          }
        }
      }

      // 流式结束
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsg.id ? { ...m, isStreaming: false } : m
        )
      );
    } catch (error) {
      console.error("发送消息失败:", error);
      setMessages((prev) =>
        prev.map((m) =>
          m.isStreaming
            ? { ...m, isStreaming: false, content: m.content || "抱歉，响应失败" }
            : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, selectedCaseIndex, isLoading, messages, currentImageIndex, doctorName]);

  // 提交处方
  const handlePrescription = async () => {
    if (selectedCaseIndex === null || !prescription) return;

    setShowPrescription(false);
    setIsLoading(true);

    const prescriptionMsg: ChatMessage = {
      id: generateId(),
      role: "user",
      content: `[处方] 诊断：${prescription.diagnosis}；药品：${prescription.medication}；用法：${prescription.dosage}`,
      timestamp: Date.now(),
      isPrescription: true,
      prescription,
    };

    const newMessages = [...messages, prescriptionMsg];
    setMessages(newMessages);

    // 获取AI对处方的反应
    try {
      const res = await fetch("/api/training/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          userId: doctorName || "doctor",
          dept: "dermatology2",
          caseIndex: selectedCaseIndex,
        }),
      });

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let aiContent = "";

      const aiMsg: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: "",
        timestamp: Date.now(),
        isStreaming: true,
      };

      setMessages((prev) => [...prev, aiMsg]);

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
                aiContent += parsed.content;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === aiMsg.id ? { ...m, content: aiContent } : m
                  )
                );
              }
            } catch {
              // ignore
            }
          }
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsg.id ? { ...m, isStreaming: false } : m
        )
      );
    } catch (error) {
      console.error("处方反应失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 结束问诊并评估
  const handleEndSession = async () => {
    if (selectedCaseIndex === null) return;

    setPhase("evaluating");

    try {
      const evalRes = await fetch("/api/training/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: DERM_CASES[selectedCaseIndex]?.id,
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          prescription: prescription || undefined,
        }),
      });

      const evalData = await evalRes.json();
      if (evalData.success) {
        setEvaluation(evalData.data);
        setPhase("done");
      } else {
        throw new Error(evalData.error || "评估失败");
      }
    } catch (error) {
      console.error("评估失败:", error);
      setPhase("chatting");
      alert("评估失败，请重试");
    }
  };

  // 重新开始（回到病例选择）
  const handleRestart = () => {
    setPhase("case");
    setSelectedCaseIndex(null);
    setMessages([]);
    setInputValue("");
    setIsLoading(false);
    setShowPrescription(false);
    setPrescription(null);
    setEvaluation(null);
    setCurrentImageIndex(0);
    setShowTranscript(false);
  };

  // 键盘回车
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const currentStage = inferFlowStage(messages, !!prescription);

  // === 病例选择页面 ===
  if (phase === "case") {
    return (
      <div className="fixed inset-0 bg-[#f5f5f5] z-50 flex flex-col">
        {/* 顶部导航 */}
        <div className="flex-shrink-0 bg-white border-b border-[#eeeeee] px-6 py-4 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
          <div className="max-w-3xl mx-auto flex items-center">
            <button
              onClick={onBack}
              className="text-[#2D9A7E] text-sm font-semibold flex items-center gap-1"
            >
              ← 返回训练仓
            </button>
            <h2 className="text-base font-semibold text-[#1a1a1a] flex-1 text-center pr-20">
              {deptName}
            </h2>
          </div>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto p-6">
            <div className="text-center mb-6">
              <h1 className="text-xl font-bold text-[#1a1a1a] mb-2">
                皮肤科问诊模拟训练
              </h1>
              <p className="text-[#666] text-sm">选择病例开始问诊练习</p>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#eeeeee] mb-6">
              <label className="block text-sm font-semibold text-[#333] mb-2">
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
                className="w-full px-4 py-2.5 border border-[#eeeeee] rounded-lg text-[#333] placeholder:text-[#999] focus:outline-none focus:border-[#37B092] focus:ring-1 focus:ring-[#37B092]"
              />
              {nameError && (
                <p className="text-[#dc2626] text-sm mt-1">{nameError}</p>
              )}
            </div>

            <div className="space-y-3">
              {DERM_CASES.map((c, idx) => {
                return (
                  <button
                    key={c.id}
                    onClick={() => handleSelectCase(idx)}
                    className="w-full bg-white rounded-xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#eeeeee] text-left hover:border-[#37B092] hover:shadow-md transition-all group"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-[#E8F5F0] flex items-center justify-center text-2xl flex-shrink-0">
                        {c.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-[#333]">
                            {c.patientName}
                          </span>
                          <span className="text-[#999] text-sm">
                            {c.patientAge}岁
                          </span>
                          <span className="text-[#999] text-sm">
                            {c.patientGender}
                          </span>
                        </div>
                        <p className="text-[#666] text-sm line-clamp-2">
                          {c.chiefComplaint}
                        </p>
                      </div>
                      <div className="text-[#37B092] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!caseInfo) return null;

  // === 评估完成 - 对话记录页 ===
  if (phase === "done" && evaluation && showTranscript) {
    return (
      <div className="fixed inset-0 bg-[#f5f5f5] z-50 flex flex-col">
        <div className="flex-shrink-0 bg-white border-b border-[#eeeeee] px-6 py-4 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <button
              onClick={() => setShowTranscript(false)}
              className="text-[#2D9A7E] text-sm font-semibold flex items-center gap-1"
            >
              ← 返回评估报告
            </button>
            <h2 className="text-sm font-semibold text-[#1a1a1a]">
              问诊对话记录
            </h2>
            <div className="w-20" />
          </div>
        </div>
        <div
          className="flex-1 overflow-y-auto"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div className="max-w-3xl mx-auto p-4 space-y-4">
            {messages
              .filter((m) => !m.content.startsWith("[医生结束"))
              .map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] ${
                      msg.role === "user" ? "order-2" : "order-1"
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <div className="text-xs text-[#666] mb-1 px-1">
                        {caseInfo.patientName}
                      </div>
                    )}
                    <div
                      className={`rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[#37B092] text-white"
                          : "bg-white border border-[#eeeeee] text-[#333]"
                      }`}
                    >
                      {msg.isPrescription ? (
                        <div>
                          <div className="font-semibold mb-1">处方</div>
                          <div className="text-xs opacity-80">
                            诊断：{msg.prescription?.diagnosis}
                          </div>
                          <div className="text-xs opacity-80">
                            药品：{msg.prescription?.medication}
                          </div>
                          <div className="text-xs opacity-80">
                            用法：{msg.prescription?.dosage}
                          </div>
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>
                    {msg.imageUrl && (
                      <img
                        src={msg.imageUrl}
                        alt="症状图片"
                        className="mt-2 rounded-lg max-w-[280px] border border-[#eeeeee]"
                      />
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    );
  }

  // === 评估完成页面 ===
  if (phase === "done" && evaluation) {
    return (
      <div className="fixed inset-0 bg-[#f5f5f5] z-50 flex flex-col">
        {/* 顶部 */}
        <div className="flex-shrink-0 bg-white border-b border-[#eeeeee] px-6 py-4 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <button
              onClick={onBack}
              className="text-[#2D9A7E] text-sm font-semibold flex items-center gap-1"
            >
              ← 返回训练仓
            </button>
            <h2 className="text-base font-semibold text-[#1a1a1a]">
              问诊评估报告
            </h2>
            <button
              onClick={handleRestart}
              className="text-[#2D9A7E] text-sm font-semibold"
            >
              重新训练
            </button>
          </div>
        </div>

        {/* 内容区 */}
        <div
          className="flex-1 overflow-y-auto"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div className="max-w-3xl mx-auto p-4">
            {/* 总分 */}
            <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#eeeeee] mb-4 text-center">
              <div className="text-5xl font-bold text-[#37B092] mb-2">
                {evaluation.score}
              </div>
              <div className="text-[#666] text-sm">总分（满分100分）</div>
            </div>

            {/* 分项得分 */}
            <div className="bg-white rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#eeeeee] mb-4">
              <h3 className="font-semibold text-[#333] mb-4">分项得分</h3>
              <div className="space-y-3">
                {[
                  { key: "inquiryTechnique", label: "问诊技巧" },
                  { key: "physicalExam", label: "体格检查" },
                  { key: "diagnosisAccuracy", label: "诊断准确性" },
                  { key: "medicationRationality", label: "用药合理性" },
                  { key: "communicationSkill", label: "医患沟通" },
                ].map((item) => {
                  const score =
                    evaluation.breakdown[
                      item.key as keyof typeof evaluation.breakdown
                    ];
                  return (
                    <div key={item.key} className="flex items-center justify-between">
                      <span className="text-sm text-[#333]">{item.label}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-[#eeeeee] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#37B092] rounded-full transition-all"
                            style={{ width: `${(score / 20) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-[#333] w-8 text-right">
                          {score}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 扣分项 */}
            {evaluation.deductions.length > 0 && (
              <div className="bg-white rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#eeeeee] mb-4">
                <h3 className="font-semibold text-[#333] mb-3">扣分项</h3>
                <div className="space-y-2">
                  {evaluation.deductions.map((d, i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between text-sm"
                    >
                      <span className="text-[#333]">{d.item}</span>
                      <span className="text-[#dc2626] font-semibold flex-shrink-0 ml-2">
                        -{d.points}分
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 亮点 */}
            {evaluation.highlights.length > 0 && (
              <div className="bg-white rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#eeeeee] mb-4">
                <h3 className="font-semibold text-[#333] mb-3">亮点</h3>
                <div className="space-y-2">
                  {evaluation.highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <svg
                        className="w-4 h-4 text-[#16a34a] flex-shrink-0 mt-0.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="text-[#333]">{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 改进建议 */}
            {evaluation.suggestions.length > 0 && (
              <div className="bg-white rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#eeeeee] mb-4">
                <h3 className="font-semibold text-[#333] mb-3">改进建议</h3>
                <div className="space-y-2">
                  {evaluation.suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-[#37B092] font-semibold flex-shrink-0">
                        {i + 1}.
                      </span>
                      <span className="text-[#333]">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 查看对话按钮 */}
            <div className="pb-4">
              <button
                onClick={() => setShowTranscript(true)}
                className="w-full bg-white rounded-xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#eeeeee] text-[#37B092] font-semibold text-sm hover:border-[#37B092] transition-colors flex items-center justify-center gap-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
                查看本次对话
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // === 聊天界面 ===
  return (
    <div className="fixed inset-0 bg-[#f5f5f5] z-50 flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-[#eeeeee] px-6 py-4 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPhase("case")}
                className="text-[#666] hover:text-[#2D9A7E] transition-colors mr-1"
                title="返回病例选择"
              >
                ←
              </button>
              <div className="w-10 h-10 rounded-full bg-[#E8F5F0] flex items-center justify-center text-xl">
                {caseInfo.emoji}
              </div>
              <div>
                <div className="font-semibold text-[#1a1a1a] text-sm">
                  {caseInfo.patientName}，{caseInfo.patientAge}岁
                </div>
                <div className="text-xs text-[#666]">
                  {caseInfo.chiefComplaint}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!prescription && phase === "chatting" && (
                <button
                  onClick={() => setShowPrescription(true)}
                  className="px-4 py-2 bg-[#37B092] text-white text-xs font-semibold rounded-lg hover:bg-[#2D9A7E] transition-colors"
                >
                  📝 开处方
                </button>
              )}
              <button
                onClick={handleEndSession}
                disabled={isLoading || phase === "evaluating"}
                className="px-4 py-2 border border-[#eeeeee] text-[#666] text-xs font-semibold rounded-lg hover:bg-[#f5f5f5] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {phase === "evaluating" ? "评估中..." : "结束问诊"}
              </button>
            </div>
          </div>

          {/* 流程引导 */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {DERM_FLOW_STAGES.map((stage) => {
              const isActive = stage.id === currentStage;
              const isDone =
                DERM_FLOW_STAGES.findIndex((s) => s.id === stage.id) <
                DERM_FLOW_STAGES.findIndex((s) => s.id === currentStage);
              return (
                <div
                  key={stage.id}
                  className={`px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-[#37B092] text-white"
                      : isDone
                      ? "bg-[#E8F5F0] text-[#2D9A7E]"
                      : "bg-[#eeeeee] text-[#999]"
                  }`}
                >
                  {stage.label}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto min-h-0 p-4"
        style={{
          flexGrow: 1,
          overflowY: "auto",
          minHeight: 0,
          WebkitOverflowScrolling: "touch",
        }}
      >
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] ${
                  msg.role === "user" ? "order-2" : "order-1"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="text-xs text-[#666] mb-1 px-1">
                    {caseInfo.patientName}
                  </div>
                )}
                <div
                  className={`rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#37B092] text-white"
                      : "bg-white border border-[#eeeeee] text-[#333]"
                  }`}
                >
                  {msg.isPrescription ? (
                    <div>
                      <div className="font-semibold mb-1">处方</div>
                      <div className="text-xs opacity-80">
                        诊断：{msg.prescription?.diagnosis}
                      </div>
                      <div className="text-xs opacity-80">
                        药品：{msg.prescription?.medication}
                      </div>
                      <div className="text-xs opacity-80">
                        用法：{msg.prescription?.dosage}
                      </div>
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
                {msg.imageUrl && (
                  <img
                    src={msg.imageUrl}
                    alt="症状图片"
                    className="mt-2 rounded-lg max-w-[280px] border border-[#eeeeee]"
                  />
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 处方弹窗 */}
      {showPrescription && (
        <div className="fixed inset-0 bg-black/40 z-60 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5">
            <h3 className="font-bold text-[#1a1a1a] mb-4">开具处方</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-[#333] mb-1">
                  诊断
                </label>
                <input
                  type="text"
                  value={prescription?.diagnosis || ""}
                  onChange={(e) =>
                    setPrescription((prev) => ({
                      diagnosis: e.target.value,
                      medication: prev?.medication || "",
                      dosage: prev?.dosage || "",
                    }))
                  }
                  placeholder="请输入诊断结果"
                  className="w-full px-3 py-2 border border-[#eeeeee] rounded-lg text-sm focus:outline-none focus:border-[#37B092]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#333] mb-1">
                  药品
                </label>
                <input
                  type="text"
                  value={prescription?.medication || ""}
                  onChange={(e) =>
                    setPrescription((prev) => ({
                      diagnosis: prev?.diagnosis || "",
                      medication: e.target.value,
                      dosage: prev?.dosage || "",
                    }))
                  }
                  placeholder="请输入药品名称"
                  className="w-full px-3 py-2 border border-[#eeeeee] rounded-lg text-sm focus:outline-none focus:border-[#37B092]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#333] mb-1">
                  用法用量
                </label>
                <textarea
                  value={prescription?.dosage || ""}
                  onChange={(e) =>
                    setPrescription((prev) => ({
                      diagnosis: prev?.diagnosis || "",
                      medication: prev?.medication || "",
                      dosage: e.target.value,
                    }))
                  }
                  placeholder="请输入用法用量"
                  rows={3}
                  className="w-full px-3 py-2 border border-[#eeeeee] rounded-lg text-sm focus:outline-none focus:border-[#37B092] resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => {
                  setShowPrescription(false);
                  setPrescription(null);
                }}
                className="flex-1 py-2.5 border border-[#eeeeee] text-[#666] text-sm font-semibold rounded-lg hover:bg-[#f5f5f5] transition-colors"
              >
                取消
              </button>
              <button
                onClick={handlePrescription}
                disabled={
                  !prescription?.diagnosis ||
                  !prescription?.medication ||
                  !prescription?.dosage
                }
                className="flex-1 py-2.5 bg-[#37B092] text-white text-sm font-semibold rounded-lg hover:bg-[#2D9A7E] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                确认开方
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 输入框 */}
      <div className="flex-shrink-0 bg-white border-t border-[#eeeeee] p-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-2 items-end">
            <textarea
              ref={(el) => {
                // 简单处理，不用 useRef 统一
                if (el && el.style) {
                  el.style.height = "auto";
                  el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
                }
              }}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入您的问诊内容..."
              rows={1}
              className="flex-1 px-4 py-2.5 border border-[#eeeeee] rounded-lg text-sm text-[#333] placeholder:text-[#999] focus:outline-none focus:border-[#37B092] focus:ring-1 focus:ring-[#37B092] resize-none max-h-[120px]"
              disabled={isLoading || phase !== "chatting"}
            />
            <button
              onClick={sendMessage}
              disabled={isLoading || !inputValue.trim() || phase !== "chatting"}
              className="px-5 py-2.5 bg-[#37B092] text-white text-sm font-semibold rounded-lg hover:bg-[#2D9A7E] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            >
              发送
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
