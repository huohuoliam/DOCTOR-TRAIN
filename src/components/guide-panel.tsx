"use client";

export function GuidePanel() {
  const guides = [
    {
      title: "🚀 快速上手",
      items: [
        { subtitle: "登录与认证", points: ["下载医生端APP或登录网页端", "使用手机号注册，完成人脸识别验证", "上传执业医师资格证，等待资质审核（3-5个工作日）", "通过审核后签署服务协议即可开始接诊"] },
        { subtitle: "首次接诊准备", points: ["完善个人资料和擅长领域介绍", "设置接诊科室和可接诊时间段", "熟悉APP操作界面：待接诊/问诊中/已结束", "了解平台规则和质检标准，避免违规扣分"] },
        { subtitle: "接单流程", points: ["点击「上线」按钮进入待接单状态", "系统派单后，5分钟内点击「接单」", "进入问诊界面，开始与患者沟通", "问诊结束后点击「结束问诊」，完成病历"] },
      ],
    },
    {
      title: "⚙️ 常用操作",
      items: [
        { subtitle: "排班与请假", points: ["进入「排班」页面，选择可接诊时间段", "点击「提交排班」完成申请", "请假需提前6小时在系统内提交申请", "临时有事可点击「忙碌」暂停接单"] },
        { subtitle: "处方开具", points: ["问诊结束后，点击「开具处方」", "选择药品、填写剂量和用法用量", "确认无误后提交，等待药师审核", "药师审核通过后处方生效，患者可购买"] },
        { subtitle: "查看数据", points: ["进入「数据」页面查看个人运营数据", "可按日/周/月维度查看接诊量、好评率等", "关注分层评级变化，及时调整服务策略", "收入明细在「我的-收入」中查看"] },
      ],
    },
    {
      title: "❓ 常见问题",
      items: [
        { subtitle: "账号相关", points: ["忘记密码：登录页点击「忘记密码」重置", "更换手机：新设备登录需人脸识别验证", "账号锁定：联系运营同学解锁", "离职注销：联系运营处理"] },
        { subtitle: "费用结算", points: ["诊费按月结算，次月10日前到账", "结算明细在「收入明细」中可查", "对账单有疑问可联系运营核对", "奖励、补贴一并计入当月收入"] },
        { subtitle: "申诉通道", points: ["差评申诉：收到差评后48小时内提交申诉", "投诉申诉：24小时内提交说明和证据", "质检申诉：收到质检通知后3个工作日内", "申诉结果会通过站内信通知"] },
      ],
    },
  ];

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="mx-auto max-w-[800px]">
        {guides.map((section, i) => (
          <div
            key={i}
            className="mb-4 rounded-xl bg-white p-5 shadow-[0_1px_4px_rgba(55,176,146,0.06)]"
          >
            <h3 className="mb-4 flex items-center gap-2 border-b-2 border-[#E8F5F0] pb-[10px] text-[17px] font-bold text-[#1a1a2e]">
              {section.title}
            </h3>
            {section.items.map((sub, j) => (
              <div
                key={j}
                className="mb-[14px] rounded-lg border-l-[3px] border-l-[#37B092] bg-[#f8faf9] px-4 py-3"
              >
                <h4 className="mb-2 text-sm font-semibold text-[#2D9A7E]">
                  {sub.subtitle}
                </h4>
                {sub.points.map((item: string, k: number) => (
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
