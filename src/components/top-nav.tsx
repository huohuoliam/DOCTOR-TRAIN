"use client";

import { useState, useEffect } from "react";

type NavItem = {
  key: string;
  label: string;
};

const NAV_ITEMS: NavItem[] = [
  { key: "training", label: "AI模拟训练仓" },
  { key: "growth", label: "接单成长路径" },
  { key: "quickstart", label: "快速入门" },
  { key: "contact", label: "联系我们" },
];

type TopNavProps = {
  onNavClick: (key: string) => void;
  showBackButton?: boolean;
  onBack?: () => void;
  onAdminTrigger?: () => void;
};

export function TopNav({ onNavClick, showBackButton, onBack, onAdminTrigger }: TopNavProps) {
  const [activeKey, setActiveKey] = useState<string>("training");
  const [clickCount, setClickCount] = useState(0);

  // 监听滚动，更新当前激活项
  useEffect(() => {
    if (showBackButton) return; // 子页面不监听

    const sectionIds = ["section-training", "section-growth", "section-quickstart", "section-contact"];
    const keyMap: Record<string, string> = {
      "section-training": "training",
      "section-growth": "growth",
      "section-quickstart": "quickstart",
      "section-contact": "contact",
    };

    const handleScroll = () => {
      const scrollY = window.scrollY + 100;
      let current = "training";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = keyMap[id];
        }
      }
      setActiveKey(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [showBackButton]);

  // 隐藏入口：连续点击 Logo 5 次唤起运营后台
  const handleLogoClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (newCount >= 5 && onAdminTrigger) {
      onAdminTrigger();
      setClickCount(0);
    }
    // 2 秒后重置计数
    setTimeout(() => setClickCount((c) => (c === newCount ? 0 : c)), 2000);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14 sm:h-16 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between">
        {/* 左侧 Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          {showBackButton && onBack && (
            <button
              onClick={onBack}
              className="mr-1 flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="返回"
            >
              <svg className="w-5 h-5 text-[#666]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#37B092] flex items-center justify-center text-white font-bold text-xs sm:text-sm cursor-pointer shrink-0" onClick={handleLogoClick}>
            JD
          </div>
          <span className="text-[#1a1a1a] font-semibold text-sm sm:text-base truncate max-w-[140px] sm:max-w-none">京东医生成长平台</span>
        </div>

        {/* 右侧导航 */}
        <div className="relative flex-1 sm:flex-none">
          <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto hide-scrollbar max-w-full sm:max-w-none flex-nowrap pl-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeKey === item.key && !showBackButton;
              const handleClick = () => onNavClick(item.key);
              return (
                <button
                  key={item.key}
                  onClick={handleClick}
                  className={`px-2 sm:px-4 py-2 text-xs sm:text-sm rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-[#37B092] text-white font-medium"
                      : "text-[#666] hover:text-[#333] hover:bg-gray-50"
                  }`}
                >
                {item.label}
              </button>
            );
          })}
          {/* 右侧留出滑动空间 */}
          <div className="w-4 shrink-0" />
        </div>
        {/* 右侧渐隐遮罩 - 提示可滑动（仅移动端显示） */}
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-white to-transparent sm:hidden" />
      </div>
      </div>
    </nav>
  );
}
