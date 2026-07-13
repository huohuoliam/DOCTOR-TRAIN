"use client";

import { AlertTriangle, CheckCircle2, XCircle, Info } from "lucide-react";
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
    { id: 1, title: "辱骂、骚扰、态度恶劣", desc: "包含侮辱、歧视、攻击性言辞、与用户产生争执或态度冷漠等", result: "1次严重警告，3次及以上清退" },
    { id: 2, title: "私加微信等联系方式", desc: "指引用户添加微信、QQ、电话或其他非平台联系方式", result: "直接清退" },
    { id: 3, title: "AI/他人代答", desc: "全程或大部分由AI生成或他人代答，无自身专业判断输出", result: "1次严重警告，3次及以上清退" },
    { id: 4, title: "涉及黄赌毒等违禁内容", desc: "传播淫秽、色情、赌博、毒品等违法违规内容", result: "直接清退" },
    { id: 5, title: "推荐非正规渠道产品/服务", desc: "推荐非平台合作的药品、医美产品、保健品或线下机构", result: "1次严重警告，3次及以上清退" },
    { id: 6, title: "超范围执业", desc: "超出执业范围或资质进行诊疗、开具处方或提供医疗建议", result: "1次严重警告，3次及以上清退" },
    { id: 7, title: "首诊直接开处方", desc: "首次接诊未询问病情、未判断适应症即直接开方", result: "1次严重警告，3次及以上清退" },
    { id: 8, title: "开具禁售或违规药品", desc: "开具国家禁售、管控类或超出平台目录的药品", result: "直接清退" },
    { id: 9, title: "误诊、漏诊、错诊", desc: "诊断错误、遗漏重要病情或给出错误诊疗方案", result: "1次严重警告，3次及以上清退" },
    { id: 10, title: "虚假承诺疗效", desc: "承诺治愈率、保证见效或夸大治疗效果", result: "1次严重警告，3次及以上清退" },
    { id: 11, title: "泄露隐私/违反保密规定", desc: "泄露用户个人信息、病历资料或平台内部规则", result: "直接清退" },
    { id: 12, title: "恶意刷单、刷量", desc: "通过技术手段或人工方式虚假接单、刷好评", result: "直接清退" },
    { id: 13, title: "引导线下交易/绕平台", desc: "引导用户绕过平台进行私下交易或付费", result: "直接清退" },
    { id: 14, title: "散播负面信息、诋毁平台", desc: "在用户面前或公开渠道诋毁平台、散播负面言论", result: "1次严重警告，3次及以上清退" },
    { id: 15, title: "拒不配合平台管理", desc: "拒绝配合质检、申诉处理或违反平台管理规定", result: "1次严重警告，3次及以上清退" },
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
    { text: "每日需固定值班时段(7:30-22:00)，至少值班8小时", highlights: [{ text: "至少值班8小时", color: "green" }] },
    { text: "值班时段保持工作状态，及时响应患者诉求，响应时长不超过6分钟", highlights: [{ text: "不超过6分钟", color: "red" }] },
    { text: "月度值班时长与服务质量挂钩，影响排班优先级", highlights: [{ text: "影响排班优先级", color: "red" }] },
  ];

  const clockInRules = [
    { text: "医生需按排班时间准时上线，迟到超过30分钟记为旷工", highlights: [{ text: "迟到超过30分钟记为旷工", color: "red" }] },
    { text: "旷工一次扣除当日排班时薪的50%，累计3次取消当月排班资格", highlights: [{ text: "取消当月排班资格", color: "red" }] },
    { text: "排班与实际工作数据实时同步，确保信息准确", highlights: [{ text: "实时同步", color: "green" }] },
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
          <h3 className="text-base font-semibold text-[#1a1a1a]">值班时长</h3>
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
    { text: "星级激励 五星及以上医生可获得额外激励奖励： 5-6星额外+1元/小时，7-8星额外+2元/小时", highlights: [{ text: "5-6星额外+1元/小时", color: "green" }, { text: "7-8星额外+2元/小时", color: "green" }] },
    { text: "每月表现优异医生（高接诊量、高解决率），优先获得额外排班机会", highlights: [{ text: "优先获得额外排班机会", color: "green" }] },
    { text: "排班时段：每日7:00-22:00，分为白班、中班、晚班，每个班次3小时", highlights: [{ text: "7:00-22:00", color: "green" }, { text: "每个班次3小时", color: "green" }] },
    { text: "排班时长固定3小时，不可更改；每日不可超过4个排班", highlights: [{ text: "每日不可超过4个排班", color: "red" }] },
  ];

  const bonusItems = [
    "五星及以上医生额外时薪激励",
    "月接诊量排名靠前",
    "高解决率、高满意度",
    "积极参与额外排班",
  ];

  const penaltyItems = [
    "用户投诉成立",
    "质检违规扣分",
    "排班迟到/旷工/早退",
    "月度总工时不足40小时",
  ];

  const wageData = [
    { period: "白班（9:00-12:00 / 14:00-18:00）", wage: "25元/时", note: "基础时薪（5-8星有额外激励）" },
    { period: "中班（12:00-14:00）", wage: "25元/时", note: "基础时薪（5-8星有额外激励）" },
    { period: "晚班（18:00-22:00）", wage: "25元/时", note: "基础时薪（5-8星有额外激励）" },
    { period: "夜间（22:00-次日9:00）", wage: "无排班", note: "仅接咨询单，无排班时薪" },
  ];

  const deductionRules = [
    { text: "迟到/早退：超过15分钟以上，记警告一次，该班次只结算一半排班费用", highlights: [{ text: "记警告一次", color: "red" }, { text: "只结算一半", color: "red" }] },
    { text: "旷工（未打卡）：该班次费用全部不结算，记警告一次", highlights: [{ text: "全部不结算", color: "red" }, { text: "记警告一次", color: "red" }] },
    { text: "双周内连续2次警告，暂停接下来3天排班", highlights: [{ text: "暂停接下来3天排班", color: "red" }] },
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
