"use client";

import React, { useCallback, useRef, useState, Component } from "react";
import { TopNav } from "@/components/top-nav";
import { TrainingPage } from "@/components/training-page";
import { QuickStartPage } from "@/components/quickstart-page";
import { GrowthPathPage } from "@/components/growth-path-page";
import { ContactPage } from "@/components/contact-page";
import { CaseSelectPanel } from "@/components/case-select-panel";
import { TrainingChatPanel } from "@/components/training-chat-panel";
import RespiratoryTraining from "@/components/respiratory-training";
import { gyn2Departments } from "@/lib/gynecology2-cases";
import { AdminPanel, saveTrainingRecord } from "@/components/admin-panel";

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
  const [isTransitioning, setIsTransitioning] = useState(false);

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
    console.log("[handleDeptSelect]", deptName, deptKey);
    setIsTransitioning(true);
    setCurrentDept(deptName);
    setCurrentDeptKey(deptKey);
    setViewMode("case");
    window.scrollTo({ top: 0, behavior: "smooth" });
    // 300ms 后清除过渡状态
    setTimeout(() => setIsTransitioning(false), 300);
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
    return [];
  };

  // 训练仓子页面（病例选择 / 聊天）
  const renderSubPage = () => {
    // 呼吸内科/耳鼻咽喉科/眼科/感染内科/妇科2：复用同一套训练组件，通过科室ID和数据源区分
    const sharedTrainingDepts = ["respiratory", "ent", "ophthalmology", "infectious", "gynecology2", "andrology"];
    if (viewMode === "case" && sharedTrainingDepts.includes(currentDeptKey)) {
      const deptData = currentDeptKey === "gynecology2" ? gyn2Departments : undefined;
      try {
        const component = (
          <RespiratoryTraining
            onBack={handleBackToList}
            initialDeptId={currentDeptKey}
            singleMode
            deptData={deptData}
          />
        );
        return component;
      } catch (err) {
        console.error("RespiratoryTraining render error:", err);
        return (
          <div className="max-w-2xl mx-auto p-8 text-center">
            <p className="text-red-500">组件加载失败，请刷新重试</p>
          </div>
        );
      }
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
          onCaseSelect={(c: { key: string; name: string; desc: string; botId: string }) => handleCaseSelect(c, (deptCases as Array<{ key: string; name: string; desc: string; botId: string }>).indexOf(c))}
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
      {/* 过渡加载遮罩 */}
      {isTransitioning && (
        <div className="fixed inset-0 bg-white/80 flex items-center justify-center z-[100] backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-[#37B092] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-[#666]">加载中...</p>
          </div>
        </div>
      )}
      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
    </div>
  );
}
