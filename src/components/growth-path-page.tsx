"use client";

export function GrowthPathPage() {
  const steps = [
    {
      step: "STEP 1 · 学习",
      title: "规则学习",
      desc: "掌握排班·服务·结算 全部平台规则",
      icon: "📚",
      bgColor: "#E6F7FF",
    },
    {
      step: "STEP 2 · 模拟",
      title: "AI模拟训练仓",
      desc: "AI模拟真实患者 多科室反复练习",
      icon: "🤖",
      bgColor: "#F9F0FF",
    },
    {
      step: "STEP 3 · 上岗",
      title: "正式接诊",
      desc: "通过考核后上岗 开始为患者服务",
      icon: "🩺",
      bgColor: "#E8F5F0",
    },
  ];

  return (
    <div className="space-y-8">
      {/* 接单成长路径模块 */}
      <div className="bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-6 md:p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[#F9F0FF] flex items-center justify-center">
            <svg className="w-5 h-5 text-[#722ed1]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
              <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
              <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
              <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-[#1a1a1a]">接单成长路径</h2>
        </div>
        <p className="text-sm text-[#666] ml-11 mb-8">
          按步骤完成学习 → 模拟 → 正式上岗
        </p>

        {/* 三步流程图 */}
        <div className="flex items-center justify-center gap-2 md:gap-6">
          {steps.map((s, idx) => (
            <div key={idx} className="flex items-center">
              <div className="flex flex-col items-center text-center">
                <div
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center text-2xl md:text-3xl mb-3"
                  style={{ backgroundColor: s.bgColor }}
                >
                  {s.icon}
                </div>
                <div className="text-xs font-medium text-[#37B092] mb-1">{s.step}</div>
                <div className="text-sm font-semibold text-[#1a1a1a] mb-1">{s.title}</div>
                <div className="text-xs text-[#999] max-w-[120px]">{s.desc}</div>
              </div>
              {idx < steps.length - 1 && (
                <div className="ml-2 md:ml-6 text-[#cccccc] text-xl md:text-2xl font-light">
                  →
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
