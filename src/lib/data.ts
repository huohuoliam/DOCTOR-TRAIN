// 导航项
export interface NavItem {
  key: string;
  emoji: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { key: "scheduling", emoji: "📅", label: "排班规则" },
  { key: "platform", emoji: "📋", label: "平台服务规则" },
  { key: "training", emoji: "🤖", label: "AI模拟训练仓" },
  { key: "chat", emoji: "💬", label: "智能问答" },
  { key: "guide", emoji: "📖", label: "操作说明" },
  { key: "contact", emoji: "📞", label: "联系我们" },
];

// 排班规则数据
export const SCHEDULING_RULES: RuleSection[] = [
  {
    title: "🚀 极速问诊服务规范",
    content: [
      {
        subtitle: "响应时效要求",
        items: [
          "接单后需在5分钟内完成首响，超时未响应将自动转单",
          "问诊过程中两次回复间隔不超过5分钟",
          "问诊结束后10分钟内完成病历书写",
          "夜间（22:00-06:00）首响时限放宽至8分钟",
        ],
      },
      {
        subtitle: "服务质量标准",
        items: [
          "问诊回复需专业、耐心、有温度，禁止敷衍了事",
          "每单问诊回复不少于3轮有效交互",
          "需主动询问关键病史、症状、用药史等关键信息",
          "给出明确诊断建议和处理方案",
        ],
      },
      {
        subtitle: "禁止行为",
        items: [
          "禁止引导患者线下就诊或添加私人联系方式",
          "禁止推荐特定药品品牌或药店",
          "禁止开具与病情无关的药品",
          "禁止超执业范围接诊",
        ],
      },
    ],
  },
  {
    title: "⏰ 排班规则",
    content: [
      {
        subtitle: "排班申请",
        items: [
          "每周最低在线时长：白班≥40小时，夜班≥20小时",
          "需提前24小时在系统提交排班申请",
          "换班需双方同意并提前12小时报备",
          "临时无法值班需提前6小时请假，否则按旷工处理",
        ],
      },
      {
        subtitle: "旷工与处罚",
        items: [
          "未按时上线且未提前请假视为旷工",
          "单次旷工扣罚当日诊费收入的50%",
          "月累计旷工3次及以上，暂停接诊7天",
          "连续旷工5天视为自动退出平台",
        ],
      },
      {
        subtitle: "在线状态管理",
        items: [
          "上线后5分钟内须接受首单，否则系统自动切换为「忙碌」状态",
          "忙碌状态持续超过30分钟需说明原因",
          "长时间不响应将触发系统预警，连续3次预警按旷工处理",
        ],
      },
    ],
  },
  {
    title: "⭐ 优选规则",
    content: [
      {
        subtitle: "优选医生评选标准",
        items: [
          "五星好评率≥30% 且 CPH≥12 且 复诊率≥1%",
          "月接诊量≥300单",
          "质检零违规记录",
          "平均响应时间≤3分钟",
        ],
      },
      {
        subtitle: "优选医生权益",
        items: [
          "优先派单，订单倾斜30%",
          "诊费上浮15%",
          "首页推荐位展示",
          "专属运营对接人",
        ],
      },
      {
        subtitle: "降级规则",
        items: [
          "月好评率低于25%自动降级",
          "出现严重违规立即取消优选资格",
          "连续2个月CPH低于10降级",
          "降级后需满1个月方可重新申请",
        ],
      },
    ],
  },
  {
    title: "💊 处方检验",
    content: [
      {
        subtitle: "处方权要求",
        items: [
          "需持有有效执业医师资格证",
          "需通过平台处方权考核",
          "处方权限每6个月审核一次",
          "跨科开方需获得对应科室处方权认证",
        ],
      },
      {
        subtitle: "开药规范",
        items: [
          "处方药需在线问诊后开具",
          "单张处方不得超过5种药品",
          "抗生素处方需标注用药天数",
          "精神类药品需双人审核方可开具",
        ],
      },
      {
        subtitle: "处方审核",
        items: [
          "所有处方需经药师审核后方可发药",
          "审核不通过的处方需医生修改后重新提交",
          "处方留存期为就诊结束后仍可查看",
          "禁售药品清单严格执行，违者严肃处理",
        ],
      },
    ],
  },
];

// 规则数据
export interface RuleSubsection {
  subtitle: string;
  items: string[];
}

export interface RuleSection {
  title: string;
  content: RuleSubsection[];
}

export const RULES_DATA: RuleSection[] = [
  {
    title: "📋 旷工与值班",
    content: [
      {
        subtitle: "旷工定义与处罚",
        items: [
          "未按时上线且未提前请假视为旷工",
          "单次旷工扣罚当日诊费收入的50%",
          "月累计旷工3次及以上，暂停接诊7天",
          "连续旷工5天视为自动退出平台",
          "旷工期间账号处于「离线」状态，不计入在线时长",
        ],
      },
      {
        subtitle: "值班要求",
        items: [
          "每周最低在线时长：白班≥40小时，夜班≥20小时",
          "需提前24小时在系统提交排班申请",
          "换班需双方同意并提前12小时报备",
          "临时无法值班需提前6小时请假，否则按旷工处理",
        ],
      },
      {
        subtitle: "在线状态管理",
        items: [
          "上线后5分钟内须接受首单，否则系统自动切换为「忙碌」状态",
          "忙碌状态持续超过30分钟需说明原因",
          "长时间不响应将触发系统预警，连续3次预警按旷工处理",
        ],
      },
    ],
  },
  {
    title: "💰 薪酬与结算",
    content: [
      {
        subtitle: "诊费结算方式",
        items: [
          "诊费按自然月结算，次月10日前到账",
          "结算金额 = 实际接诊量 × 单价 - 扣罚金额",
          "夜间接诊（22:00-06:00）诊费加成30%",
          "节假日接诊诊费加成50%",
        ],
      },
      {
        subtitle: "补贴与奖励",
        items: [
          "月接诊量超过500单，额外奖励500元",
          "五星好评率≥95%，月度奖励300元",
          "新医生首月补贴：前100单每单额外5元",
          "定向问诊每单额外加收2-5元",
        ],
      },
      {
        subtitle: "扣罚规则",
        items: [
          "质检违规扣罚：根据严重程度扣罚50-500元/次",
          "超时未回复：每单扣罚20元",
          "患者投诉成立：扣罚当单诊费+50元",
          "退费由医生承担的，从当月结算中扣除",
        ],
      },
    ],
  },
  {
    title: "⭐ 分层与评级",
    content: [
      {
        subtitle: "分层标准",
        items: [
          "S级：五星好评率≥32% 且 CPH≥12 且 复诊率≤1%",
          "A级：五星好评率≥25% 且 CPH≥10 且 复诊率≤0.3%",
          "B级：五星好评率≥8% 且 CPH≥8 且 复诊率>0%",
          "C级：五星好评率<8%（底线触发，直接降为C级）",
          "综合评分 = 五星好评率得分×50% + CPH得分×25% + 复诊率得分×25%",
        ],
      },
      {
        subtitle: "评级影响",
        items: [
          "S级医生：优先派单、首页推荐、诊费上浮10%",
          "A级医生：正常派单、推荐展示",
          "B级医生：正常派单",
          "C级医生：限流派单、诊费下调20%、取消推荐",
        ],
      },
      {
        subtitle: "升降级周期",
        items: [
          "每月1日根据上月数据更新分层",
          "升级需连续2个考核周期达标",
          "降级即时生效，升级次月生效",
          "新医生默认B级，3个月后参与正式评级",
        ],
      },
    ],
  },
  {
    title: "💊 处方与用药",
    content: [
      {
        subtitle: "处方权要求",
        items: [
          "需持有有效执业医师资格证",
          "需通过平台处方权考核",
          "处方权限每6个月审核一次",
          "跨科开方需获得对应科室处方权认证",
        ],
      },
      {
        subtitle: "开药规范",
        items: [
          "处方药需在线问诊后开具",
          "单张处方不得超过5种药品",
          "抗生素处方需标注用药天数",
          "精神类药品需双人审核方可开具",
          "禁止开具与问诊科室无关的药品",
        ],
      },
      {
        subtitle: "禁售药品清单",
        items: [
          "麻醉类药品禁止在线开具",
          "含可待因复方制剂禁止在线销售",
          "终止妊娠药品禁止在线销售",
          "毒性药品禁止在线开具",
        ],
      },
    ],
  },
  {
    title: "📝 好评与申诉",
    content: [
      {
        subtitle: "评价规则",
        items: [
          "患者可在就诊结束后7天内评价",
          "评价包括：星级、文字评价、标签",
          "医生可在3天内对差评进行回复",
          "恶意评价经核实后可申请屏蔽",
        ],
      },
      {
        subtitle: "可申诉场景",
        items: [
          "辱骂、骚扰、威胁类差评",
          "患者误入科室导致差评",
          "同时服务2名以上患者被拒导致差评",
          "刷单/恶意刷差评",
          "非真实就诊产生的差评",
          "平台判定医生无责的投诉",
        ],
      },
      {
        subtitle: "申诉流程",
        items: [
          "收到差评后48小时内提交申诉",
          "提供相关证据截图和说明",
          "平台3个工作日内审核",
          "申诉成功后差评不纳入评分计算",
        ],
      },
    ],
  },
  {
    title: "🔄 退费规则",
    content: [
      {
        subtitle: "退费条件",
        items: [
          "医生超时未回复（>15分钟），患者可全额退费",
          "医生回复质量差，经审核可部分退费",
          "重复收费、错误收费可全额退费",
          "患者自行取消（医生未回复前）可全额退费",
        ],
      },
      {
        subtitle: "退费责任划分",
        items: [
          "医生未及时响应：退费由医生承担",
          "系统故障：平台承担退费",
          "患者主观原因（已获得有效回复）：不支持退费",
          "争议退费由平台仲裁决定",
        ],
      },
      {
        subtitle: "退费流程",
        items: [
          "患者发起退费申请",
          "系统自动初审（超时未回复类自动通过）",
          "医生可在24小时内提出异议",
          "异议期内双方协商，协商不成由平台仲裁",
          "退费金额3-5个工作日原路返回",
        ],
      },
    ],
  },
  {
    title: "👤 注册与登录",
    content: [
      {
        subtitle: "入驻流程",
        items: [
          "提交执业医师资格证、身份证、学历证明",
          "通过平台资质审核（3-5个工作日）",
          "完成线上培训课程并通过考核",
          "签署平台服务协议",
          "完成人脸识别验证后即可开始接诊",
        ],
      },
      {
        subtitle: "登录问题",
        items: [
          "更换手机需重新进行人脸识别验证",
          "人脸识别失败可联系客服人工审核",
          "账号异常锁定后需联系运营解锁",
          "同一账号禁止多人使用",
        ],
      },
      {
        subtitle: "人脸识别",
        items: [
          "首次登录需完成人脸识别",
          "每30天需重新验证一次",
          "识别失败3次后锁定，需联系客服",
          "验证时需保证光线充足、面部无遮挡",
        ],
      },
    ],
  },
  {
    title: "🚨 高频问答",
    content: [
      {
        subtitle: "接诊流程",
        items: [
          "上线后系统自动派单，5分钟内需响应",
          "问诊结束后需在10分钟内完成病历记录",
          "需要开处方的患者，在问诊结束后立即开具",
          "遇到超出能力范围的病例，建议转诊",
        ],
      },
      {
        subtitle: "在线时长",
        items: [
          "白班：08:00-20:00，最低在线8小时",
          "夜班：20:00-08:00，最低在线6小时",
          "可以自由选择白班或夜班",
          "每周至少休息1天",
        ],
      },
      {
        subtitle: "转诊规则",
        items: [
          "遇到非本科室疾病应建议转诊",
          "转诊需在系统内操作，不可私下转介",
          "转诊后原问诊不计入接诊量",
          "恶意转诊（能处理却转出）将扣罚",
        ],
      },
    ],
  },
];

// 质检规则
export interface QCItem {
  name: string;
  desc: string;
}

export interface QCLevel {
  level: string;
  color: string;
  bgColor: string;
  items: QCItem[];
}

export const QC_DATA: QCLevel[] = [
  {
    level: "红色 · 严重违规",
    color: "#dc2626",
    bgColor: "#fef2f2",
    items: [
      { name: "辱骂/威胁患者", desc: "使用侮辱性语言、威胁或恐吓患者，一经查实立即终止合作" },
      { name: "私下收费", desc: "绕过平台收取费用或引导患者线下交易" },
      { name: "虚假处方", desc: "未实际问诊即开具处方，或开具与病情不符的药品" },
      { name: "泄露隐私", desc: "泄露患者个人信息、病情资料等隐私数据" },
      { name: "挂机占线", desc: "上线后长期不响应，占用排班名额" },
      { name: "代诊/冒名", desc: "由非本人代替接诊或冒用他人身份接诊" },
    ],
  },
  {
    level: "橙色 · 较重违规",
    color: "#ea580c",
    bgColor: "#fff7ed",
    items: [
      { name: "超时未回复", desc: "接单后超过15分钟未回复患者，每单扣罚20元" },
      { name: "回复敷衍", desc: "回复内容与病情无关、过于简短无实际帮助" },
      { name: "开药不当", desc: "开具与问诊科室或病情无关的药品" },
      { name: "引导线下就诊", desc: "引导患者去特定医院或药店，涉嫌利益输送" },
      { name: "拒诊", desc: "无正当理由拒绝接诊已派单的患者" },
    ],
  },
  {
    level: "黄色 · 一般违规",
    color: "#ca8a04",
    bgColor: "#fefce8",
    items: [
      { name: "病历不完整", desc: "问诊结束后未填写或未完整填写病历记录" },
      { name: "回复不及时", desc: "回复间隔超过5分钟，影响患者体验" },
      { name: "态度欠佳", desc: "回复语气生硬、不耐烦，但未达到辱骂程度" },
      { name: "过度开药", desc: "开具非必要的药品或超量开药" },
      { name: "转诊不当", desc: "能够处理却建议转诊，增加患者负担" },
    ],
  },
  {
    level: "蓝色 · 轻微违规",
    color: "#2D9A7E",
    bgColor: "#eff6ff",
    items: [
      { name: "用语不规范", desc: "使用非专业术语或口语化表达，但未影响诊疗" },
      { name: "未主动随访", desc: "高危患者未在48小时内主动随访" },
      { name: "排版问题", desc: "回复内容排版混乱，影响阅读体验" },
      { name: "小广告", desc: "在签名或回复中夹带个人推广信息" },
    ],
  },
];

// FAQ 数据
export interface FAQItem {
  q: string;
  a: string;
}

export const FAQ_DATA: FAQItem[] = [
  { q: "旷工了有什么处罚？", a: "单次旷工扣罚当日诊费收入的50%，月累计3次暂停接诊7天。建议提前请假避免处罚。" },
  { q: "怎么提升分层等级？", a: "重点提升五星好评率和CPH。保持好评率≥25%、CPH≥10即可达到A级。好评率≥32%、CPH≥12可达S级。" },
  { q: "收到差评怎么办？", a: "48小时内可以提交申诉。如果差评涉及辱骂、骚扰、误入科室等情况，申诉成功率较高。" },
  { q: "诊费什么时候到账？", a: "诊费按自然月结算，次月10日前到账。夜班有30%加成，节假日50%加成。" },
  { q: "处方权怎么获得？", a: "需持有执业医师资格证，通过平台处方权考核，每6个月审核一次。" },
  { q: "人脸识别失败怎么办？", a: "确保光线充足、面部无遮挡。连续失败3次会锁定账号，需联系客服人工审核。" },
  { q: "退费由谁承担？", a: "医生未及时响应导致退费由医生承担；系统故障由平台承担；患者主观原因不支持退费。" },
  { q: "换手机登录不了？", a: "更换设备需重新进行人脸识别验证。如验证失败，联系客服进行人工审核。" },
  { q: "被投诉了怎么处理？", a: "平台会通知您投诉内容，您可以在24小时内提交说明和证据。如有异议可申诉。" },
  { q: "怎么成为名医？", a: "保持S/A级分层，提升接诊量和好评率，有机会获得「百强医生」标签和定向问诊资格。" },
];

// 关键词映射
export const KEYWORD_MAP: Record<string, string[]> = {
  "旷工": ["旷工", "缺勤", "不在线", "离线", "暂停接诊", "没接单", "没上班", "忘记上班", "班次", "值班", "排班", "矿工"],
  "处罚": ["处罚", "惩罚", "扣款", "停号", "封号", "停白班", "被停了", "账号停了", "停诊", "被封", "关停"],
  "分层": ["分层", "评级", "等级", "S级", "A级", "B级", "C级", "评分", "升级", "降级", "怎么升", "提升等级", "分级"],
  "好评": ["好评", "五星", "评价", "差评", "申诉", "评分", "星级", "评论", "被差评", "好评率"],
  "薪酬": ["薪酬", "收入", "工资", "诊费", "结算", "补贴", "钱", "多少钱", "收费", "费用", "报酬", "提成"],
  "处方": ["处方", "开方", "开药", "用药", "药品", "处方权", "能开药吗", "禁售", "不能开"],
  "质检": ["质检", "违规", "红线", "黄色", "橙色", "蓝色", "被警告", "扣分", "合规", "风险"],
  "接诊": ["接诊", "接单", "问诊", "流程", "怎么接", "接诊流程", "回复", "时效", "多久回复"],
  "退费": ["退费", "退款", "退单", "要退钱", "患者退", "退了", "不合理退"],
  "人脸": ["人脸", "人脸识别", "验证", "识别失败", "换手机", "登录不了", "验证失败"],
  "申诉": ["申诉", "投诉", "差评申诉", "怎么申诉", "能申诉吗", "申诉条件"],
  "注册": ["注册", "登录", "怎么登录", "如何注册", "新医生", "入驻", "开始接单", "账号"],
  "违规": ["违规", "红线行为", "被关停", "终止合作", "黑名单", "严重违规"],
  "转诊": ["转诊", "转出", "转介绍", "转科", "上转"],
  "名医": ["名医", "百强", "定向", "定向问诊", "名医标签", "成为名医"],
};

// 搜索索引
export interface SearchChunk {
  source: "rules" | "qc";
  category: string;
  subtitle: string;
  items: string[];
  searchText: string;
}

let searchIndex: SearchChunk[] | null = null;

function buildSearchIndex(): SearchChunk[] {
  if (searchIndex) return searchIndex;
  const index: SearchChunk[] = [];

  for (const section of RULES_DATA) {
    for (const sub of section.content) {
      index.push({
        source: "rules",
        category: section.title,
        subtitle: sub.subtitle,
        items: sub.items,
        searchText: (section.title + " " + sub.subtitle + " " + sub.items.join(" ")).toLowerCase(),
      });
    }
  }

  for (const qc of QC_DATA) {
    for (const item of qc.items) {
      index.push({
        source: "qc",
        category: qc.level,
        subtitle: item.name,
        items: [item.desc],
        searchText: (qc.level + " " + item.name + " " + item.desc).toLowerCase(),
      });
    }
  }

  searchIndex = index;
  return index;
}

function detectCategory(q: string): string | null {
  const ql = q.toLowerCase();
  let best: string | null = null;
  let bestCount = 0;

  for (const [cat, keywords] of Object.entries(KEYWORD_MAP)) {
    let count = 0;
    for (const kw of keywords) {
      if (ql.includes(kw.toLowerCase())) count++;
    }
    if (count > bestCount) {
      bestCount = count;
      best = cat;
    }
  }
  return best;
}

function scoreChunk(ch: SearchChunk, q: string, cat: string | null): number {
  const ql = q.toLowerCase();
  const words = ql.split(/[\s,，。？！?！、：:；;()（）\-\.]+/).filter(w => w.length > 0);
  const termSet: Record<string, boolean> = {};

  for (const w of words) termSet[w] = true;

  if (cat && KEYWORD_MAP[cat]) {
    for (const kw of KEYWORD_MAP[cat]) {
      termSet[kw.toLowerCase()] = true;
    }
  }

  let score = 0;
  for (const t of Object.keys(termSet)) {
    if (t.length < 1) continue;
    if (ch.searchText.includes(t)) {
      score += ch.category.toLowerCase().includes(t) ? 3 : ch.subtitle.toLowerCase().includes(t) ? 2 : 1;
    }
  }

  if (cat && KEYWORD_MAP[cat]) {
    const catTerms = KEYWORD_MAP[cat];
    const txt = (ch.category + " " + ch.subtitle + " " + ch.searchText).toLowerCase();
    for (const ct of catTerms) {
      if (txt.includes(ct.toLowerCase())) {
        score += 5;
        break;
      }
    }
  }

  return score;
}

export function searchRules(q: string, topN = 5): SearchChunk[] {
  const index = buildSearchIndex();
  const cat = detectCategory(q);

  const scored = index
    .map(ch => ({ chunk: ch, score: scoreChunk(ch, q, cat) }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score);

  const seen: Record<string, number> = {};
  const result: SearchChunk[] = [];

  for (const item of scored) {
    seen[item.chunk.category] = (seen[item.chunk.category] || 0) + 1;
    if (seen[item.chunk.category] <= 2) result.push(item.chunk);
    if (result.length >= topN) break;
  }

  return result;
}

export function matchFAQ(q: string): FAQItem | null {
  const nq = q.toLowerCase().replace(/[\s\u3000·，！？、。：；《》「」『』【】''""…—（）(),!?:;()\-\.]/g, "");

  let bestMatch: FAQItem | null = null;
  let bestScore = 0;

  for (const faq of FAQ_DATA) {
    const fn = faq.q.toLowerCase().replace(/[\s\u3000·，！？、。：；《》「」『』【】''""…—（）(),!?:;()\-\.]/g, "");

    const sA: string[] = [];
    for (let j = 0; j < nq.length - 1; j++) sA.push(nq[j] + nq[j + 1]);

    const sB: string[] = [];
    for (let j = 0; j < fn.length - 1; j++) sB.push(fn[j] + fn[j + 1]);

    const maxLen = Math.max(sA.length, sB.length);
    if (maxLen === 0) continue;

    let overlap = 0;
    const sBSet: Record<string, boolean> = {};
    for (const s of sB) sBSet[s] = true;
    for (const s of sA) {
      if (sBSet[s]) overlap++;
    }

    const score = overlap / maxLen;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  }

  return bestScore >= 0.5 ? bestMatch : null;
}

export function generateReply(q: string, results: SearchChunk[]): string {
  if (results.length === 0) {
    return "关于这个问题，我这里的信息不太完整，建议你直接联系科室运营同事，他们会给你最准确的答复。";
  }

  const ql = q.toLowerCase();
  let intro = "我帮你找到了相关规则，一起来看看。";

  if (/旷工|缺勤|值班|排班|不在线|班次/.test(ql)) {
    intro = "这种情况确实让人担心，别着急，我来帮你理清楚。";
  } else if (/退费|退款|退单/.test(ql)) {
    intro = "遇到退费问题确实烦恼，我帮你看看平台是怎么规定的。";
  } else if (/分层|评级|等级|升级/.test(ql)) {
    intro = "想提升分层是个好目标，来看看具体标准。";
  } else if (/薪酬|收入|结算|诊费|补贴/.test(ql)) {
    intro = "关于收入结算，我来帮你整理一下。";
  } else if (/处方|开药|药品/.test(ql)) {
    intro = "开药这块有不少注意事项，我帮你梳理一下。";
  } else if (/质检|违规|红线|被警告|关停/.test(ql)) {
    intro = "平台对这类情况有明确规定，提前了解能避免很多麻烦。";
  } else if (/申诉|差评|投诉/.test(ql)) {
    intro = "申诉是有机会的，关键是要符合条件，我帮你看看。";
  } else if (/注册|登录|入驻|新医生/.test(ql)) {
    intro = "我来帮你梳理一下入驻相关的流程。";
  } else if (/人脸|识别|验证/.test(ql)) {
    intro = "人脸识别遇到问题确实让人着急，看看下面有没有解决办法。";
  }

  const lines: string[] = [];
  for (let i = 0; i < Math.min(3, results.length); i++) {
    const r = results[i];
    lines.push(`【${r.category} · ${r.subtitle}】`);
    lines.push(r.items.slice(0, 3).join("；"));
  }

  const endings = [
    "如果还有疑问，直接联系科室运营同学，他们会帮你的。",
    "遇到拿不准的情况，及时和科室主任沟通，总没错。",
    "有其他问题随时可以继续问我。",
    "更多详情也可以点左侧「平台规则」或「质检规则」翻翻看。",
  ];
  const ending = endings[Math.floor(Math.random() * endings.length)];

  return `${intro}\n\n${lines.join("\n\n")}\n\n${ending}`;
}

export function getWelcomeMessage(): string {
  return `你好！我是京东医生助手 👋

我可以帮您查询：
• 旷工处罚与值班规则
• 分层评级标准
• 质检违规规则
• 薪酬结算方式
• 处方权与开药要求
• 好评申诉流程

请直接输入问题，如：「旷工了有什么处罚？」`;
}

// 数据查询模拟
export interface DoctorMetrics {
  starRating: number;
  cph: number;
  revisitRate: number;
  totalOrders: number;
  avgResponseTime: number;
  onlineHours: number;
}

export interface TierResult {
  grade: string;
  gradeColor: string;
  bgColor: string;
  borderColor: string;
  summary: string;
  starScore: number;
  cphScore: number;
  revisitScore: number;
  totalScore: number;
}

export function calculateTier(metrics: DoctorMetrics): TierResult {
  const { starRating, cph, revisitRate } = metrics;

  let starScore = 60;
  if (starRating >= 0.32) starScore = 100;
  else if (starRating >= 0.25) starScore = 80;
  else if (starRating >= 0.08) starScore = 60;
  else starScore = 0;

  let cphScore = 60;
  if (cph >= 12) cphScore = 100;
  else if (cph >= 10) cphScore = 80;
  else if (cph >= 8) cphScore = 60;
  else cphScore = 0;

  let revisitScore = 60;
  if (revisitRate >= 0.01) revisitScore = 100;
  else if (revisitRate >= 0.003) revisitScore = 80;
  else if (revisitRate > 0) revisitScore = 60;
  else revisitScore = 40;

  const totalScore = starScore * 0.5 + cphScore * 0.25 + revisitScore * 0.25;
  const isBottom = starRating < 0.08;

  if (isBottom) {
    return {
      grade: "C",
      gradeColor: "#999",
      bgColor: "#f5f5f5",
      borderColor: "#99999940",
      summary: "五星好评率低于8%，触发底线，预计降为C级",
      starScore,
      cphScore,
      revisitScore,
      totalScore,
    };
  }

  if (totalScore >= 85) {
    return {
      grade: "S",
      gradeColor: "#b45309",
      bgColor: "#fffbeb",
      borderColor: "#b4530940",
      summary: `综合得分 ${totalScore.toFixed(1)} 分，优秀！`,
      starScore,
      cphScore,
      revisitScore,
      totalScore,
    };
  }

  if (totalScore >= 70) {
    return {
      grade: "A",
      gradeColor: "#268A6F",
      bgColor: "#eff6ff",
      borderColor: "#268A6F40",
      summary: `综合得分 ${totalScore.toFixed(1)} 分，表现良好`,
      starScore,
      cphScore,
      revisitScore,
      totalScore,
    };
  }

  return {
    grade: "B",
    gradeColor: "#166534",
    bgColor: "#f0fdf4",
    borderColor: "#16653440",
    summary: `综合得分 ${totalScore.toFixed(1)} 分`,
    starScore,
    cphScore,
    revisitScore,
    totalScore,
  };
}

export function simulateMetrics(): DoctorMetrics {
  return {
    starRating: Math.random() * 0.4 + 0.05,
    cph: Math.random() * 15 + 3,
    revisitRate: Math.random() * 0.02,
    totalOrders: Math.floor(Math.random() * 600 + 100),
    avgResponseTime: Math.floor(Math.random() * 8 + 1),
    onlineHours: Math.floor(Math.random() * 40 + 20),
  };
}
