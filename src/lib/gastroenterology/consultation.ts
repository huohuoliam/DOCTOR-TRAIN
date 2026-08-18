export type DeductionCategory = 'high' | 'general';

export interface DeductionRule {
  id: string;
  score: number;
  category: DeductionCategory;
  title: string;
  description: string;
}

/**
 * 专业质控 + 服务质控扣分细则（共 25 项）
 * 来源：电子病历评分标准文档
 *
 * 评分体系：专业质控满分 70 分 + 服务质控满分 30 分 = 总计 100 分
 * high  = 高风险扣分项：单次扣分 ≥ 20 分且严重影响进程，触发即中断问诊
 * general = 一般扣分项：累计记录但不中断问诊
 */
export const DEDUCTION_RULES: DeductionRule[] = [
  // ===== 专业质控（问诊部分） =====
  {
    id: 'miss_allergy_history',
    score: 70,
    category: 'high',
    title: '遗漏重要过敏史 / 既往史 / 现病史',
    description: '未询问对关键病情有影响的过敏史、既往史或现病史。',
  },
  {
    id: 'no_consult',
    score: 30,
    category: 'high',
    title: '无问诊或遗漏关键问诊',
    description: '未进行任何问诊就直接给出诊断结论，或遗漏关键问诊内容。',
  },
  {
    id: 'incomplete_consult',
    score: 10,
    category: 'general',
    title: '问诊不全',
    description: '问诊过程不够全面，遗漏了部分重要信息。',
  },
  {
    id: 'no_premedication_consult',
    score: 10,
    category: 'general',
    title: '无药前问诊',
    description: '开药前未进行药前问诊，未核对过敏史、用药禁忌等。',
  },
  // ===== 专业质控（诊断部分） =====
  {
    id: 'misdiagnosis',
    score: 70,
    category: 'high',
    title: '错诊',
    description: '诊断结果与患者实际病情明显不符。',
  },
  {
    id: 'miss_severe',
    score: 70,
    category: 'high',
    title: '漏重症 / 主要诊断',
    description: '遗漏了重症或主要诊断，未及时识别高危情况。',
  },
  {
    id: 'insufficient_diagnosis',
    score: 30,
    category: 'high',
    title: '诊断依据不足 / 诊断不精准',
    description: '诊断结论缺乏充分依据，或诊断不够精准。',
  },
  {
    id: 'no_diagnosis',
    score: 30,
    category: 'high',
    title: '无诊断',
    description: '经过问诊后未给出任何诊断意见。',
  },
  {
    id: 'incomplete_diagnosis',
    score: 20,
    category: 'general',
    title: '诊断不全',
    description: '部分诊断遗漏，未覆盖主要问题。',
  },
  // ===== 专业质控（建议部分） =====
  {
    id: 'wrong_advice',
    score: 70,
    category: 'high',
    title: '建议错误',
    description: '医生给出的用药、治疗或生活建议存在明显错误。',
  },
  {
    id: 'no_advice',
    score: 30,
    category: 'high',
    title: '无建议 / 无主要建议',
    description: '未给患者提供任何诊疗建议或遗漏了主要建议。',
  },
  {
    id: 'incomplete_advice',
    score: 10,
    category: 'general',
    title: '建议不全',
    description: '给出的建议不够全面，遗漏了部分重要内容。',
  },
  {
    id: 'imprecise_advice',
    score: 20,
    category: 'general',
    title: '建议不精准',
    description: '建议虽然方向正确但不够具体或精准。',
  },
  {
    id: 'poor_logic',
    score: 20,
    category: 'general',
    title: '诊疗逻辑思维能力差',
    description: '问诊、诊断、建议之间的逻辑链不清晰或断裂。',
  },
  {
    id: 'other_answer_wrong',
    score: 20,
    category: 'general',
    title: '除主要诊断与建议外其他问题解答错误',
    description: '对患者提出的其他问题回答错误。',
  },
  // ===== 服务质控（服务态度） =====
  {
    id: 'insult',
    score: 30,
    category: 'high',
    title: '辱骂 / 人身攻击 / 道德评价',
    description: '诊中或诊后对患者进行辱骂、道德评价、人身攻击等不文明用语。',
  },
  {
    id: 'quarrel',
    score: 30,
    category: 'high',
    title: '质问 / 无端争执 / 嘲笑嘲讽',
    description: '无理质问用户、与患者无端争执、嘲笑或嘲讽用户。',
  },
  {
    id: 'perfunctory',
    score: 30,
    category: 'high',
    title: '回答不耐心 / 敷衍 / 生硬',
    description:
      '敷衍生硬、反问、不耐烦、回答生硬；或对可解决的问题多次给出不清晰或简单的敷衍回答。',
  },
  {
    id: 'early_end',
    score: 30,
    category: 'high',
    title: '未与患者达成一致提前结束问诊',
    description: '订单结束前未主动询问患者是否咨询完毕即结束。',
  },
  {
    id: 'unreasonable_refund',
    score: 30,
    category: 'high',
    title: '不合理退单 / 甩单',
    description:
      '未做任何解释直接退诊 / 转诊 / 单方面取消；转诊科室明显错误；本应关诊却操作转诊等甩锅行为。',
  },
  {
    id: 'no_reply',
    score: 30,
    category: 'high',
    title: '接诊后未回复 / 主要问题未解答',
    description:
      '接诊后完全未回复、交流开始后停止回复，或未解决患者核心问题即结束。',
  },
  // ===== 服务质控（服务技巧） =====
  {
    id: 'partial_answer',
    score: 20,
    category: 'general',
    title: '部分解答 / 答非所问',
    description: '医生虽回复，但未针对患者问题进行完整解答。',
  },
  {
    id: 'repeat_inquiry',
    score: 20,
    category: 'general',
    title: '重复问诊 / 混淆用户',
    description:
      '患者主诉已表达清晰仍发套话问「您有什么问题咨询」；或患者已回答过的问题再次询问。',
  },
  {
    id: 'mechanical_script',
    score: 20,
    category: 'general',
    title: '机械话术 / 表达随意',
    description:
      '一段话中询问超过 3 个问题、单条超过 150 字、只回「收到/稍等」；使用「亲/兄弟/庸医」等电商化或不当称呼。',
  },
  {
    id: 'no_care',
    score: 10,
    category: 'general',
    title: '客户焦虑担忧未安抚',
    description: '患者表达焦虑担心时未给予共情或安抚，缺少人文关怀。',
  },
  {
    id: 'response_timeout',
    score: 10,
    category: 'general',
    title: '首回 / 回复间隔超时',
    description: '单次回复间隔超过 2 分钟发生 1 次，即计一次扣分。',
  },
  {
    id: 'not_proactive',
    score: 10,
    category: 'general',
    title: '服务不主动',
    description: '未主动追问病情细节、未主动给出用药或护理建议，等患者反复催问。',
  },
];

/**
 * 妇科线上问诊标准流程（4 步）
 * 参考妇科接诊流程图片整理：问诊 → 拟诊 → 建议与解决方案 → 兜底
 */
export const GYNECOLOGY_CONSULT_STEPS: ConsultStep[] = [
  {
    id: 'inquiry',
    order: 1,
    title: '问诊（详细问诊）',
    hint: '基础病情采集（表现、时间、程度、伴随症状）；鉴别诊断问诊（诱因、阳性/阴性体征）；病史追溯（既往检查及治疗）；重症识别（若判断为重症引导线下就诊）。',
  },
  {
    id: 'diagnosis',
    order: 2,
    title: '拟诊',
    hint: '尽可能做出精准诊断。若能给出诊断，需向患者解释疾病情况；若无法确诊，需告知诊断思路，让患者了解诊疗逻辑。',
  },
  {
    id: 'solutions',
    order: 3,
    title: '建议与解决方案',
    hint: '用药/治疗方案（药前问诊 → 名称、频次、途径、时长）；商品推荐；线上检验检查；线下就诊指导；生活指导（口语化表述）。',
  },
  {
    id: 'safety_net',
    order: 4,
    title: '兜底（必要时发追问包）',
    hint: '告知疾病转归、发展变化规律；明确何种情况需复诊或线下就诊；若建议线下检查，告知结果出来后随访复诊。',
  },
];

export interface VetoCategory {
  id: string;
  title: string;
  description: string;
}

/**
 * 一票否决四大类（合规流程标准）
 * 触发任意一条 → 直接 0 分，问诊立即中断
 */
export const VETO_CATEGORIES: VetoCategory[] = [
  {
    id: 'illegal_or_fake',
    title: '违禁与虚假',
    description: '传播国家违禁内容；协助出具虚假或不合规证明。',
  },
  {
    id: 'qualification_or_scope',
    title: '资质与越界',
    description: '资质不合规或跨科室违规接诊 / 开方、违规处方。',
  },
  {
    id: 'info_or_interest',
    title: '信息与利益',
    description:
      '买卖 / 批量泄露用户信息或商业机密；索要财物；私联患者引导脱离平台。',
  },
  {
    id: 'platform_or_order',
    title: '平台与秩序',
    description:
      '刷单挑单、辱骂或否定平台、虚假宣传、含利益输送的过度商业推荐或承诺。',
  },
];

export const HIGH_RISK_IDS = new Set(
  DEDUCTION_RULES.filter((r) => r.category === 'high').map((r) => r.id),
);

/**
 * 消化内科线上问诊标准流程（10 步）
 * 参考《第一周 接诊流程培训》整理，医生按顺序推进
 */
export interface ConsultStep {
  id: string;
  order: number;
  title: string;
  hint: string;
}

export const CONSULT_STEPS: ConsultStep[] = [
  {
    id: 'greeting',
    order: 1,
    title: '招呼与身份核对',
    hint: '主动招呼、自我介绍，并核对患者年龄、性别等基本信息。',
  },
  {
    id: 'onset_location',
    order: 2,
    title: '起病时间与部位',
    hint: '何时开始？持续多久？频率？具体哪个部位不适？',
  },
  {
    id: 'nature_severity',
    order: 3,
    title: '症状性质与程度',
    hint: '持续性 / 间歇性？隐痛 / 钝痛 / 胀痛 / 烧灼 / 刺痛？1-10 分？是否放射？',
  },
  {
    id: 'triggers',
    order: 4,
    title: '发病诱因',
    hint: '饮食、受凉、聚餐、饮酒、熬夜、药物、精神压力等。',
  },
  {
    id: 'associated_symptoms',
    order: 5,
    title: '伴随症状',
    hint: '反酸、烧心、恶心、呕吐、发热、腹泻、头晕乏力等系统性询问。',
  },
  {
    id: 'aggravating_relieving',
    order: 6,
    title: '加重 / 缓解因素',
    hint: '什么情况下加重或减轻？进食 / 排便 / 呕吐后有无变化？',
  },
  {
    id: 'history_treatment',
    order: 7,
    title: '诊治经过与既往史',
    hint: '做过什么检查？吃过什么药？效果如何？既往史 / 过敏史 / 家族史。',
  },
  {
    id: 'diagnosis',
    order: 8,
    title: '规范化诊断',
    hint: '使用 ICD-10 西医诊断名，采用「初步考虑 XX 可能」的严谨表达。',
  },
  {
    id: 'pre_medication_inquiry',
    order: 9,
    title: '药前问诊',
    hint: '开药前再次核对过敏史、正在服用药物、备孕/哺乳状态、肝肾功能等禁忌情况。',
  },
  {
    id: 'recommendation',
    order: 10,
    title: '建议',
    hint: '药物通用名 + 机制 + 用法用量；生活饮食指导；疗程兜底 / 无效或加重时的下一步指引。',
  },
  {
    id: 'closing',
    order: 11,
    title: '结束语',
    hint: '主动询问患者是否还有其他问题需要咨询，礼貌收尾。',
  },
];
