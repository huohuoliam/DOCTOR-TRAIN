"use client";

import { useState, useRef, useEffect } from "react";
import {
  Wind,
  Ear,
  Eye,
  ShieldAlert,
  ChevronRight,
  GraduationCap,
  Shield,
  Clock,
  Users,
  User,
  ArrowLeft,
  Send,
  AlertTriangle,
  Info,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Home,
  FileText,
  ClipboardList,
  Stethoscope,
  HeartHandshake,
  LogOut,
  X,
  Pill,
  TestTube,
  ScanLine,
  MessageCircle,
} from "lucide-react";
import { departments, type PatientCase } from "@/lib/respiratory-cases";
import { saveTrainingRecord, type TrainingRecord } from "./admin-panel";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Wind,
  Ear,
  Eye,
  ShieldAlert,
};

const difficultyColor: Record<string, string> = {
  "基础": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "进阶": "bg-amber-50 text-amber-700 border-amber-200",
  "复杂": "bg-red-50 text-red-700 border-red-200",
};

type ViewType = "home" | "chat";

interface ChatMessage {
  role: "doctor" | "patient" | "system";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

interface ViolationInfo {
  category: string;
  categoryLabel: string;
  content: string;
  severity: "warning" | "severe";
}

interface EvaluationItem {
  criterion: string;
  score: number;
  maxScore: number;
  opinion: string;
  suggestion: string;
}

interface EvaluationReport {
  items: EvaluationItem[];
  totalScore: number;
  summary: string;
  level: string;
}

export default function RespiratoryTraining({
  onBack,
  initialDeptId,
  singleMode = false,
  deptData,
}: {
  onBack: () => void;
  initialDeptId?: string;
  singleMode?: boolean;
  deptData?: any[];
}) {
  const deptList = deptData || departments;

  const [view, setView] = useState<ViewType>("home");
  const [selectedDept, setSelectedDept] = useState<string>(
    initialDeptId && deptList.find((d) => d.id === initialDeptId)
      ? initialDeptId
      : deptList[0].id
  );
  const [doctorName, setDoctorName] = useState("");
  const [nameSubmitted, setNameSubmitted] = useState(false);
  const [doctorId, setDoctorId] = useState("");
  const [startTime, setStartTime] = useState(0);
  const [violationCount, setViolationCount] = useState(0);

  // Chat state
  const [currentCase, setCurrentCase] = useState<PatientCase | null>(null);
  // 按病例id保存对话记录（后台加载也写入这里，切换病例不中断）
  const [messagesByCase, setMessagesByCase] = useState<Record<string, ChatMessage[]>>({});
  // 当前展示的病例消息（从 messagesByCase 派生）
  const messages = currentCase ? messagesByCase[currentCase.id] ?? [] : [];
  // 按病例id保存加载状态
  const [loadingByCase, setLoadingByCase] = useState<Record<string, boolean>>({});
  const [inputValue, setInputValue] = useState("");
  // 当前展示的病例是否加载中（用于发送按钮禁用）
  const isLoading = loadingByCase[currentCase?.id ?? ""] ?? false;
  const [violation, setViolation] = useState<ViolationInfo | null>(null);
  const [isSuspended, setIsSuspended] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Evaluation state
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationReport | null>(null);
  const [evalItemsLoaded, setEvalItemsLoaded] = useState(0);

  const currentDept = deptList.find((d) => d.id === selectedDept) ?? deptList[0];


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
  }, [messages, evalItemsLoaded]);

  const handleCaseClick = (caseItem: PatientCase) => {
    if (!nameSubmitted || !doctorName.trim()) return;
    if (caseItem.id === currentCase?.id) return;

    // 不中断后台加载，只切换当前展示的病例
    setIsEvaluating(false);
    setIsSuspended(false);
    setViolation(null);
    setEvaluation(null);

    setCurrentCase(caseItem);

    setViolation(null);
    setIsSuspended(false);
    setEvaluation(null);
    setEvalItemsLoaded(0);
    setStartTime(Date.now());
    setViolationCount(0);
    setView("chat");
  };

  const handleBackToHome = () => {
    setView("home");
    setCurrentCase(null);
    setViolation(null);
    setIsSuspended(false);
    setEvaluation(null);
    setEvalItemsLoaded(0);
  };

  const quickActions = [
    { label: "开具处方", icon: Pill, template: "【开具处方】\n诊断：\n药品：\n用法用量：" },
    { label: "开检验单", icon: TestTube, template: "【开检验单】\n检验项目：\n1. \n2. " },
    { label: "开检查单", icon: ScanLine, template: "【开检查单】\n检查项目：\n1. \n2. " },
    { label: "健康指导", icon: HeartHandshake, template: "【健康指导】\n根据您的情况，给您以下建议：\n1. \n2. \n3. " },
    { label: "转诊", icon: LogOut, template: "【转诊建议】\n根据您的情况，建议您转诊至XX科进一步诊治。" },
    { label: "结束问诊", icon: Stethoscope, template: "感谢您的咨询，祝您早日康复！有问题随时联系。" },
  ];

  const handleQuickAction = (template: string) => {
    setInputValue(template);
  };

  // 直接开始对话（Bot模式用）：不显示医生消息，直接获取患者开场白
  const startConversation = async () => {
    if (!currentCase || isLoading || isSuspended || isEvaluating) return;
    const caseId = currentCase.id;

    setLoadingByCase((prev) => ({ ...prev, [caseId]: true }));

    // 立即显示患者消息气泡（loading态），让用户知道开始了
    const isBotMode = Boolean((currentCase as any)?.botId);
    const startMessage = isBotMode ? "开始" : "你好，请说说你哪里不舒服？";

    setMessagesByCase((prev) => ({
      ...prev,
      [caseId]: [{ role: "patient", content: "", timestamp: new Date(), isStreaming: true }],
    }));

    try {
      const res = await fetch("/api/respiratory/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId,
          action: "chat",
          messages: [
            { role: "user", content: startMessage },
          ],
          doctorName: doctorName.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error("网络错误");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n").filter((l) => l.trim());
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                fullContent += data.content;
                setMessagesByCase((prev) => {
                  const arr = prev[caseId] ?? [];
                  const updated = [...arr];
                  if (updated.length > 0) {
                    updated[updated.length - 1] = {
                      ...updated[updated.length - 1],
                      content: fullContent,
                    };
                  }
                  return { ...prev, [caseId]: updated };
                });
              } else if (data.error) {
                throw new Error(data.error);
              }
            } catch {
              // ignore
            }
          }
        }
      }

      // 流式结束，标记为非streaming
      setMessagesByCase((prev) => {
        const arr = prev[caseId] ?? [];
        const updated = [...arr];
        if (updated.length > 0) {
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            isStreaming: false,
          };
        }
        return { ...prev, [caseId]: updated };
      });
    } catch (error) {
      console.error("发送失败:", error);
      // 失败时清空消息，回到欢迎界面
      setMessagesByCase((prev) => {
        const next = { ...prev };
        delete next[caseId];
        return next;
      });
    } finally {
      setLoadingByCase((prev) => ({ ...prev, [caseId]: false }));
    }
  };

  const sendMessage = async (text?: string) => {
    const messageText = text ?? inputValue.trim();
    if (!messageText || !currentCase || isLoading || isSuspended || isEvaluating) return;
    const caseId = currentCase.id;

    const doctorMessage = messageText;
    setInputValue("");

    // 先把医生消息追加到该病例的记录中，并构造请求用的消息列表
    const newDoctorMsg = { role: "doctor" as const, content: doctorMessage, timestamp: new Date() };
    const currentMsgs = [...(messagesByCase[caseId] ?? []), newDoctorMsg].filter((m) => m.role !== "system");

    setMessagesByCase((prev) => {
      const arr = prev[caseId] ?? [];
      return {
        ...prev,
        [caseId]: [...arr, newDoctorMsg],
      };
    });
    setLoadingByCase((prev) => ({ ...prev, [caseId]: true }));

    try {
      // 直接发送给智能体，违规判断由智能体决定
      const res = await fetch("/api/respiratory/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId,
          action: "chat",
          messages: currentMsgs.map((m) => ({
            role: m.role === "doctor" ? "user" : "assistant",
            content: m.content,
          })),
          doctorName: doctorName.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error("网络错误");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      // 先添加一条空的患者消息（流式中）
      setMessagesByCase((prev) => {
        const arr = prev[caseId] ?? [];
        return {
          ...prev,
          [caseId]: [...arr, { role: "patient", content: "", timestamp: new Date(), isStreaming: true }],
        };
      });

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n").filter((l) => l.trim());
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  fullContent += data.content;
                  setMessagesByCase((prev) => {
                    const arr = prev[caseId] ?? [];
                    const updated = [...arr];
                    const lastIdx = updated.length - 1;
                    if (lastIdx >= 0 && updated[lastIdx].isStreaming) {
                      updated[lastIdx] = { ...updated[lastIdx], content: fullContent };
                    }
                    return { ...prev, [caseId]: updated };
                  });
                }
              } catch {
                // ignore
              }
            }
          }
        }
      }

      // 流式结束，标记为非streaming
      setMessagesByCase((prev) => {
        const arr = prev[caseId] ?? [];
        const updated = arr.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m));
        return { ...prev, [caseId]: updated };
      });

      // 检测智能体回复是否为违规教育内容（由智能体规则判断）
      const isViolationReply =
        fullContent.includes("发现违规行为") ||
        fullContent.includes("即时教育") ||
        fullContent.includes("触犯条款") ||
        fullContent.includes("违规性质");

      if (isViolationReply) {
        const categoryMatch = fullContent.match(/触犯条款[：:]\s*\[?([^\]\n]+)\]?/);
        const severityMatch = fullContent.match(/违规性质[：:]\s*\[?([^\]\n]+)\]?/);
        const categoryLabel = categoryMatch?.[1]?.trim() || "违规";
        const severityText = severityMatch?.[1] || "";
        const isSevere =
          severityText.includes("一票否决") ||
          severityText.includes("严重") ||
          severityText.includes("重大");

        setViolation({
          severity: isSevere ? "severe" : "warning",
          category: "agent_violation",
          categoryLabel,
          content: fullContent,
        });
        setViolationCount((prev) => prev + 1);

        if (isSevere) {
          setIsSuspended(true);
          // 严重违规中止时自动保存记录
          const allFinalMessages = [...currentMsgs, { role: "assistant", content: fullContent }];
          const chatMessages = allFinalMessages
            .filter((m) => m.role === "user" || m.role === "assistant")
            .map((m) => ({
              role: (m.role === "user" ? "doctor" : "patient") as "doctor" | "patient",
              content: m.content,
              time: new Date().toLocaleString("zh-CN"),
            }));
          const patientProfile = (currentCase as any).patientProfile;
          const patientInfo = patientProfile
            ? `${patientProfile.age}岁${patientProfile.gender}性，${patientProfile.complaint}`
            : currentCase?.title || "";
          saveTrainingRecord({
            doctorName: doctorName || "未命名医生",
            doctorId: doctorId || "unknown",
            department: currentDept?.name || "未知科室",
            caseName: currentCase?.title || "未知病例",
            score: 0,
            level: "严重违规中止",
            totalMessages: chatMessages.length,
            duration: Math.floor((Date.now() - startTime) / 1000),
            violations: violationCount + 1,
            evaluationSummary: fullContent,
            messages: chatMessages,
            patientInfo,
          });
        }
      }
    } catch (error) {
      console.error("发送失败:", error);
    } finally {
      setLoadingByCase((prev) => ({ ...prev, [caseId]: false }));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleResume = () => {
    setViolation(null);
    setIsSuspended(false);
  };

  const handleEndTraining = async () => {
    if (!currentCase || isEvaluating) return;
    setIsEvaluating(true);
    setEvaluation(null);
    setEvalItemsLoaded(0);

    let finalScore = 0;
    let finalLevel = "";
    let fullReport = "";

    try {
      const res = await fetch("/api/respiratory/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: currentCase.id,
          action: "evaluate",
          messages: messages
            .filter((m) => m.role !== "system")
            .map((m) => ({
              role: m.role === "doctor" ? "user" : "assistant",
              content: m.content,
            })),
          doctorName: doctorName.trim(),
        }),
      });

      if (!res.ok) throw new Error("评估失败");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                fullReport += data.content;
                // 实时更新摘要
                setEvaluation((prev) => ({
                  items: prev?.items || [],
                  totalScore: prev?.totalScore || 0,
                  summary: fullReport,
                  level: "",
                }));
              } else if (data.error) {
                fullReport = `评估生成失败：${data.error}`;
                throw new Error(data.error);
              }
            } catch {
              // ignore parse errors
            }
          }
        }
      }

      // 流式结束后，解析完整报告为结构化数据
      const parsedItems: EvaluationItem[] = [];
      let totalScore = 0;

      // 尝试提取总分（支持多种表述：综合得分/最终得分/总得分/得分，支持冒号/等号/空格分隔）
      const scoreMatch = fullReport.match(/(?:综合得分|最终得分|总得分|得分)[：:=\s]*(\d+)\s*分?/)
        || fullReport.match(/基础分\s*100\s*分[^\n]*?(?:最终得分|得分)[：:=\s]*(\d+)/)
        || fullReport.match(/(\d+)\s*分?\s*[\/／]\s*100/);
      if (scoreMatch) {
        totalScore = parseInt(scoreMatch[1], 10);
        finalScore = totalScore;
      }

      // 尝试提取等级（多种格式）
      const levelMatch =
        fullReport.match(/综合评级[：:=]\s*([^\n]+)/) ||
        fullReport.match(/表现评级[：:=]\s*([^\n]+)/) ||
        fullReport.match(/评估等级[：:=]\s*([^\n]+)/) ||
        fullReport.match(/等级评定[：:=]\s*([^\n]+)/) ||
        fullReport.match(/评级[：:=]\s*([^\n]+)/) ||
        fullReport.match(/等级[：:=]\s*([^\n]+)/);
      if (levelMatch) {
        finalLevel = levelMatch[1].trim();
      }
      // 如果文本没解析到，根据分数计算等级
      if (!finalLevel || finalLevel === "评估中...") {
        if (finalScore >= 90) finalLevel = "优秀";
        else if (finalScore >= 80) finalLevel = "良好";
        else if (finalScore >= 70) finalLevel = "中等";
        else if (finalScore >= 60) finalLevel = "合格";
        else finalLevel = "不合格";
      }

      // 1. 尝试从"得分逻辑"里提取扣分项（格式：- [描述] [—\-–] [分值]分）
      const deductionRegex = /[-•]\s*(.+?)[—\-–]\s*(-?\d+)\s*分/g;
      let match;
      while ((match = deductionRegex.exec(fullReport)) !== null) {
        const desc = match[1].trim();
        const points = parseInt(match[2], 10);
        // 只提取有明确扣分的（分值为正数表示扣了多少分）
        if (points > 0 && desc.length < 60) {
          parsedItems.push({
            criterion: desc,
            score: Math.max(0, 10 - points),
            maxScore: 10,
            opinion: "存在不足",
            suggestion: desc,
          });
        }
      }

      // 2. 如果没解析出扣分项，从"核心问题诊断"里提取问题点
      if (parsedItems.length === 0) {
        const problemSection = fullReport.match(/💡\s*核心问题诊断\n([\s\S]*?)(?=\n🚀|\n‼️|\n##|$)/);
        if (problemSection) {
          const problemLines = problemSection[1]
            .split(/\n/)
            .map((l) => l.trim())
            .filter((l) => l.length > 5 && /^[①②③④⑤⑥⑦⑧⑨⑩\d\.\-]/.test(l));
          problemLines.slice(0, 6).forEach((line, i) => {
            const cleanLine = line.replace(/^[①②③④⑤⑥⑦⑧⑨⑩\d\.\-\s]+/, "").trim();
            parsedItems.push({
              criterion: cleanLine.slice(0, 30) + (cleanLine.length > 30 ? "..." : ""),
              score: Math.max(0, 10 - Math.ceil((i + 1) * 1.5)),
              maxScore: 10,
              opinion: "需改进",
              suggestion: cleanLine,
            });
          });
        }
      }

      // 3. 兜底：如果还是没有，显示整体评估
      if (parsedItems.length === 0 && totalScore > 0) {
        parsedItems.push({
          criterion: "综合服务质量",
          score: totalScore,
          maxScore: 100,
          opinion: finalLevel || "",
          suggestion: "详见下方完整评估报告",
        });
      }

      setEvaluation({
        items: parsedItems,
        totalScore,
        summary: fullReport,
        level: finalLevel,
      });
      setEvalItemsLoaded(parsedItems.length);
    } catch (error) {
      console.error("评估失败:", error);
    } finally {
      setIsEvaluating(false);
      // 保存训练记录（只要有对话消息就保存，即使评估失败或分数为0）
      if (currentCase && messages.length > 0) {
        const currentDeptForRecord = deptList.find((d) => d.id === selectedDept) || deptList[0];
        const chatMessages: { role: "doctor" | "patient"; content: string; time?: string }[] =
          messages
            .filter((m) => m.role === "doctor" || m.role === "patient")
            .map((m) => ({
              role: m.role as "doctor" | "patient",
              content: m.content,
              time: m.timestamp ? new Date(m.timestamp).toLocaleTimeString() : undefined,
            }));

        const patientProfile = (currentCase as any).patientProfile;
        const patientInfo = patientProfile
          ? `${patientProfile.age}岁${patientProfile.gender}性，${patientProfile.complaint}`
          : currentCase.title || "";

        saveTrainingRecord({
          doctorName: doctorName || "未命名医生",
          doctorId: doctorId || "unknown",
          department: currentDeptForRecord?.name || "未知科室",
          caseName: currentCase.title || "未知病例",
          score: finalScore,
          level: finalLevel || (finalScore > 0 ? "未评级" : "评估未完成"),
          totalMessages: messages.filter((m) => m.role === "doctor" || m.role === "patient").length,
          duration: Math.floor((Date.now() - startTime) / 1000),
          violations: violationCount,
          evaluationSummary: fullReport || "",
          messages: chatMessages,
          patientInfo,
        });
      }
    }
  };

  const handleRetry = () => {
    if (currentCase) {
      // 清除当前病例的所有状态
      const caseId = currentCase.id;
      setMessagesByCase((prev) => {
        const next = { ...prev };
        delete next[caseId];
        return next;
      });
      setLoadingByCase((prev) => ({ ...prev, [caseId]: false }));
      setViolation(null);
      setIsSuspended(false);
      setIsEvaluating(false);
      setEvaluation(null);
    }
  };

  // ====== HOME VIEW ======
  if (view === "home") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#F0F9F5] to-[#F8FAFC] animate-fade-in-up">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 fixed top-14 sm:top-16 left-0 right-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <button
                  onClick={onBack}
                  className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="w-9 h-9 rounded-lg bg-[#0F766E] flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-slate-800">接诊训练室</h1>
                  <p className="text-xs text-slate-500 hidden sm:block">
                    AI模拟患者 | 实战演练 | 智能评估
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {nameSubmitted && (
                  <div className="text-xs gap-1 border-teal-200 text-teal-700 bg-teal-50 px-3 py-1 rounded-full border flex items-center">
                    <User className="w-3 h-3" />
                    {doctorName} 医生
                  </div>
                )}
                <div className="text-xs gap-1 border-slate-200 text-slate-600 px-3 py-1 rounded-full border flex items-center">
                  <Shield className="w-3 h-3" />
                  服务质量训练
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-6">
          {!nameSubmitted ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-teal-50 flex items-center justify-center mb-6">
                <Stethoscope className="w-8 h-8 text-[#0F766E]" />
              </div>
              <h2 className="text-xl font-semibold text-slate-800 mb-2">
                欢迎进入接诊训练室
              </h2>
              <p className="text-sm text-slate-500 text-center max-w-md mb-6">
                请输入您的姓名后开始训练，系统将为您生成个性化的评估报告
              </p>
              <div className="w-full max-w-sm space-y-3">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        if (doctorName.trim()) setNameSubmitted(true);
                      }
                    }}
                    placeholder="请输入医生姓名"
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E] transition-all"
                    autoFocus
                  />
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    placeholder="请输入医生工号（选填）"
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E] transition-all"
                  />
                  <button
                    onClick={() => doctorName.trim() && setNameSubmitted(true)}
                    disabled={!doctorName.trim()}
                    className="px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D6B63] text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    进入训练
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <StatCard
                  icon={Users}
                  label="训练科室"
                  value={singleMode ? "1个" : `${deptList.length}个`}
                />
                <StatCard
                  icon={Stethoscope}
                  label="模拟病例"
                  value={
                    singleMode
                      ? `${currentDept.cases.length}个`
                      : `${deptList.reduce((a, d) => a + d.cases.length, 0)}个`
                  }
                />
                <StatCard icon={Clock} label="建议时长" value="15-30分钟" />
                <StatCard icon={GraduationCap} label="训练模式" value="AI对话" />
              </div>

              <div className={`flex flex-col gap-6 ${singleMode ? "" : "lg:flex-row"}`}>
                {/* Department Sidebar */}
                {!singleMode && (
                  <div className="lg:w-64 shrink-0">
                    <h2 className="text-sm font-medium text-slate-500 mb-3 px-1">
                      选择科室
                    </h2>
                    <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
                      {deptList.map((dept) => {
                        const Icon = iconMap[dept.icon] ?? Stethoscope;
                        const isActive = dept.id === selectedDept;
                        return (
                          <button
                            key={dept.id}
                            onClick={() => setSelectedDept(dept.id)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200 text-left whitespace-nowrap lg:whitespace-normal
                              ${isActive
                                ? "bg-[#0F766E] text-white border-[#0F766E] shadow-md shadow-teal-700/20"
                                : "bg-white text-slate-700 border-slate-200 hover:border-[#0F766E]/30 hover:bg-teal-50/50"
                              }`}
                          >
                            <Icon
                              className={`w-5 h-5 shrink-0 ${
                                isActive ? "text-white" : "text-[#0F766E]"
                              }`}
                            />
                            <div>
                              <div className="font-medium text-sm">{dept.name}</div>
                              <div
                                className={`text-xs ${
                                  isActive ? "text-teal-100" : "text-slate-400"
                                }`}
                              >
                                {dept.cases.length}个病例
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Cases Grid */}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-800">
                        {currentDept.name}
                      </h2>
                      <p className="text-sm text-slate-500">{currentDept.description}</p>
                    </div>
                    <div className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
                      {currentDept.cases.length} 个病例
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {currentDept.cases.map((caseItem: any) => (
                      <CaseCard
                        key={caseItem.id}
                        caseItem={caseItem}
                        onClick={() => handleCaseClick(caseItem)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ====== CHAT VIEW ======
  return (
    <div className="h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] flex flex-col bg-[#F8FAFC] relative">
      {/* Chat Header */}
      <header className="fixed top-14 sm:top-16 left-0 right-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBackToHome}
                className="p-1.5 -ml-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-base font-semibold text-slate-800">
                  {currentCase?.title}
                </h1>
                <p className="text-xs text-slate-500">
                  {currentCase?.patientProfile.gender}，
                  {currentCase?.patientProfile.age}岁 | 难度：{currentCase?.difficulty}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleEndTraining}
                disabled={isLoading || isEvaluating}
                className="px-4 py-2 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#0D6B63] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isEvaluating ? "评估中..." : "结束训练"}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden max-w-6xl mx-auto w-full px-4 pt-14 pb-4 gap-4">
        {/* Left sidebar - Patient info */}
        <div className="hidden md:block w-64 shrink-0">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">患者信息</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">年龄</span>
                <span className="text-slate-800">{currentCase?.patientProfile.age}岁</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">性别</span>
                <span className="text-slate-800">{currentCase?.patientProfile.gender}</span>
              </div>
              <div>
                <span className="text-slate-500 block mb-1">主诉</span>
                <span className="text-slate-800 text-sm">
                  {currentCase?.patientProfile.complaint}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-semibold text-amber-800">违规预警</h3>
            </div>
            <p className="text-xs text-amber-700 leading-relaxed">
              系统会实时检测您的问诊内容，如发现违规行为将提醒或中止训练。请遵守医疗规范，文明问诊。
            </p>
          </div>

          <div className="mt-4 bg-sky-50 border border-sky-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Info className="w-4 h-4 text-sky-600" />
              <h3 className="text-sm font-semibold text-sky-800">重要提示</h3>
            </div>
            <p className="text-xs text-sky-700 leading-relaxed">
              本次模拟重点训练服务流程与沟通规范。在真实问诊场景中，您需在平台系统内完成问诊、开具处方（若适用）等全套操作。目前评测工具仅评估沟通环节。
            </p>
          </div>

          {/* 病例切换列表（Bot 模式单科室时显示） */}
          {singleMode && currentDept?.cases && currentDept.cases.length > 1 && (
            <div className="mt-4 bg-white rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">
                病例切换（共{currentDept.cases.length}个）
              </h3>
              <div className="space-y-2">
                {currentDept.cases.map((c: any, idx: number) => {
                  const isActive = c.id === currentCase?.id;
                  const hasHistory = !!messagesByCase[c.id] && messagesByCase[c.id].length > 0;
                  const isCaseLoading = loadingByCase[c.id] ?? false;
                  return (
                    <button
                      key={c.id}
                      onClick={() => handleCaseClick(c)}
                      disabled={isEvaluating}
                      className={`w-full text-left p-3 rounded-lg border transition-colors relative ${
                        isActive
                          ? "bg-teal-50 border-teal-300"
                          : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {isCaseLoading && (
                        <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] rounded-full" title="回复中">
                          <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                          回复中
                        </div>
                      )}
                      {!isCaseLoading && hasHistory && !isActive && (
                        <div className="absolute top-2 right-2 px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] rounded-full" title="待医生回复">
                          待回复
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                            isActive
                              ? "bg-teal-600 text-white"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-800 truncate">
                            {c.title}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {c.patientProfile?.age}岁{c.patientProfile?.gender}性
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col min-w-0">
          {evaluation ? (
            // Evaluation Report
            <div className="flex-1 overflow-y-auto pr-2 py-3 space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h2 className="text-xl font-semibold text-slate-800 mb-1">训练评估报告</h2>
                <p className="text-sm text-slate-500">
                  {doctorName} 医生 · {currentCase?.title}
                </p>
              </div>

              {/* Score Overview */}
              <div className="bg-gradient-to-br from-[#0F766E] to-[#0D6B63] rounded-xl p-4 sm:p-6 text-white">
                <div className="text-sm opacity-80 mb-1">综合得分</div>
                <div className="text-4xl sm:text-5xl font-bold mb-1">
                  {evaluation?.totalScore ?? "--"}
                  <span className="text-xl sm:text-2xl font-normal opacity-70">/100</span>
                </div>
                <div className="text-sm opacity-90">
                  等级：{evaluation?.level || "评估中..."}
                </div>
              </div>

              {/* Eval Items */}
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-800 mb-4">问题与扣分项</h3>
                <div className="space-y-4">
                  {evaluation
                    ? evaluation.items.map((item, i) => (
                        <div key={i} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-slate-800 text-sm">
                              {i + 1}. {item.criterion}
                            </span>
                            <span
                              className={`text-sm font-semibold ${
                                item.score >= item.maxScore * 0.8
                                  ? "text-emerald-600"
                                  : item.score >= item.maxScore * 0.6
                                  ? "text-amber-600"
                                  : "text-red-600"
                              }`}
                            >
                              {item.score}/{item.maxScore}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full mb-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                item.score >= item.maxScore * 0.8
                                  ? "bg-emerald-500"
                                  : item.score >= item.maxScore * 0.6
                                  ? "bg-amber-500"
                                  : "bg-red-500"
                              }`}
                              style={{
                                width: `${(item.score / item.maxScore) * 100}%`,
                              }}
                            />
                          </div>
                          <p className="text-xs text-slate-600 mb-1">
                            <span className="text-slate-500">评价：</span>
                            {item.opinion}
                          </p>
                          {item.suggestion && (
                            <p className="text-xs text-[#0F766E]">
                              <span className="text-slate-500">建议：</span>
                              {item.suggestion}
                            </p>
                          )}
                        </div>
                      ))
                    : Array.from({ length: 10 }).map((_, i) => (
                        <div
                          key={i}
                          className="border-b border-slate-100 pb-4 last:border-0 last:pb-0 animate-pulse"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="h-4 w-32 bg-slate-200 rounded" />
                            <div className="h-4 w-12 bg-slate-200 rounded" />
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full mb-2" />
                          <div className="h-3 w-full bg-slate-100 rounded mb-1" />
                          <div className="h-3 w-3/4 bg-slate-100 rounded" />
                        </div>
                      ))}
                </div>
              </div>

              {/* Summary / Full Report */}
              {evaluation?.summary && (() => {
                // 解析报告章节
                const sections: { title: string; icon: string; content: string; type: "default" | "success" | "warning" | "info" }[] = [];
                const raw = evaluation.summary.replace(/^系统：📊\s*/, "");
                
                // 章节提取规则
                const sectionDefs = [
                  { pattern: /🎯\s*患者画像/, icon: "🎯", type: "info" as const },
                  { pattern: /综合得分|💯\s*综合得分/, icon: "💯", type: "success" as const },
                  { pattern: /得分逻辑|📝\s*得分逻辑/, icon: "📝", type: "default" as const },
                  { pattern: /表现评级|🏆\s*表现评级/, icon: "🏆", type: "success" as const },
                  { pattern: /核心问题诊断|💡\s*核心问题诊断/, icon: "💡", type: "warning" as const },
                  { pattern: /个性化提升指导|🚀\s*个性化提升指导/, icon: "🚀", type: "info" as const },
                  { pattern: /‼️\s*严重违规提醒/, icon: "‼️", type: "warning" as const },
                ];

                let remaining = raw;
                for (const def of sectionDefs) {
                  const match = remaining.match(def.pattern);
                  if (match) {
                    // 找到下一个章节的位置
                    const startIdx = match.index! + match[0].length;
                    const rest = remaining.slice(startIdx);
                    
                    // 找下一个已知章节
                    let endIdx = rest.length;
                    for (const nextDef of sectionDefs) {
                      if (nextDef.pattern === def.pattern) continue;
                      const nextMatch = rest.match(nextDef.pattern);
                      if (nextMatch && nextMatch.index! < endIdx) {
                        endIdx = nextMatch.index!;
                      }
                    }
                    
                    const content = rest.slice(0, endIdx).trim();
                    if (content) {
                      const title = match[0].replace(/[🎯💯📝🏆💡🚀‼️]/g, "").trim();
                      sections.push({ title, icon: def.icon, content, type: def.type });
                    }
                    remaining = remaining.slice(startIdx + endIdx);
                  }
                }

                // 如果没解析出章节，回退到原文展示
                if (sections.length === 0) {
                  return (
                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                      <h3 className="font-semibold text-slate-800 mb-3">完整评估报告</h3>
                      <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                        {raw}
                      </div>
                    </div>
                  );
                }

                const typeStyles = {
                  default: "bg-white border-slate-200",
                  success: "bg-emerald-50 border-emerald-200",
                  warning: "bg-amber-50 border-amber-200",
                  info: "bg-sky-50 border-sky-200",
                };

                const typeTitleStyles = {
                  default: "text-slate-700",
                  success: "text-emerald-700",
                  warning: "text-amber-800",
                  info: "text-sky-700",
                };

                return (
                  <div className="space-y-3">
                    <h3 className="font-semibold text-slate-800">完整评估报告</h3>
                    {sections.map((section, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl border p-4 ${typeStyles[section.type]}`}
                      >
                        <h4 className={`text-sm font-semibold mb-2 ${typeTitleStyles[section.type]}`}>
                          <span className="mr-1">{section.icon}</span>
                          {section.title}
                        </h4>
                        <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                          {section.content}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Action buttons */}
              <div className="flex gap-3 pb-4">
                <button
                  onClick={handleRetry}
                  className="flex-1 py-3 text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  重新训练
                </button>
                <button
                  onClick={handleBackToHome}
                  className="flex-1 py-3 text-sm font-medium bg-[#0F766E] hover:bg-[#0D6B63] text-white rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  返回首页
                </button>
              </div>
            </div>
          ) : (
            // Chat messages
            <>
              <div className="flex-1 overflow-y-auto pr-2 py-3 space-y-4">
                {messages.length === 0 && !isEvaluating ? (
                  <div className="flex flex-col items-center justify-center h-full py-10 sm:py-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center mb-4">
                      <MessageCircle className="w-8 h-8 text-teal-600" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-2">
                      医生您好，我是 AI 患者
                    </h3>
                    <p className="text-sm text-slate-500 mb-6 max-w-xs">
                      您可以点击下方「开始」和我开始对话，我将模拟真实患者与您进行问诊训练。
                    </p>
                    <button
                      onClick={startConversation}
                      disabled={isLoading}
                      className="px-8 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isLoading ? "加载中..." : "开始"}
                    </button>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${
                      msg.role === "doctor" ? "justify-end" : "justify-start"
                    }`}
                  >
                      <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === "doctor"
                          ? "bg-[#0F766E] text-white rounded-br-md"
                          : "bg-white border border-slate-200 text-slate-800 rounded-bl-md"
                      }`}
                    >
                      {msg.content || (msg.isStreaming ? "▋" : "")}
                    </div>
                  </div>
                ))}
                {isLoading && !messages[messages.length - 1]?.isStreaming && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-slate-400">
                      思考中...
                    </div>
                  </div>
                )}
                {/* 即时教育后显示「继续问诊」快捷按钮 */}
                {!isLoading &&
                  messages.length > 0 &&
                  messages[messages.length - 1].role === "patient" &&
                  !messages[messages.length - 1].isStreaming &&
                  messages[messages.length - 1].content.includes("继续问诊") && (
                    <div className="flex justify-start pl-1">
                      <button
                        onClick={() => sendMessage("继续问诊")}
                        className="px-4 py-1.5 bg-teal-50 text-teal-700 border border-teal-200 rounded-lg text-sm font-medium hover:bg-teal-100 transition-colors"
                      >
                        继续问诊
                      </button>
                    </div>
                  )}
                <div ref={messagesEndRef} />
                </>
                )}
              </div>

              {/* Violation suspended overlay */}
              {isSuspended && violation && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-20 p-4">
                  <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
                    <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                      <XCircle className="w-7 h-7 text-red-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-center text-slate-800 mb-1">
                      训练已暂停
                    </h3>
                    <p className="text-sm text-center text-slate-500 mb-4">
                      检测到严重违规行为
                    </p>
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5">
                      <div className="text-xs text-red-600 font-medium mb-1">
                        违规类型：{violation.categoryLabel}
                      </div>
                      <div className="text-sm text-red-700">{violation.content}</div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={handleBackToHome}
                        className="flex-1 py-2.5 text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                      >
                        结束训练
                      </button>
                      <button
                        onClick={handleResume}
                        className="flex-1 py-2.5 text-sm font-medium bg-[#0F766E] hover:bg-[#0D6B63] text-white rounded-lg transition-colors"
                      >
                        继续训练
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Warning banner */}
              {violation && !isSuspended && (
                <div className="mb-3 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-amber-800">
                      温馨提示：{violation.categoryLabel}
                    </p>
                    <p className="text-xs text-amber-700 mt-0.5">{violation.content}</p>
                  </div>
                </div>
              )}

              {/* Quick Action Bar */}
              <div className="pt-2 sm:pt-3 border-t border-slate-200 mt-2 sm:mt-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex flex-wrap gap-1 sm:gap-2">
                    {quickActions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <button
                          key={action.label}
                          onClick={() => handleQuickAction(action.template)}
                          disabled={isSuspended || isEvaluating}
                          className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-1 px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[52px] sm:min-w-0"
                        >
                          <Icon className="w-4 h-4 sm:w-4 sm:h-4" />
                          <span>{action.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={handleEndTraining}
                    disabled={isLoading || isEvaluating || isSuspended}
                    className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-1 px-2 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-sm font-medium text-amber-700 bg-amber-50 border border-amber-300 hover:bg-amber-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[52px] sm:min-w-0 whitespace-normal"
                  >
                    <ClipboardList className="w-4 h-4" />
                    <span>{isEvaluating ? "评估中" : "结束评估"}</span>
                  </button>
                </div>
              </div>

              {/* Input */}
              <div className="pt-3 border-t border-slate-200 mt-3 pr-20 sm:pr-24">
                <div className="bg-white rounded-xl border border-slate-200 focus-within:border-[#0F766E] focus-within:ring-2 focus-within:ring-[#0F766E]/10 transition-all">
                  <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="输入您的问诊内容..."
                    rows={2}
                    className="w-full px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 bg-transparent resize-none focus:outline-none"
                    disabled={isSuspended || isLoading}
                  />
                  <div className="flex items-center justify-between px-3 pb-3">
                    <div className="text-xs text-slate-400">
                      按 Enter 发送，Shift+Enter 换行
                    </div>
                    <button
                      onClick={() => sendMessage()}
                      disabled={!inputValue.trim() || isLoading || isSuspended}
                      className="px-4 py-2 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#0D6B63] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      发送
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
        <Icon className="w-4 h-4 text-[#0F766E]" />
      </div>
      <div>
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-sm font-semibold text-slate-800">{value}</div>
      </div>
    </div>
  );
}

function CaseCard({
  caseItem,
  onClick,
}: {
  caseItem: PatientCase;
  onClick: () => void;
}) {
  return (
    <div
      className="bg-white rounded-xl border border-slate-200 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/50 group"
      onClick={onClick}
    >
      <div className="p-5 pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-base font-semibold text-slate-800 group-hover:text-[#0F766E] transition-colors">
              {caseItem.title}
            </h3>
            <p className="mt-1 text-sm text-slate-500 line-clamp-2">
              {caseItem.description}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#0F766E] transition-colors mt-1 shrink-0" />
        </div>
      </div>
      <div className="px-5 pb-4 pt-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`text-xs px-2 py-0.5 rounded-full border ${
              difficultyColor[caseItem.difficulty] ?? ""
            }`}
          >
            {caseItem.difficulty}
          </span>
          {caseItem.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
          <span>患者：{caseItem.patientProfile.gender}，{caseItem.patientProfile.age}岁</span>
          <span className="text-slate-300">|</span>
          <span className="truncate">主诉：{caseItem.patientProfile.complaint}</span>
        </div>
        <button
          className="w-full mt-4 bg-[#0F766E] hover:bg-[#0D6B63] text-white text-sm py-2 rounded-lg font-medium transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
        >
          开始训练
        </button>
      </div>
    </div>
  );
}
