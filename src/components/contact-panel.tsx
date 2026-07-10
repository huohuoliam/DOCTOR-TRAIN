"use client";

export function ContactPanel() {
  const contacts = [
    {
      icon: "👩‍💼",
      title: "科室运营对接",
      desc: "日常运营问题、排班咨询、数据核对",
      items: ["对接人：科室运营专员", "工作时间：09:00 - 18:00（工作日）", "响应时效：2小时内回复"],
    },
    {
      icon: "🛠️",
      title: "技术支持",
      desc: "APP/网页端功能异常、登录问题、bug反馈",
      items: ["技术支持热线：400-XXX-XXXX", "工作时间：08:00 - 22:00（全年无休）", "紧急问题优先拨打电话"],
    },
    {
      icon: "📝",
      title: "质检申诉",
      desc: "质检结果异议、差评申诉、投诉复核",
      items: ["申诉邮箱：quality@jdhealth.com", "提交材料：截图+情况说明", "处理时效：3个工作日内回复"],
    },
    {
      icon: "💰",
      title: "财务结算",
      desc: "诊费结算、收入核对、开票问题",
      items: ["财务对接：财务专员", "工作时间：10:00 - 17:00（工作日）", "每月10日后可申请上月发票"],
    },
    {
      icon: "🏥",
      title: "医疗事务",
      desc: "医疗纠纷、处方审核、执业合规",
      items: ["医疗事务部：med@jdhealth.com", "重大医疗事件请立即电话报备", "24小时应急响应机制"],
    },
    {
      icon: "💬",
      title: "反馈建议",
      desc: "产品功能建议、体验优化反馈",
      items: ["反馈入口：APP内「我的-意见反馈」", "产品团队每周整理评估", "优质建议采纳有奖励"],
    },
  ];

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="mx-auto max-w-[800px]">
        <div className="mb-4 rounded-xl bg-white p-6 shadow-[0_1px_4px_rgba(55,176,146,0.06)]">
          <h2 className="mb-2 flex items-center gap-2 text-xl font-bold text-[#1a1a2e]">
            📞 联系我们
          </h2>
          <p className="text-sm text-[#666]">
            遇到问题随时联系我们，我们会尽快为您处理
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {contacts.map((c, i) => (
            <div
              key={i}
              className="rounded-xl bg-white p-5 shadow-[0_1px_4px_rgba(55,176,146,0.06)] transition-shadow duration-150 hover:shadow-[0_4px_12px_rgba(55,176,146,0.12)]"
            >
              <div className="mb-2 flex items-center gap-3">
                <span className="text-2xl">{c.icon}</span>
                <h3 className="text-[15px] font-bold text-[#1a1a2e]">{c.title}</h3>
              </div>
              <p className="mb-3 text-[13px] text-[#666]">{c.desc}</p>
              {c.items.map((item, j) => (
                <div
                  key={j}
                  className="relative pl-3 text-[12px] leading-[1.8] text-[#555] before:absolute before:left-0 before:text-[#37B092] before:content-['•']"
                >
                  {item}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
