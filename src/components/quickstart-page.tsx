"use client";

import { AlertTriangle, CheckCircle2, XCircle, Info } from "lucide-react";
import type { ReactNode } from "react";

// 模块1：服务规范
function ServiceRulesSection() {
  const basicRules = [
    {
      text: "准确诊断：不错诊、不漏诊",
      highlights: [{ text: "不错诊、不漏诊", color: "green" }],
    },
    {
      text: "专业回复：及时响应，避免不耐烦、敷衍、生硬",
      highlights: [
        { text: "不耐烦、敷衍、生硬", color: "red" },
        { text: "及时响应", color: "green" },
      ],
    },
    {
      text: "信息齐全：问诊信息包括主诉、现病史、既往史、用药史等必要信息",
      highlights: [{ text: "主诉、现病史、既往史、用药史", color: "green" }],
    },
    {
      text: "诊断明确：给出明确的诊断结论及依据，不模棱两可",
      highlights: [{ text: "诊断结论及依据", color: "green" }],
    },
    {
      text: "方案完整：包含用药建议、生活指导、就医建议等完整方案",
      highlights: [{ text: "用药建议、生活指导、就医建议", color: "green" }],
    },
    {
      text: "隐私保护：严格保护用户隐私，不泄露任何个人信息",
      highlights: [{ text: "严格保护", color: "green" }],
    },
    {
      text: "合规用语：使用规范医学用语，不得出现违规宣传用语",
      highlights: [{ text: "违规宣传用语", color: "red" }],
    },
  ];

  const controlRules = [
    {
      text: "首次违规：警告并下架3天",
      highlights: [
        { text: "下架3天", color: "red" },
        { text: "警告", color: "orange" },
      ],
    },
    {
      text: "二次违规：下架7天并重新考核",
      highlights: [
        { text: "下架7天", color: "red" },
        { text: "重新考核", color: "orange" },
      ],
    },
    {
      text: "三次违规：关闭排班权限，永不纳入",
      highlights: [{ text: "关闭排班权限，永不纳入", color: "red" }],
    },
    {
      text: "严重违规（如误诊致严重后果）：直接清退并追究责任",
      highlights: [{ text: "直接清退并追究责任", color: "red" }],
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
            管控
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
    { id: 1, title: "私联用户", desc: "引导微信/电话/线下交易", result: "轻度7天停单，重度永久封禁" },
    { id: 2, title: "违规首诊", desc: "首诊未按规范流程进行", result: "警告 + 扣罚50元" },
    { id: 3, title: "回复质量差", desc: "回复敷衍、字数过少、模板化", result: "警告 + 扣罚30元" },
    { id: 4, title: "超范围执业", desc: "超出执业范围开具处方或建议", result: "停单7天 + 扣罚200元" },
    { id: 5, title: "误诊漏诊", desc: "诊断错误或遗漏重要疾病", result: "停单30天 + 重新考核" },
    { id: 6, title: "隐私泄露", desc: "泄露患者隐私信息", result: "永久封禁 + 追究责任" },
    { id: 7, title: "态度恶劣", desc: "言语不当、态度生硬、不耐烦", result: "警告 + 扣罚50元" },
    { id: 8, title: "违规宣传", desc: "推荐药品/保健品/机构", result: "扣罚100元 + 停单3天" },
    { id: 9, title: "回复超时", desc: "首次回复超过5分钟", result: "警告 + 扣罚20元" },
    { id: 10, title: "未跟进", desc: "问诊结束前未主动跟进", result: "警告 + 扣罚30元" },
    { id: 11, title: "处方错误", desc: "开错药品、剂量或用法", result: "停单7天 + 扣罚100元" },
    { id: 12, title: "虚假报告", desc: "伪造病历或检查报告", result: "永久封禁" },
    { id: 13, title: "推诿患者", desc: "无故拒绝接诊或推诿", result: "警告 + 扣罚50元" },
    { id: 14, title: "信息不全", desc: "问诊信息采集不完整", result: "警告 + 扣罚20元" },
    { id: 15, title: "反复投诉", desc: "月度投诉≥3次", result: "停单15天 + 重新培训" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {violations.map((v) => (
        <div
          key={v.id}
          className="bg-[#FFF1F0] border border-[#FFCCC7] rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="w-6 h-6 rounded-md bg-[#dc2626] text-white text-xs font-bold flex items-center justify-center">
              {v.id}
            </span>
            <h4 className="text-[#dc2626] font-semibold text-sm">{v.title}</h4>
          </div>
          <p className="text-[#666] text-xs mb-2 leading-relaxed">{v.desc}</p>
          <p className="text-[#dc2626] text-xs font-medium">后果：{v.result}</p>
        </div>
      ))}
    </div>
  );
}

// 模块3：排班值班要求
function SchedulingSection() {
  const shiftRules = [
    { text: "每周需提报至少3个班次", highlights: [{ text: "至少3个班次", color: "blue" }] },
    { text: "提报时间：每周日18点前提交下周班次", highlights: [{ text: "每周日18点前", color: "red" }] },
    { text: "每次可提报1-4个班次，不超过4个", highlights: [{ text: "不超过4个", color: "blue" }] },
    { text: "班次一旦确认不得随意更改", highlights: [{ text: "不得随意更改", color: "red" }] },
    { text: "班次开始前30分钟内&开始后，无法取消", highlights: [{ text: "开始前30分钟内&开始后", color: "red" }] },
  ];

  const clockInRules = [
    { text: "需在班次开始前5分钟内打卡", highlights: [{ text: "开始前5分钟内", color: "green" }] },
    { text: "未打卡 → 记为旷工，不结算排班时薪", highlights: [{ text: "记为旷工，不结算排班时薪", color: "red" }] },
    { text: "迟到10分钟内：警告一次", highlights: [{ text: "警告一次", color: "orange" }] },
    { text: "迟到超过30分钟：扣除一半排班费用", highlights: [{ text: "扣除一半排班费用", color: "red" }] },
  ];

  const durationRules = [
    { text: "排班期间派单开关需保持打开", highlights: [{ text: "派单开关打开", color: "green" }] },
    { text: "每班次开诊时长需大于55分钟", highlights: [{ text: "大于55分钟", color: "green" }] },
    { text: "开诊不足55分钟/期间未接单 → 扣除该班次费用", highlights: [{ text: "扣除该班次费用", color: "red" }] },
    { text: "开诊时长不足且无正当理由：平台警告一次", highlights: [{ text: "平台警告一次", color: "orange" }] },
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

  return (
    <div className="space-y-5">
      {/* 提报班次 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1677ff]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">提报班次</h3>
        </div>
        <div className="px-5 py-2">
          {shiftRules.map((rule, i) => (
            <div
              key={i}
              className={`flex gap-3 py-3.5 text-[14px] text-[#333] leading-relaxed ${
                i !== shiftRules.length - 1 ? "border-b border-[#f5f5f5]" : ""
              }`}
            >
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#E6F4FF] text-[#1677ff] text-xs font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <span>{renderHighlights(rule.text, rule.highlights)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 按时打卡 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#fa8c16]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">按时打卡</h3>
        </div>
        <div className="px-5 py-2">
          {clockInRules.map((rule, i) => (
            <div
              key={i}
              className={`flex gap-3 py-3.5 text-[14px] text-[#333] leading-relaxed ${
                i !== clockInRules.length - 1 ? "border-b border-[#f5f5f5]" : ""
              }`}
            >
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#FFF7E6] text-[#fa8c16] text-xs font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <span>{renderHighlights(rule.text, rule.highlights)}</span>
            </div>
          ))}
        </div>
        {/* 警告提示框 */}
        <div className="mx-5 mb-5 mt-2 bg-[#FFF1F0] border border-[#FFCCC7] rounded-lg p-3 flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-[#f59e0b] flex-shrink-0 mt-0.5" />
          <span className="text-[13px] text-[#dc2626] leading-relaxed">
            双周内连续2次警告，暂停接下来3天排班
          </span>
        </div>
      </div>

      {/* 开诊时长 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">开诊时长</h3>
        </div>
        <div className="px-5 py-2">
          {durationRules.map((rule, i) => (
            <div
              key={i}
              className={`flex gap-3 py-3.5 text-[14px] text-[#333] leading-relaxed ${
                i !== durationRules.length - 1 ? "border-b border-[#f5f5f5]" : ""
              }`}
            >
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#E8F5F0] text-[#16a34a] text-xs font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <span>{renderHighlights(rule.text, rule.highlights)}</span>
            </div>
          ))}
        </div>
        <div className="mx-5 mb-5 mt-2 bg-[#FFF1F0] border border-[#FFCCC7] rounded-lg p-3 flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-[#f59e0b] flex-shrink-0 mt-0.5" />
          <span className="text-[13px] text-[#dc2626] leading-relaxed">
            双周内连续2次警告，暂停接下来3天排班
          </span>
        </div>
      </div>
    </div>
  );
}

// 模块5：激励结算
function IncentiveSection() {
  const incentiveRules = [
    { text: "用户满意度 Top 30% 的医生，享受额外激励奖金", highlights: [{ text: "Top 30%", color: "green" }] },
    { text: "解决方案率达标者，优先获得优质流量推荐", highlights: [{ text: "优质流量推荐", color: "green" }] },
    { text: "非排班时段接单贡献：额外班次奖励", highlights: [{ text: "额外班次奖励", color: "green" }] },
    { text: "每月17号结算上月薪酬，遇节假日顺延", highlights: [{ text: "每月17号", color: "green" }] },
  ];

  const bonusItems = [
    "用户好评率≥95%",
    "月接诊量Top 10%",
    "解决方案率达标",
    "非排班时段积极接单",
  ];

  const penaltyItems = [
    "用户满意度低于80%",
    "月度投诉≥3次",
    "质检不合格",
    "排班迟到/旷工",
  ];

  const wageData = [
    { period: "白班（9:00-18:00）", wage: "40元/时", note: "高峰时段" },
    { period: "晚班（18:00-22:00）", wage: "40元/时", note: "高峰时段" },
    { period: "夜班（22:00-次日9:00）", wage: "20元/时", note: "非高峰时段" },
  ];

  const deductionRules = [
    { text: "迟到超过30分钟：扣除一半排班费用", highlights: [{ text: "一半排班费用", color: "red" }] },
    { text: "旷工（未打卡/未开诊）：全部不结算", highlights: [{ text: "全部不结算", color: "red" }] },
    { text: "早退（提前结束排班）：结算一半", highlights: [{ text: "结算一半", color: "red" }] },
    { text: "质检违规：按违规等级扣罚", highlights: [{ text: "按违规等级扣罚", color: "red" }] },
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
      {/* 服务激励规则 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#f5f5f5]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#fa8c16]"></span>
            <h3 className="text-base font-semibold text-[#1a1a1a]">服务激励规则</h3>
          </div>
          <span className="text-xs text-[#fa8c16] bg-[#FFF7E6] px-2.5 py-1 rounded-full font-medium">
            激励
          </span>
        </div>
        <div className="px-5 py-2">
          {incentiveRules.map((rule, i) => (
            <div
              key={i}
              className={`flex gap-3 py-3.5 text-[14px] text-[#333] leading-relaxed ${
                i !== incentiveRules.length - 1 ? "border-b border-[#f5f5f5]" : ""
              }`}
            >
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#FFF7E6] text-[#fa8c16] text-xs font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <span>{renderHighlights(rule.text, rule.highlights)}</span>
            </div>
          ))}
        </div>

        {/* 加分/扣分项 */}
        <div className="px-5 pb-5 pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 加分项 */}
          <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-full bg-[#16a34a] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
              <h4 className="text-[#16a34a] font-semibold text-sm">加分项</h4>
            </div>
            <ul className="space-y-2">
              {bonusItems.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[#333]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] mt-2 flex-shrink-0"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* 扣分项 */}
          <div className="bg-[#FFF1F0] border border-[#FFCCC7] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-full bg-[#dc2626] flex items-center justify-center">
                <XCircle className="w-4 h-4 text-white" />
              </div>
              <h4 className="text-[#dc2626] font-semibold text-sm">扣分项</h4>
            </div>
            <ul className="space-y-2">
              {penaltyItems.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-[#333]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#dc2626] mt-2 flex-shrink-0"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 备注 */}
        <div className="mx-5 mb-5 bg-[#E8F5F0] rounded-lg p-3 flex items-start gap-2">
          <Info className="w-5 h-5 text-[#2D9A7E] flex-shrink-0 mt-0.5" />
          <span className="text-[13px] text-[#2D9A7E] leading-relaxed">
            注：激励系数根据月度考核结果浮动，以上规则适用于所有在线问诊订单
          </span>
        </div>
      </div>

      {/* 排班时薪标准 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2D9A7E]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">排班时薪标准</h3>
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

      {/* 扣费规则 */}
      <div className="bg-white rounded-xl border border-[#eeeeee] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#f5f5f5]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2D9A7E]"></span>
          <h3 className="text-base font-semibold text-[#1a1a1a]">扣费规则</h3>
        </div>
        <div className="px-5 py-2">
          {deductionRules.map((rule, i) => (
            <div
              key={i}
              className={`flex gap-3 py-3.5 text-[14px] text-[#333] leading-relaxed ${
                i !== deductionRules.length - 1 ? "border-b border-[#f5f5f5]" : ""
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
    </div>
  );
}

const SECTIONS = [
  { id: 1, color: "#2D9A7E", title: "极速问诊服务规范", content: <ServiceRulesSection /> },
  { id: 2, color: "#dc2626", title: "平台质检规则", content: <QCRulesSection /> },
  { id: 3, color: "#1677ff", title: "排班值班要求", content: <SchedulingSection /> },
  { id: 4, color: "#2D9A7E", title: "激励结算规则", content: <IncentiveSection /> },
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
        极速问诊服务规范 · 平台质检规则 · 排班值班要求 · 激励结算规则
      </p>

      {/* 4个纵向模块 */}
      {SECTIONS.map((section, i) => {
        const sectionIds = ["service-rules", "qc-rules", "scheduling", "incentive"];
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
