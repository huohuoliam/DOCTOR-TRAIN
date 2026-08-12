"use client";

import { useCallback, useRef, useState } from "react";
import { TopNav } from "@/components/top-nav";
import { TrainingPage } from "@/components/training-page";
import { QuickStartPage } from "@/components/quickstart-page";
import { GrowthPathPage } from "@/components/growth-path-page";
import { ContactPage } from "@/components/contact-page";
import { CaseSelectPanel } from "@/components/case-select-panel";
import { TrainingChatPanel } from "@/components/training-chat-panel";
import DermatologyTraining from "@/components/dermatology-training";
import RespiratoryTraining from "@/components/respiratory-training";
import { gyn2Departments } from "@/lib/gynecology2-cases";
import { AdminPanel, saveTrainingRecord } from "@/components/admin-panel";

// 妇科训练病例配置
const GYNECOLOGY_CASES = [
  { key: "gyn-3", name: "患者3", desc: "阴道炎相关病例训练", botId: "7655588832255033385" },
  { key: "gyn-2", name: "患者2", desc: "妇科常见病问诊训练", botId: "7655586914993045513" },
  { key: "gyn-1", name: "患者1", desc: "基础妇科问诊训练", botId: "7655585144732467236" },
];

// 皮肤科2训练病例配置（角色扮演模式）
const DERMATOLOGY2_CASES = [
  { key: "derm-1", name: "湿疹 — 张女士", desc: "35岁女性，双踝湿疹伴渗出，过敏性鼻炎史，保洁职业", botId: "derm-eczema" },
  { key: "derm-2", name: "痤疮 — 小李", desc: "18岁男性高中生，面部痤疮伴炎性丘疹，熬夜高糖饮食", botId: "derm-acne" },
  { key: "derm-3", name: "荨麻疹 — 王先生", desc: "28岁男性IT从业者，全身反复风团，伴口唇肿胀，慢性胃炎史", botId: "derm-urticaria" },
];

export type MessageType = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type ChatHistoryMap = Record<string, MessageType[]>;

type ViewMode = "main" | "case" | "chat";

export default function Home() {
  // 主页面（单页滚动）还是训练仓子页面
  const [viewMode, setViewMode] = useState<ViewMode>("main");
  const [currentDept, setCurrentDept] = useState<string>("");
  const [currentDeptKey, setCurrentDeptKey] = useState<string>("");
  const [currentCase, setCurrentCase] = useState<{ key: string; name: string; desc: string; botId: string } | null>(null);
  const [currentCaseIndex, setCurrentCaseIndex] = useState<number>(0);
  // 聊天记录缓存：key = "deptKey-caseIndex"
  const [chatHistory, setChatHistory] = useState<ChatHistoryMap>({});
  const [showAdmin, setShowAdmin] = useState(false);

  // 锚点引用
  const trainingRef = useRef<HTMLDivElement>(null);
  const growthRef = useRef<HTMLDivElement>(null);
  const quickstartRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);

  // 顶部导航锚点跳转
  const handleNavClick = (key: string) => {
    if (viewMode !== "main") {
      setViewMode("main");
      // 等渲染完再滚动
      setTimeout(() => scrollToSection(key), 50);
      return;
    }
    scrollToSection(key);
  };

  const scrollToSection = (key: string) => {
    const refMap: Record<string, React.RefObject<HTMLDivElement | null>> = {
      training: trainingRef,
      growth: growthRef,
      quickstart: quickstartRef,
      contact: contactRef,
    };
    const ref = refMap[key];
    if (ref?.current) {
      const top = ref.current.offsetTop - 60;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  // 点击科室
  const handleDeptSelect = (deptName: string, deptKey: string) => {
    setCurrentDept(deptName);
    setCurrentDeptKey(deptKey);
    setViewMode("case");
    window.scrollTo({ top: 0 });
  };

  // 保存聊天记录到父组件
  const handleMessagesChange = useCallback(
    (chatKey: string, msgs: MessageType[]) => {
      setChatHistory((prev) => {
        if (JSON.stringify(prev[chatKey]) === JSON.stringify(msgs)) return prev;
        return { ...prev, [chatKey]: msgs };
      });
    },
    []
  );

  // 选择病例
  const handleCaseSelect = (caseItem: { key: string; name: string; desc: string; botId: string }, index: number) => {
    setCurrentCase(caseItem);
    setCurrentCaseIndex(index);
    setViewMode("chat");
    window.scrollTo({ top: 0 });
  };

  // 返回病例选择
  const handleBackToCase = () => {
    setViewMode("case");
    setCurrentCase(null);
  };

  // 返回科室列表（主页面）
  const handleBackToList = () => {
    setViewMode("main");
    setCurrentDept("");
    setCurrentDeptKey("");
    setCurrentCase(null);
    setTimeout(() => scrollToSection("training"), 50);
  };

  const getCasesForDept = (deptKey: string) => {
    if (deptKey === "gynecology") return GYNECOLOGY_CASES;
    if (deptKey === "dermatology2") return DERMATOLOGY2_CASES;
    return [];
  };

  // 训练仓子页面（病例选择 / 聊天）
  const renderSubPage = () => {
    // 皮肤科2：走独立的完整训练组件（自包含病例选择+聊天+评估）
    if (viewMode === "case" && currentDeptKey === "dermatology2") {
      return (
        <DermatologyTraining
          deptName={currentDept}
          onBack={handleBackToList}
        />
      );
    }

    // 呼吸内科/耳鼻咽喉科/眼科/感染内科/妇科2：复用同一套训练组件，通过科室ID和数据源区分
    const sharedTrainingDepts = ["respiratory", "ent", "ophthalmology", "infectious", "gynecology2"];
    if (viewMode === "case" && sharedTrainingDepts.includes(currentDeptKey)) {
      const deptData = currentDeptKey === "gynecology2" ? gyn2Departments : undefined;
      return (
        <RespiratoryTraining
          onBack={handleBackToList}
          initialDeptId={currentDeptKey}
          singleMode
          deptData={deptData}
        />
      );
    }

    if (viewMode === "chat" && currentCase) {
      const chatKey = `${currentDeptKey}-${currentCaseIndex}`;
      return (
        <TrainingChatPanel
          deptName={currentDept}
          deptKey={currentDeptKey}
          caseIndex={currentCaseIndex}
          caseName={currentCase.name}
          chatKey={chatKey}
          initialMessages={chatHistory[chatKey]}
          onSave={handleMessagesChange}
          onBack={handleBackToCase}
        />
      );
    }
    if (viewMode === "case") {
      const deptCases = getCasesForDept(currentDeptKey);
      const historyMap: Record<number, boolean> = {};
      deptCases.forEach((_, idx) => {
        const key = `${currentDeptKey}-${idx}`;
        const msgs = chatHistory[key];
        if (msgs && msgs.length > 1) historyMap[idx] = true;
      });
      return (
        <CaseSelectPanel
          deptName={currentDept}
          cases={deptCases}
          historyMap={historyMap}
          onBack={handleBackToList}
          onCaseSelect={(c) => handleCaseSelect(c, deptCases.indexOf(c))}
        />
      );
    }
    return null;
  };

  // 主页面（单页纵向滚动）
  const renderMainPage = () => (
    <div className="pt-14 sm:pt-16">
      {/* Banner */}
      <div
        className="w-full py-16 text-center"
        style={{
          background:
            "linear-gradient(180deg, rgba(55,176,146,0.15) 0%, rgba(55,176,146,0.05) 100%)",
        }}
      >
        <div className="mx-auto max-w-4xl px-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm text-[#2D9A7E] shadow-sm mb-6">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            医生专属成长平台
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#1a1a1a] mb-3">
            欢迎加入<span className="text-[#37B092]">京东医生</span>成长平台
          </h1>
          <p className="text-[#666] text-sm md:text-base">
            从规则学习到模拟训练，助力您高效执业、持续进步
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">
        {/* 1. AI模拟训练仓 */}
        <div ref={trainingRef} id="section-training">
          <TrainingPage onDeptSelect={handleDeptSelect} />
        </div>

        {/* 2. 接单成长路径 */}
        <div ref={growthRef} id="section-growth">
          <GrowthPathPage />
        </div>

        {/* 3. 快速入门（5个纵向模块） */}
        <div ref={quickstartRef} id="section-quickstart">
          <QuickStartPage />
        </div>

        {/* 4. 联系我们 */}
        <div ref={contactRef} id="section-contact">
          <ContactPage />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      <TopNav onNavClick={handleNavClick} showBackButton={viewMode !== "main"} onBack={handleBackToList} onAdminTrigger={() => setShowAdmin(true)} />
      {viewMode === "main" ? (
        renderMainPage()
      ) : (
        <main className="pt-14 sm:pt-16 pb-12">{renderSubPage()}</main>
      )}
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
    </div>
  );
}
