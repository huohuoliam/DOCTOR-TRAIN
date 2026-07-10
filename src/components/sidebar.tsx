"use client";

import { NAV_ITEMS, type NavItem } from "@/lib/data";

interface SidebarProps {
  activeTab: string;
  onTabChange: (key: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  return (
    <aside className="flex w-[120px] shrink-0 flex-col border-r border-[#e8e8e8] bg-white pt-4">
      {NAV_ITEMS.map((item: NavItem) => (
        <button
          key={item.key}
          onClick={() => onTabChange(item.key)}
          className={`flex cursor-pointer flex-col items-center rounded-r-[16px] border-l-[3px] px-2 py-[14px] transition-all duration-150 mr-2 mb-1 ${
            activeTab === item.key
              ? "border-l-[#37B092] bg-[#E8F5F0]"
              : "border-l-transparent hover:bg-[#EDF7F3]"
          }`}
        >
          <span className="mb-1 text-2xl">{item.emoji}</span>
          <span
            className={`text-xs leading-[1.3] text-center ${
              activeTab === item.key
                ? "font-bold text-[#37B092]"
                : "font-normal text-[#666]"
            }`}
          >
            {item.label}
          </span>
        </button>
      ))}
    </aside>
  );
}
