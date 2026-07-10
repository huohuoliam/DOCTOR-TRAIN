"use client";

import { SCHEDULING_RULES, type RuleSection } from "@/lib/data";

export function SchedulingPanel() {
  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="mx-auto max-w-[800px]">
        {SCHEDULING_RULES.map((section: RuleSection, i: number) => (
          <div
            key={i}
            className="mb-4 rounded-xl bg-white p-5 shadow-[0_1px_4px_rgba(55,176,146,0.06)]"
          >
            <h3 className="mb-4 flex items-center gap-2 border-b-2 border-[#E8F5F0] pb-[10px] text-[17px] font-bold text-[#1a1a2e]">
              {section.title}
            </h3>
            {section.content.map((sub, j: number) => (
              <div
                key={j}
                className="mb-[14px] rounded-lg border-l-[3px] border-l-[#37B092] bg-[#f8faf9] px-4 py-3"
              >
                <h4 className="mb-2 text-sm font-semibold text-[#2D9A7E]">
                  {sub.subtitle}
                </h4>
                {sub.items.map((item: string, k: number) => (
                  <div
                    key={k}
                    className="relative pl-3 text-[13px] leading-[1.8] text-[#444] before:absolute before:left-0 before:font-bold before:text-[#37B092] before:content-['•']"
                  >
                    {item}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
