"use client";

export function ContactPage() {
  const contacts = [
    {
      title: "科室运营",
      desc: "排班、业务、运营相关问题",
      icon: "🏥",
      color: "#37B092",
      contact: "运营对接群",
    },
    {
      title: "技术支持",
      desc: "系统使用、功能故障、bug反馈",
      icon: "💻",
      color: "#1677ff",
      contact: "技术支持群",
    },
    {
      title: "质检申诉",
      desc: "质检结果申诉、违规复核",
      icon: "📋",
      color: "#dc2626",
      contact: "质检申诉通道",
    },
    {
      title: "财务结算",
      desc: "薪资结算、提现、费用疑问",
      icon: "💰",
      color: "#fa8c16",
      contact: "财务对接群",
    },
    {
      title: "医疗事务",
      desc: "医疗合规、执业范围、处方权",
      icon: "⚕️",
      color: "#722ed1",
      contact: "医政对接人",
    },
    {
      title: "反馈建议",
      desc: "产品建议、功能需求、体验优化",
      icon: "💡",
      color: "#13c2c2",
      contact: "意见反馈入口",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 联系我们模块 */}
      <div className="bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-6 md:p-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[#FFF1F0] flex items-center justify-center">
            <svg className="w-5 h-5 text-[#dc2626]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-[#1a1a1a]">联系我们</h2>
        </div>
        <p className="text-sm text-[#666] ml-11 mb-6">
          如有任何问题或建议，欢迎反馈
        </p>

        <div className="grid gap-4 grid-cols-2 md:grid-cols-3">
          {contacts.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-3 rounded-xl border border-[#eeeeee] bg-white p-5 transition-all duration-150 hover:shadow-[0_4px_12px_rgba(55,176,146,0.12)]"
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg text-xl"
                style={{ backgroundColor: `${item.color}15` }}
              >
                {item.icon}
              </div>
              <div>
                <div className="text-sm font-semibold text-[#1a1a1a] mb-1">{item.title}</div>
                <div className="text-xs text-[#666] mb-2">{item.desc}</div>
                <div className="text-xs font-medium" style={{ color: item.color }}>
                  {item.contact}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 问题反馈 */}
      <div className="bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-10 text-center">
        <div className="w-14 h-14 rounded-full bg-[#E8F5F0] flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-[#37B092]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-[#1a1a1a] mb-2">问题反馈</h3>
        <p className="text-sm text-[#666] mb-6">欢迎发送邮件，我们将尽快回复</p>
        <a
          href="mailto:guojie61@jd.com"
          className="inline-flex items-center justify-center rounded-lg bg-[#37B092] px-6 py-2.5 text-sm font-medium text-white transition-all duration-150 hover:bg-[#2D9A7E]"
        >
          guojie61@jd.com
        </a>
      </div>
    </div>
  );
}
