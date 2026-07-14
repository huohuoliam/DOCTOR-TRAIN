"use client";

import { AlertTriangle, Info } from "lucide-react";
import type { ReactNode } from "react";

// 模块1：服务规范
function ServiceRulesSection() {
  const basicRules = [
    {
      text: "2分钟内回复：确保沟通及时性，避免患者等待过长",
      highlights: [{ text: "2分钟内回复", color: "green" }],
    },
    {
      text: "全面采集病史：细致询问现病史、既往史、当前病症，全面覆盖关键环节",
      highlights: [{ text: "全面采集病史", color: "green" }],
    },
    {
      text: "精准给出诊断：结合专业知识、临床经验、病史与症状精准诊断；用通俗易懂语言解释，不错诊、不漏诊",
      highlights: [
        { text: "精准给出诊断", color: "green" },
        { text: "不错诊、不漏诊", color: "red" },
      ],
    },
    {
      text: "提供最佳建议：给予治疗方案、生活建议及康复指导；用药需明确用法用量、用药时长、注意事项",
      highlights: [{ text: "提供最佳建议", color: "green" }],
    },
    {
      text: "服务态度良好：耐心细致解答，避免不耐烦、敷衍、生硬，避免与患者发生任何冲突",
      highlights: [{ text: "不耐烦、敷衍、生硬", color: "red" }],
    },
    {
      text: "主动安抚患者：关注患者情绪，对焦虑或担忧的患者提供安抚和解释",
      highlights: [{ text: "主动安抚患者", color: "green" }],
    },
    {
      text: "共识再操作：转诊/退单需充分解释，得到用户回应后再操作",
      highlights: [{ text: "共识再操作", color: "green" }],
    },
  ];

  const controlRules = [
    {
      text: "每次医责差评 → 下架3天，已提报班次，下架期不可报班",
      highlights: [
        { text: "医责差评", color: "red" },
        { text: "下架3天", color: "red" },
      ],
    },
    {
      text: "30天内 差评+合规三级+服务四级+专业三四级+质控低分 累加3次 → 关闭排班权限，永不纳入",
      highlights: [
        { text: "累加3次", color: "red" },
        { text: "关闭排班权限，永不纳入", color: "red" },
      ],
    },
    {
      text: "出现专业一二级/服务一二级/合规一二级 → 关闭排班权限，永不纳入",
      highlights: [
        { text: "专业一二级/服务一二级/合规一二级", color: "red" },
        { text: "关闭排班权限，永不纳入", color: "red" },
      ],
    },
    {
      text: "质控评分：专业满分70分 + 服务满分30分，每日按比例抽检；评分高 → 更多排班机会；评分低 → 专业指导 + 影响排班；严重 → 关闭排班资格",
      highlights: [
        { text: "专业满分70分 + 服务满分30分", color: "green" },
        { text: "更多排班机会", color: "green" },
        { text: "关闭排班资格", color: "red" },
      ],
    },
    {
      text: "每月科室培训为成长必修课，需完成学习及考试；未完成/未通过 → 暂停排班",
      highlights: [
        { text: "成长必修课", color: "green" },
        { text: "暂停排班", color: "red" },
      ],
    },
  ];

  const renderHighlights = (text: string, highlights: { text: string; color: string }[]): ReactNode => {
    let result: any[] = [text];
    highlights.forEach((h, i) => {
      const idx = text.indexOf(h.text);
      if (idx >= 0) {
        const colorClass =
          h.color === "green"
            ? "text-[#16a34a] font-semibold"
            : h.color === "red"
            ? "text-[#dc2626] font-semibold"
            : "text-[#f59e0b] font-semibold";
        result = result.flatMap((part, j) => {
          if (typeof part === "string" && part.includes(h.text)) {
            const before = part.slice(0, part.indexOf(h.text));
            const after = part.slice(part.indexOf(h.text) + h.text.length);
            return [
              before,
              <span key={`h-${i}-${j}`} className={colorClass}>
                {h.text}
              </span>,
              after,
            ];
          }
          return [part];
        });
      }
    });
    return result;
  };

  return (
    <div className="space-y-5">
      {/* 基础服务要求 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#f5f5f5]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]"></span>
            <h3 className="text-base font-semibold text-[#1a1a1a]">基础服务要求</h3>
          </div>
          <span className="text-xs text-[#2D9A7E] bg-[#E8F5F0] px-2.5 py-1 rounded-full font-medium">
            7项要求
          </span>
        </div>
        <div className="px-5 py-2">
          {basicRules.map((rule, i) => (
            <div
              key={i}
              className={`flex gap-3 py-3.5 text-[14px] text-[#333] leading-relaxed ${
                i !== basicRules.length - 1 ? "border-b border-[#f5f5f5]" : ""
              }`}
            >
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#E8F5F0] text-[#2D9A7E] text-xs font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <span>{renderHighlights(rule.text, rule.highlights)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 服务管控规则 */}
      <div className="bg-white rounded-xl border border-[#FFCCC7] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#FFF1F0]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626]"></span>
            <h3 className="text-base font-semibold text-[#1a1a1a]">服务管控规则</h3>
          </div>
          <span className="text-xs text-[#dc2626] bg-[#FFF1F0] px-2.5 py-1 rounded-full font-medium">
            5项规则
          </span>
        </div>
        <div className="px-5 py-2">
          {controlRules.map((rule, i) => (
            <div
              key={i}
              className={`flex gap-3 py-3.5 text-[14px] text-[#333] leading-relaxed ${
                i !== controlRules.length - 1 ? "border-b border-[#f5f5f5]" : ""
              }`}
            >
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#FFF1F0] text-[#dc2626] text-xs font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <span>{renderHighlights(rule.text, rule.highlights)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 模块2：质检规则
function QCRulesSection() {
  const violations = [
    { id: 1, type: "私联用户", content: "引导微信/电话/线下交易", punishment: "轻度7天停单，重度永久封禁" },
    { id: 2, type: "违规首诊", content: "无线下诊断开展诊疗、开处方药", punishment: "-" },
    { id: 3, type: "违规处方", content: "手写处方拍照/超疗程/6岁以下无监护/麻精药品", punishment: "-" },
    { id: 4, type: "隐私泄露", content: "患者姓名/电话/报告发至外部渠道", punishment: "-" },
    { id: 5, type: "诊断失误", content: "遗漏急危重症/违背指南错误方案", punishment: "专业质控0分" },
    { id: 6, type: "恶意推销", content: "隐瞒禁忌/夸大功效/强制SKU", punishment: "差评触发处罚" },
    { id: 7, type: "辱骂/负评患者", content: "态度恶劣", punishment: "服务质控单项否决·得分清零" },
    { id: 8, type: "非本人接诊", content: "他人代登录抢单问诊", punishment: "-" },
    { id: 9, type: "跨执业范围", content: "如内科看皮肤科/开专科用药", punishment: "-" },
    { id: 10, type: "私下收费", content: "引导线下就医收取私人费用", punishment: "-" },
    { id: 11, type: "传播虚假信息", content: "谣言/虚假保健/偏方替代规范治疗", punishment: "-" },
    { id: 12, type: "篡改SKU推荐", content: "撤回调换顺序·人为首推套利", punishment: "-" },
    { id: 13, type: "重复推荐刷激励", content: "同天同患者多单刷激励", punishment: "风控识别倒扣+停单" },
    { id: 14, type: "空白问诊/挂机", content: "挂机不回复/恶意结束有效单", punishment: "-" },
    { id: 15, type: "伪造报告", content: "伪造检查报告/诊断证明协助报销", punishment: "-" },
  ];

  return (
    <div className="overflow-x-auto rounded-xl border border-[#eeeeee] shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#f5f5f5] text-[#333]">
            <th className="px-4 py-3 text-left font-semibold w-16">序号</th>
            <th className="px-4 py-3 text-left font-semibold w-32">违规类型</th>
            <th className="px-4 py-3 text-left font-semibold">具体内容</th>
            <th className="px-4 py-3 text-left font-semibold w-48">处罚说明</th>
          </tr>
        </thead>
        <tbody>
          {violations.map((v, i) => (
            <tr key={v.id} className={`border-t border-[#eeeeee] ${i % 2 === 1 ? 'bg-white' : 'bg-[#fafafa]'}`}>
              <td className="px-4 py-3 text-[#666]">{v.id}</td>
              <td className="px-4 py-3 text-[#dc2626] font-semibold">{v.type}</td>
              <td className="px-4 py-3 text-[#333] leading-relaxed">{v.content}</td>
              <td className="px-4 py-3 text-[#dc2626] font-medium">{v.punishment}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 模块3：排班值班要求
function SchedulingSection() {
  // 4.1 提报班次
  const submitRules = [
    { text: "每日18点释放次日班次", highlights: [{ text: "18点", color: "blue" }] },
    { text: "单次连续报名不超过4个班次", highlights: [{ text: "不超过4个", color: "red" }] },
    { text: "取消班次需提前30分钟在「我的排班」中操作", highlights: [{ text: "30分钟", color: "green" }] },
    { text: "班次开始前30分钟内&开始后，无法取消", highlights: [{ text: "30分钟内&开始后，无法取消", color: "red" }] },
  ];

  // 4.2 按时打卡
  const clockInRules = [
    { text: "打卡是排班时薪结算的唯一依据，需在开诊30分钟内完成", highlights: [{ text: "唯一依据", color: "red" }, { text: "30分钟内", color: "green" }] },
    { text: "开诊10分钟未打卡 → 记为迟到，扣除一半排班时薪", highlights: [{ text: "10分钟未打卡", color: "orange" }, { text: "扣除一半排班时薪", color: "red" }] },
    { text: "未打卡 → 记为旷工，不结算排班时薪", highlights: [{ text: "未打卡", color: "red" }, { text: "不结算排班时薪", color: "red" }] },
    { text: "不打卡/迟到≥1次/打卡时段不开诊≥1次 → 平台警告一次", highlights: [{ text: "平台警告一次", color: "orange" }] },
  ];

  // 4.3 开诊大于55分钟
  const durationRules = [
    { text: "排班期间保持派单开关打开，临近值班系统会发送开诊提醒", highlights: [{ text: "派单开关打开", color: "green" }] },
    { text: "每班次开诊时间需大于55分钟，系统循环排查", highlights: [{ text: "大于55分钟", color: "green" }] },
    { text: "开诊时间不足55分钟 → 平台警告一次", highlights: [{ text: "平台警告一次", color: "orange" }] },
    { text: "开诊不足55分钟/期间未接单 → 扣除该班次费用", highlights: [{ text: "扣除该班次费用", color: "red" }] },
    { text: "严重情况 → 关闭排班权限", highlights: [{ text: "关闭排班权限", color: "red" }] },
  ];

  // 4.4 服务激励规则
  const incentiveIntro = "围绕用户满意度、解决方案率、非排班时段接单贡献3个维度计算综合得分。";
  const incentiveRights = [
    { text: "科室排名Top 30%享优先选班权益（每周五公布名单）", highlights: [{ text: "Top 30%", color: "green" }] },
    { text: "获权医生每日17点提前选班", highlights: [{ text: "17点", color: "green" }] },
    { text: "长期高质量服务 → 平台额外班次奖励", highlights: [{ text: "额外班次奖励", color: "green" }] },
  ];
  const bonusItems = [
    "患者好评/推荐、质控高分 → 每单加分",
    "患者接受处方/检验单/方案 → 按周加分",
    "非排班时段接单 → 每单加分",
  ];
  const penaltyItems = [
    "医责差评/投诉 → 每单扣分",
    "质控低分案例 → 每单扣分",
  ];

  const renderHighlights = (text: string, highlights: { text: string; color: string }[]): ReactNode => {
    let result: any[] = [text];
    highlights.forEach((h, i) => {
      const idx = text.indexOf(h.text);
      if (idx >= 0) {
        const colorClass =
          h.color === "green"
            ? "text-[#16a34a] font-semibold"
            : h.color === "red"
            ? "text-[#dc2626] font-semibold"
            : h.color === "blue"
            ? "text-[#1677ff] font-semibold"
            : "text-[#f59e0b] font-semibold";
        result = result.flatMap((part, j) => {
          if (typeof part === "string" && part.includes(h.text)) {
            const before = part.slice(0, part.indexOf(h.text));
            const after = part.slice(part.indexOf(h.text) + h.text.length);
            return [
              before,
              <span key={`h-${i}-${j}`} className={colorClass}>
                {h.text}
              </span>,
              after,
            ];
          }
          return [part];
        });
      }
    });
    return result;
  };

  const renderRuleList = (
    rules: { text: string; highlights: { text: string; color: string }[] }[],
    dotColor: string,
    bgColor: string,
  ) => (
    <div className="px-5 py-2">
      {rules.map((rule, i) => (
        <div
          key={i}
          className={`flex gap-3 py-3.5 text-[14px] text-[#333] leading-relaxed ${
            i !== rules.length - 1 ? "border-b border-[#f5f5f5]" : ""
          }`}
        >
          <span
            className="flex-shrink-0 w-5 h-5 rounded-full text-xs font-semibold flex items-center justify-center"
            style={{ backgroundColor: bgColor, color: dotColor }}
          >
            {i + 1}
          </span>
          <span>{renderHighlights(rule.text, rule.highlights)}</span>
        </div>
      ))}
    </div>
  );

  const renderWarnBox = (text: string) => (
    <div className="mx-5 mb-5 mt-2 bg-[#FFF1F0] border border-[#FFCCC7] rounded-lg p-3 flex items-start gap-2">
      <AlertTriangle className="w-5 h-5 text-[#f59e0b] flex-shrink-0 mt-0.5" />
      <span className="text-[13px] text-[#dc2626] leading-relaxed">{text}</span>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* 4.1 提报班次 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1677ff]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">提报班次</h3>
          <span className="ml-auto text-xs text-[#1677ff] bg-[#E6F4FF] px-2 py-0.5 rounded-full">4.1</span>
        </div>
        {renderRuleList(submitRules, "#1677ff", "#E6F4FF")}
      </div>

      {/* 4.2 按时打卡 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#fa8c16]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">按时打卡</h3>
          <span className="ml-auto text-xs text-[#fa8c16] bg-[#FFF7E6] px-2 py-0.5 rounded-full">4.2</span>
        </div>
        {renderRuleList(clockInRules, "#fa8c16", "#FFF7E6")}
        {renderWarnBox("重要：双周内连续2次警告，暂停接下来3天排班")}
      </div>

      {/* 4.3 开诊大于55分钟 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">开诊大于55分钟</h3>
          <span className="ml-auto text-xs text-[#16a34a] bg-[#E8F5F0] px-2 py-0.5 rounded-full">4.3</span>
        </div>
        {renderRuleList(durationRules, "#16a34a", "#E8F5F0")}
        {renderWarnBox("重要：双周内连续2次警告，暂停接下来3天排班")}
      </div>

      {/* 4.4 服务激励规则 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2D9A7E]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">服务激励规则</h3>
          <span className="ml-auto text-xs text-[#2D9A7E] bg-[#E8F5F0] px-2 py-0.5 rounded-full">4.4</span>
        </div>
        <div className="px-5 py-4">
          <p className="text-[14px] text-[#333] leading-relaxed mb-4">
            <span className="font-semibold text-[#1a1a1a]">综合维度：</span>
            {incentiveIntro}
          </p>
          <p className="text-[14px] font-semibold text-[#1a1a1a] mb-2">权益说明</p>
          <div className="space-y-1 mb-4">
            {incentiveRights.map((r, i) => (
              <div key={i} className="flex gap-2 text-[14px] text-[#333] leading-relaxed">
                <span className="text-[#16a34a] mt-1">•</span>
                <span>{renderHighlights(r.text, r.highlights)}</span>
              </div>
            ))}
          </div>
          {/* 加分/扣分并列卡片 */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-full bg-[#22c55e] flex items-center justify-center">
                  <span className="text-white text-xs font-bold">✓</span>
                </div>
                <span className="font-semibold text-[#166534]">加分项</span>
              </div>
              <ul className="space-y-2">
                {bonusItems.map((item, i) => (
                  <li key={i} className="text-[13px] text-[#333] leading-relaxed pl-3 relative">
                    <span className="absolute left-0 text-[#22c55e]">·</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-full bg-[#ef4444] flex items-center justify-center">
                  <span className="text-white text-xs font-bold">✕</span>
                </div>
                <span className="font-semibold text-[#991B1B]">扣分项</span>
              </div>
              <ul className="space-y-2">
                {penaltyItems.map((item, i) => (
                  <li key={i} className="text-[13px] text-[#333] leading-relaxed pl-3 relative">
                    <span className="absolute left-0 text-[#ef4444]">·</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {/* 备注 */}
          <div className="bg-[#F0FDF9] border border-[#99F6E4] rounded-lg p-3 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#2D9A7E] flex-shrink-0 mt-0.5" />
            <span className="text-[13px] text-[#333] leading-relaxed">
              不同科室设置不同系数与上限，以科室运营通知为准。订单范围：前一周接诊的全部极速图文订单。
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 模块4：排班结算规则
function SettlementSection() {
  const wageData = [
    { period: "0:00 – 6:00", wage: "40元/时", note: "夜班高价时段" },
    { period: "6:00 – 24:00", wage: "20元/时", note: "日间常规时段" },
  ];

  const deductionRules = [
    { text: "打卡迟到 → 扣除一半排班费用", highlights: [{ text: "扣除一半排班费用", color: "red" }] },
    { text: "排班期间未接单 → 全部不结算", highlights: [{ text: "全部不结算", color: "red" }] },
    { text: "系统排查到开诊累计长时间不足55分钟 → 全部不结算", highlights: [{ text: "全部不结算", color: "red" }] },
    { text: "出现医责负向（差评/客诉/质控低分） → 该班次结算一半", highlights: [{ text: "结算一半", color: "red" }] },
  ];

  const renderHighlights = (text: string, highlights: { text: string; color: string }[]): ReactNode => {
    let result: any[] = [text];
    highlights.forEach((h, i) => {
      const idx = text.indexOf(h.text);
      if (idx >= 0) {
        const colorClass =
          h.color === "green"
            ? "text-[#16a34a] font-semibold"
            : "text-[#dc2626] font-semibold";
        result = result.flatMap((part, j) => {
          if (typeof part === "string" && part.includes(h.text)) {
            const before = part.slice(0, part.indexOf(h.text));
            const after = part.slice(part.indexOf(h.text) + h.text.length);
            return [
              before,
              <span key={`h-${i}-${j}`} className={colorClass}>
                {h.text}
              </span>,
              after,
            ];
          }
          return [part];
        });
      }
    });
    return result;
  };

  return (
    <div className="space-y-5">
      {/* 5.1 排班时薪标准 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2D9A7E]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">排班时薪标准</h3>
          <span className="ml-auto text-xs text-[#2D9A7E] bg-[#E8F5F0] px-2 py-0.5 rounded-full">5.1</span>
        </div>
        <div className="p-5 pt-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#f9f9f9]">
                <th className="text-left px-4 py-3 text-[#666] font-medium rounded-l-lg">时段</th>
                <th className="text-left px-4 py-3 text-[#666] font-medium">时薪</th>
                <th className="text-left px-4 py-3 text-[#666] font-medium rounded-r-lg">备注</th>
              </tr>
            </thead>
            <tbody>
              {wageData.map((row, i) => (
                <tr key={i} className="border-b border-[#f5f5f5] last:border-b-0">
                  <td className="px-4 py-3 text-[#333]">{row.period}</td>
                  <td className="px-4 py-3 text-[#1a1a1a] font-bold">{row.wage}</td>
                  <td className="px-4 py-3 text-[#999]">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5.2 扣费规则 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">扣费规则</h3>
          <span className="ml-auto text-xs text-[#dc2626] bg-[#FFF1F0] px-2 py-0.5 rounded-full">5.2</span>
        </div>
        <div className="px-5 py-2">
          {deductionRules.map((rule, i) => (
            <div
              key={i}
              className={`flex gap-3 py-3.5 text-[14px] text-[#333] leading-relaxed ${
                i !== deductionRules.length - 1 ? "border-b border-[#f5f5f5]" : ""
              }`}
            >
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#FFF1F0] text-[#dc2626] text-xs font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <span>{renderHighlights(rule.text, rule.highlights)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const QUICK_ENTRIES = [
  { title: "服务规范", desc: "基础·激励·管控", icon: "📋", color: "#E8F5F0", anchor: "qs-service" },
  { title: "质检规则", desc: "15项违规细则", icon: "⚠️", color: "#FFF1F0", anchor: "qs-qc" },
  { title: "排班要求", desc: "提报·打卡·时长", icon: "⏰", color: "#E6F7FF", anchor: "qs-schedule" },
  { title: "结算规则", desc: "时薪·扣费标准", icon: "💰", color: "#FFF7E6", anchor: "qs-settlement" },
];

const SECTIONS = [
  { id: 1, color: "#2D9A7E", title: "极速问诊服务规范", content: <ServiceRulesSection /> },
  { id: 2, color: "#dc2626", title: "平台质检规则", content: <QCRulesSection /> },
  { id: 3, color: "#1677ff", title: "排班值班要求", content: <SchedulingSection /> },
  { id: 4, color: "#2D9A7E", title: "排班结算规则", content: <SettlementSection /> },
];

export function QuickStartPage() {
  return (
    <div className="space-y-8">
      {/* 模块标题 */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#E8F5F0] flex items-center justify-center">
            <svg className="w-4 h-4 text-[#37B092]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-[#1a1a1a]">快速入门</h2>
        </div>
        <span className="text-xs text-[#999]">共4部分</span>
      </div>
      <p className="text-sm text-[#666] mb-6 ml-9">
        极速问诊服务规范 · 平台质检规则 · 排班值班要求 · 排班结算规则
      </p>

      {/* 快速导航卡片 */}
      <p className="text-sm text-[#666] mb-3 ml-9">
        点击下方卡片快速跳转到对应规则
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 ml-9">
        {QUICK_ENTRIES.map((entry, idx) => (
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

      {/* 4个纵向模块 */}
      {SECTIONS.map((section, i) => {
        const sectionIds = ["qs-service", "qs-qc", "qs-schedule", "qs-settlement"];
        return (
          <div key={section.id} id={sectionIds[i]}>
          {/* 编号标题 */}
          <div className="flex items-center gap-3 mb-4">
            <span
              className="w-8 h-8 rounded-lg text-white text-sm font-bold flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: section.color }}
            >
              {section.id}
            </span>
            <h3 className="text-base font-bold text-[#1a1a1a]">{section.title}</h3>
          </div>
          <div className="ml-11">
            <div className="h-px bg-[#eeeeee] -ml-11 mb-5"></div>
            {section.content}
          </div>
        </div>
        );
      })}
    </div>
  );
}
