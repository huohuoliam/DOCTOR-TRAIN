// 病历数据结构与评分相关类型定义

export interface PhysicalFinding {
  /** 检查项名称，例如 "咽部检查" */
  name: string;
  /** 检查结果描述 */
  result: string;
}

export interface DialogueRule {
  /** 关键词数组，命中任一即触发本条回复 */
  keywords: string[];
  /** 家长应答内容 */
  reply: string;
  /** 涉及的问诊维度（多选） */
  dimensions: InquiryDimension[];
}

/** 问诊流程阶段（5 个横向覆盖阶段） */
export type InquiryDimension =
  | 'inquiry'    // 问诊：医生对家长进行病史询问
  | 'diagnosis'  // 诊断：填写诊断结论
  | 'medication' // 用药：开具处方
  | 'lifestyle'  // 生活建议：给出饮食/护理/复诊等建议
  | 'closing';   // 结束：告别/收尾用语

export interface CaseRecord {
  id: string;
  /** 主考核题 | 扩展题库 */
  tier: 'core' | 'extended';
  /** 考核意图（在选择页作为副标题展示） */
  focus?: string;
  /** 患儿姓名（化名） */
  name: string;
  gender: '男' | '女';
  /** 例如 "3 岁 2 个月" */
  age: string;
  /** 主诉简述，用于左侧基本信息 */
  chiefComplaint: string;
  /** 现病史（标准答案对照用） */
  presentIllness: string;
  /** 既往史 */
  pastHistory: string;
  /** 体格检查关键发现 */
  physicalFindings: PhysicalFinding[];
  /** 标准诊断 */
  standardDiagnosis: string;
  /** 标准处方（药品名列表） */
  standardPrescription: string[];
  /** 标准检验/影像单 */
  standardExams: string[];
  /** 必须覆盖的问诊维度 */
  requiredDimensions: InquiryDimension[];
  /** 对话规则库（用于评分层的关键词命中判定，也作为 LLM 调用失败时的兜底回复） */
  dialogue: DialogueRule[];
  /**
   * 隐藏线索：只有医生问到 triggers 中的关键词时家长才会透露。
   * 用于（1）向 LLM 说明什么时候能主动说出、什么时候必须藏着；
   *      （2）评分层判定「本次是否问出该线索」。
   */
  hiddenClues?: HiddenClue[];
  /** 诊断阶段自动识别关键词（近义词、简称等），系统从医生消息里命中这些即认为完成诊断 */
  diagnosisKeywords?: string[];
  /** 生活建议阶段自动识别关键词（各病例专属场景，如「暂停辅食」「布洛芬间隔 6h」等） */
  adviceKeywords?: string[];
}

/** 隐藏线索定义 */
export interface HiddenClue {
  /** 线索 id，稳定标识，用于评分回溯 */
  id: string;
  /** 用于医生复盘展示的短语（如「家长自行使用妈咪爱 3 天效果不佳」） */
  label: string;
  /** 触发家长透露该线索的关键词（任一命中即算问出） */
  triggers: string[];
  /** 线索本体内容（供 LLM 参考、也可作为兜底回复） */
  content: string;
}

export interface DimensionScore {
  dimension: InquiryDimension;
  label: string;
  hit: boolean;
}

export interface ItemDiff {
  /** 命中项 */
  hits: string[];
  /** 漏项（标准方案有但医生未开） */
  missed: string[];
  /** 多余项（医生开了但标准方案没有） */
  extra: string[];
}

export interface CompletenessItem {
  stage: InquiryDimension;
  label: string;
  done: boolean;
  suggestion: string;
}

export interface CompletenessCheck {
  items: CompletenessItem[];
  missedCount: number;
  /** 最终扣分（从总分中扣除），已封顶 10 */
  penalty: number;
}

export interface AssessmentResult {
  caseId: string;
  /** 问诊覆盖度 0-53 */
  inquiryScore: number;
  /** 检验单对比得分 0-27 */
  examScore: number;
  /** 诊断准确度 0-20 */
  diagnosisScore: number;
  /** 隐藏线索加分 */
  hiddenClueBonus: number;
  /** 基础分（未扣完整性罚分） */
  baseScore: number;
  /** 流程完整性扣分 */
  completenessPenalty: number;
  /** 总分 0-100，含加分与扣分，下限 0 */
  total: number;
  dimensionScores: DimensionScore[];
  prescriptionDiff: ItemDiff;
  examDiff: ItemDiff;
  diagnosisMatched: boolean;
  diagnosisMatchLevel: 'matched' | 'partial' | 'missed';
  doctorDiagnosis: string;
  completeness: CompletenessCheck;
  suggestions: string[];
}

/** 医生动作（处方 / 检验单）载荷 */
export type DoctorActionPayload =
  | {
      kind: 'prescription';
      diagnosis: string;
      drugName: string;
      usage: string;
    }
  | {
      kind: 'lab-order';
      diagnosis: string;
      items: string[];
    }
  | {
      kind: 'product-favorite';
      productId: string;
      productName: string;
      category: 'medicine' | 'supplement' | 'baby_care';
      spec: string;
      brief: string;
      action: 'add' | 'remove';
    };

/** 对话消息 */
export interface ChatMessage {
  role: 'doctor' | 'parent' | 'system';
  text: string;
  timestamp: number;
  /** 家长气泡是否正在等待 LLM 返回；true 时前端渲染"思考中…"占位 */
  pending?: boolean;
  /** 医生动作气泡（处方 / 检验单）附带的结构化载荷；有此字段时以动作气泡样式渲染 */
  action?: DoctorActionPayload;
  /** 起手引导提示；医生发出第一句后自动移除，不参与评分与 LLM 上下文 */
  hint?: boolean;
}

/** 处方条目 */
export interface PrescriptionEntry {
  id: string;
  diagnosis: string;
  drugName: string;
  usage: string;
  timestamp: number;
}

/** 检验单条目 */
export interface LabOrderEntry {
  id: string;
  diagnosis: string;
  items: string[];
  timestamp: number;
}

/** 应用整体阶段 */
export type AppStage = 'select' | 'chat' | 'result';

/** 弹窗类型：仅保留处方 / 检验单表单 */
export type ModalType = null | 'exams' | 'prescriptions';

/** 当前会话状态 */
export interface SessionState {
  /** 页面阶段 */
  stage: AppStage;
  /** 当前打开的弹窗，null 表示未打开 */
  activeModal: ModalType;
  currentCase: CaseRecord;
  messages: ChatMessage[];
  /** 已触发的问诊维度集合 */
  coveredDimensions: Set<InquiryDimension>;
  /** 最新触发的阶段（用于流程指引条高亮），undefined 表示尚未开始 */
  currentStage?: InquiryDimension;
  /** 已勾选检验项（labOrders 汇总缓存，评分实际读 labOrders） */
  selectedExams: Set<string>;
  /** 已开出处方名（prescriptions 汇总缓存，评分实际读 prescriptions） */
  selectedPrescriptions: Set<string>;
  /** 医生结构化提交的处方条目（真评分与对话流数据源） */
  prescriptions: PrescriptionEntry[];
  /** 医生结构化提交的检验单条目 */
  labOrders: LabOrderEntry[];
  /** 系统从医生消息中自动识别到的诊断文本（首次命中即记录，用于评分层与结果页复盘） */
  detectedDiagnosis: string;
  /** 本次会话中已被问出的隐藏线索 id 集合 */
  discoveredClues: Set<string>;
  /** 是否已交卷 */
  submitted: boolean;
  result?: AssessmentResult;
  /** 本次会话唯一 id（用于后端上报去重） */
  sessionId?: string;
  /** 会话起始时间戳（ms），用于计算 duration */
  sessionStartAt?: number;
  /** 医生在商品咨询面板中收藏的商品（仅收藏事件，搜索不落库） */
  favoriteProducts: Array<{
    id: string;
    name: string;
    category: 'medicine' | 'supplement' | 'baby_care';
    spec: string;
    brief: string;
  }>;
}

export const DIMENSION_LABELS: Record<InquiryDimension, string> = {
  inquiry: '问诊',
  diagnosis: '诊断',
  medication: '用药',
  lifestyle: '生活建议',
  closing: '结束',
};
