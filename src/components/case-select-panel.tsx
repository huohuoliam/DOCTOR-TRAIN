"use client";

import { ArrowLeft } from "lucide-react";

interface CaseItem {
  key: string;
  name: string;
  desc: string;
  botId: string;
}

interface CaseSelectPanelProps {
  deptName: string;
  cases: CaseItem[];
  onBack: () => void;
  onCaseSelect: (caseItem: CaseItem) => void;
  historyMap?: Record<number, boolean>;
}

export function CaseSelectPanel({ deptName, cases, onBack, onCaseSelect, historyMap }: CaseSelectPanelProps) {
  return (
    <div className="w-full">
      {/* Banner */}
      <div
        className="w-full py-12 text-center"
        style={{
          background: "linear-gradient(180deg, rgba(55,176,146,0.12) 0%, rgba(55,176,146,0.02) 100%)",
        }}
      >
        <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#37B092] shadow-sm">
          <span>🤖</span>
          <span>AI模拟训练仓</span>
        </div>
        <h1 className="text-2xl font-bold text-[#1a1a1a] mb-2">
          <span className="text-[#37B092]">{deptName}</span>病例训练
        </h1>
        <p className="text-sm text-[#666]">
          选择一个病例开始模拟问诊训练
        </p>
      </div>

      <div className="mx-auto max-w-[700px] px-6 -mt-6">
        {/* 返回按钮 */}
        <button
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1 text-sm text-[#666] hover:text-[#37B092] transition-colors"
        >
          <ArrowLeft size={16} />
          返回科室选择
        </button>

        <div className="rounded-xl bg-white p-8 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <div className="space-y-3">
            {cases.map((c, idx) => (
              <button
                key={c.key}
                onClick={() => onCaseSelect(c)}
                className="group flex w-full items-center gap-4 rounded-xl border border-[#eee] bg-white p-5 text-left transition-all duration-150 hover:border-[#37B092] hover:bg-[#F0FBF7] hover:shadow-[0_4px_12px_rgba(55,176,146,0.1)]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5F0] text-lg font-bold text-[#37B092] group-hover:bg-[#37B092] group-hover:text-white transition-colors">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-[#1a1a1a] flex items-center gap-2">
                    {c.name}
                    {historyMap?.[idx] && (
                      <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-[#E8F5F0] text-[#37B092]">
                        继续训练
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm text-[#666]">{c.desc}</div>
                </div>
                <div className="text-[#37B092] text-sm font-medium">
                  {historyMap?.[idx] ? "继续 →" : "开始训练 →"}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
