"use client";

import { QC_DATA, type QCLevel } from "@/lib/data";

export function QCPanel() {
  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="mx-auto max-w-[800px]">
        {QC_DATA.map((qc: QCLevel, i: number) => {
          const parts = qc.level.split("·");
          const levelName = parts[0].trim();
          const levelDesc = parts[1] ? parts[1].trim() : "";

          return (
            <div
              key={i}
              className="mb-4 rounded-xl bg-white p-5 shadow-[0_1px_4px_rgba(55,176,146,0.06)]"
            >
              <div className="mb-[14px] flex items-center gap-2 border-b-2 border-[#fee2e2] pb-[10px]">
                <span
                  className="inline-block rounded-md px-[10px] py-[2px] text-xs font-semibold text-white"
                  style={{ background: qc.color }}
                >
                  {levelName}
                </span>
                <span className="text-[17px] font-bold text-[#1a1a2e]">
                  {levelDesc}
                </span>
              </div>
              {qc.items.map((item, j: number) => (
                <div
                  key={j}
                  className="mb-[6px] rounded-lg px-[14px] py-[10px] text-[13px] leading-[1.6]"
                  style={{ background: qc.bgColor }}
                >
                  <div className="mb-[2px] font-semibold text-[#1a1a2e]">
                    {item.name}
                  </div>
                  <div className="text-[#666]">{item.desc}</div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
