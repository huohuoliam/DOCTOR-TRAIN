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

  const quickEntries = [
    { title: "服务规范", desc: "基础·激励·管控", icon: "📋", color: "#E8F5F0", anchor: "qs-service" },
    { title: "质检规则", desc: "15项违规细则", icon: "⚠️", color: "#FFF1F0", anchor: "qs-qc" },
    { title: "排班要求", desc: "提报·打卡·时长", icon: "⏰", color: "#E6F7FF", anchor: "qs-schedule" },
    { title: "结算规则", desc: "时薪·扣费标准", icon: "💰", color: "#FFF7E6", anchor: "qs-settlement" },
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

      {/* 规则学习入口模块 */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#E8F5F0] flex items-center justify-center">
              <svg className="w-4 h-4 text-[#37B092]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-[#1a1a1a]">规则学习入口</h3>
          </div>
          <span className="text-xs text-[#999]">共4部分</span>
        </div>
        <p className="text-sm text-[#666] ml-9 mb-5">
          极速问诊服务规范 · 平台质检规则 · 排班值班要求 · 排班结算规则
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickEntries.map((entry, idx) => (
            <a
              key={idx}
              href={entry.anchor ? `#${entry.anchor}` : '#quickstart'}
              className="block bg-white rounded-xl p-4 text-center border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.03)] transition-all duration-150 hover:shadow-[0_4px_12px_rgba(55,176,146,0.1)] hover:-translate-y-0.5"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl mx-auto mb-2"
                style={{ backgroundColor: entry.color }}
              >
                {entry.icon}
              </div>
              <h4 className="text-sm font-semibold text-[#333] mb-1">{entry.title}</h4>
              <p className="text-xs text-[#999]">{entry.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
