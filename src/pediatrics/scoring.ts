import type { CaseRecord, InquiryDimension, AssessmentResult, CompletenessCheck, DimensionScore } from './types';
import { DIMENSION_LABELS } from './types';

// ─── 分值常量 ───
const INQUIRY_FULL = 53;
const EXAM_FULL = 27;
const DIAGNOSIS_FULL = 20;
const HIDDEN_CLUE_BONUS_PER_HIT = 2;
const HIDDEN_CLUE_BONUS_CAP = 8;
const COMPLETENESS_PENALTY_PER_MISS = 3;
const COMPLETENESS_PENALTY_CAP = 10;

// ─── 数据结构 ───

export interface ItemDiff {
  hits: string[];
  missed: string[];
  extra: string[];
}

// ─── 问诊覆盖评分 ───
export function scoreInquiry(
  required: InquiryDimension[],
  covered: Set<InquiryDimension>,
): { score: number; details: DimensionScore[] } {
  const details: DimensionScore[] = required.map((dim) => ({
    dimension: dim,
    label: DIMENSION_LABELS[dim],
    hit: covered.has(dim),
  }));
  const hitCount = details.filter((d) => d.hit).length;
  const score = required.length > 0 ? Math.round((hitCount / required.length) * INQUIRY_FULL) : 0;
  return { score, details };
}

// ─── 诊断评分（放宽：只比疾病名，不要动词） ───
export function scoreDiagnosis(
  actual: string,
  standard: string,
  extraKeywords?: string[],
): { score: number; matched: boolean; level: 'matched' | 'partial' | 'missed' } {
  if (!actual.trim()) return { score: 0, matched: false, level: 'missed' };

  const a = actual.trim().replace(/\s+/g, '');
  const s = standard.trim().replace(/\s+/g, '');

  // 1) 精确匹配：actual 包含标准诊断 或 标准诊断包含 actual → 满分
  if (a === s || s.includes(a) || a.includes(s)) {
    return { score: DIAGNOSIS_FULL, matched: true, level: 'matched' };
  }

  // 2) 命中病例配置的精确关键词（如"急性胃肠炎"、"上感"）
  if (extraKeywords && extraKeywords.length > 0) {
    const preciseHits = extraKeywords.filter((kw) => a.includes(kw));
    if (preciseHits.length > 0) {
      return { score: DIAGNOSIS_FULL, matched: true, level: 'matched' };
    }
  }

  // 3) 方向相关但不精确（核心病名交集）→ 部分分 12 分
  if (coreMatch(a, s)) {
    return { score: 12, matched: false, level: 'partial' };
  }

  // 4) 完全不相关 → 0 分
  return { score: 0, matched: false, level: 'missed' };
}

function coreMatch(a: string, b: string): boolean {
  const core = [
    '上呼吸道感染',
    '肺炎',
    '腹泻',
    '扁桃体炎',
    '手足口',
    '紫癜',
    '川崎',
    '哮喘',
    '胃肠炎',
    '感染性腹泻',
    '过敏',
    '荨麻疹',
    '皮炎',
    '发热',
    '上感',
  ];
  return core.some((k) => a.includes(k) && b.includes(k));
}

// ─── 检验单 / 处方对比（仅展示用，处方不计分） ───
function diffItems(standard: string[], doctor: Set<string>): ItemDiff {
  const hits = standard.filter((item) => doctor.has(item));
  const missed = standard.filter((item) => !doctor.has(item));
  const extra = Array.from(doctor).filter((item) => !standard.includes(item));
  return { hits, missed, extra };
}

function scoreItem(
  diff: ItemDiff,
  fullScore: number,
  perHit: number,
  perMiss: number,
  perExtra: number,
): number {
  let score = 0;
  score += diff.hits.length * perHit;
  score -= diff.missed.length * perMiss;
  score -= diff.extra.length * perExtra;
  return Math.max(0, Math.min(fullScore, Math.round(score * 10) / 10));
}

// ─── 评分输入 ───
export interface ScoreInputs {
  caseRecord: CaseRecord;
  coveredDimensions: Set<InquiryDimension>;
  doctorPrescriptions: Set<string>;
  doctorExams: Set<string>;
  doctorDiagnosis: string;
  /** 已问出的隐藏线索 id 集合 */
  discoveredClues: Set<string>;
}

// ─── 完整性检查 ───
const COMPLETENESS_TARGETS: Array<{
  stage: InquiryDimension;
  label: string;
  suggestion: string;
}> = [
  {
    stage: 'diagnosis',
    label: '诊断',
    suggestion: '建议明确诊断，例如"考虑急性胃肠炎伴脱水"或"诊断为急性上呼吸道感染"。',
  },
  {
    stage: 'medication',
    label: '用药',
    suggestion: '建议至少开具 1 张处方，包含药品名与用法用量。',
  },
  {
    stage: 'lifestyle',
    label: '生活建议',
    suggestion: '建议提供护理/复诊/预警建议，例如"少量多次口服补液，如精神差立即复诊"。',
  },
];

function evaluateCompleteness(covered: Set<InquiryDimension>): CompletenessCheck {
  const items = COMPLETENESS_TARGETS.map((t) => ({
    stage: t.stage,
    label: t.label,
    done: covered.has(t.stage),
    suggestion: t.suggestion,
  }));
  const missedCount = items.filter((i) => !i.done).length;
  const penalty = Math.min(missedCount * COMPLETENESS_PENALTY_PER_MISS, COMPLETENESS_PENALTY_CAP);
  return { items, missedCount, penalty };
}

// ─── 主评分函数 ───
export function evaluate(inputs: ScoreInputs): AssessmentResult {
  const {
    caseRecord,
    coveredDimensions,
    doctorPrescriptions,
    doctorExams,
    doctorDiagnosis,
    discoveredClues,
  } = inputs;

  const inquiry = scoreInquiry(caseRecord.requiredDimensions, coveredDimensions);

  // 处方对比仍产出（用于结果页「用药记录」卡片展示），不参与总分
  const prescriptionDiff = diffItems(caseRecord.standardPrescription, doctorPrescriptions);

  const examDiff = diffItems(caseRecord.standardExams, doctorExams);
  const examScore = scoreItem(
    examDiff,
    EXAM_FULL,
    (EXAM_FULL + 4) / Math.max(caseRecord.standardExams.length, 1),
    4,
    2,
  );

  const diagnosis = scoreDiagnosis(
    doctorDiagnosis,
    caseRecord.standardDiagnosis,
    caseRecord.diagnosisKeywords,
  );

  // 隐藏线索加分
  const totalClues = caseRecord.hiddenClues?.length ?? 0;
  const hitClues = totalClues === 0 ? 0 : Math.min(totalClues, discoveredClues.size);
  const hiddenClueBonus = Math.min(hitClues * HIDDEN_CLUE_BONUS_PER_HIT, HIDDEN_CLUE_BONUS_CAP);

  // 流程完整性
  const completeness = evaluateCompleteness(coveredDimensions);

  const baseScore =
    Math.round((inquiry.score + examScore + diagnosis.score) * 10) / 10;
  const rawTotal = baseScore + hiddenClueBonus - completeness.penalty;
  const total = Math.max(0, Math.min(100, Math.round(rawTotal * 10) / 10));

  const suggestions = buildSuggestions({
    inquiry: inquiry.details,
    prescriptionDiff,
    examDiff,
    diagnosisMatched: diagnosis.matched,
    diagnosisLevel: diagnosis.level,
    standardDiagnosis: caseRecord.standardDiagnosis,
    completeness,
    hiddenClueBonus,
    hitClues,
    totalClues,
  });

  return {
    caseId: caseRecord.id,
    inquiryScore: inquiry.score,
    examScore,
    diagnosisScore: diagnosis.score,
    hiddenClueBonus,
    baseScore,
    completenessPenalty: completeness.penalty,
    total,
    dimensionScores: inquiry.details,
    prescriptionDiff,
    examDiff,
    diagnosisMatched: diagnosis.matched,
    diagnosisMatchLevel: diagnosis.level,
    doctorDiagnosis,
    completeness,
    suggestions,
  };
}

// ─── 改进建议 ───
function buildSuggestions(params: {
  inquiry: DimensionScore[];
  prescriptionDiff: ItemDiff;
  examDiff: ItemDiff;
  diagnosisMatched: boolean;
  diagnosisLevel: 'matched' | 'partial' | 'missed';
  standardDiagnosis: string;
  completeness: CompletenessCheck;
  hiddenClueBonus: number;
  hitClues: number;
  totalClues: number;
}): string[] {
  const out: string[] = [];
  const missedStages = params.completeness.items.filter((i) => !i.done).map((i) => i.label);
  if (missedStages.length > 0) {
    out.push(
      `流程完整性未覆盖：${missedStages.join('、')}，共扣 ${params.completeness.penalty} 分。`,
    );
  } else {
    out.push('诊疗流程完整（诊断 / 用药 / 生活建议均已完成）。');
  }

  // 处方仅提示，不计分
  if (params.prescriptionDiff.missed.length > 0) {
    out.push(
      `处方参考：标准方案含 ${params.prescriptionDiff.missed.join('、')}，本次未开具（不扣分，仅供参考）。`,
    );
  }

  if (params.examDiff.missed.length > 0) {
    out.push(`检验单漏开：${params.examDiff.missed.join('、')}，可能影响诊断与病情评估。`);
  }
  if (params.examDiff.extra.length > 0) {
    out.push(`检验单多余：${params.examDiff.extra.join('、')}，建议结合临床指征合理选择。`);
  }
  if (params.diagnosisLevel === 'matched') {
    out.push('最终诊断准确，符合标准答案。');
  } else if (params.diagnosisLevel === 'partial') {
    out.push(
      `诊断方向正确但不精确，标准诊断为"${params.standardDiagnosis}"，建议表述更明确。`,
    );
  } else {
    out.push(
      `未识别到明确诊断，标准诊断为"${params.standardDiagnosis}"，可在对话中用"考虑…""诊断为…"等表述。`,
    );
  }
  if (params.totalClues > 0) {
    if (params.hitClues === params.totalClues) {
      out.push(`隐藏线索全部问出（+${params.hiddenClueBonus} 分），问诊功底扎实。`);
    } else if (params.hitClues > 0) {
      out.push(
        `隐藏线索问出 ${params.hitClues} / ${params.totalClues}（+${params.hiddenClueBonus} 分），仍有可挖掘信息。`,
      );
    } else {
      out.push('未能问出任何隐藏线索，建议追问用药史 / 饮食变化 / 过敏史等关键细节。');
    }
  }
  return out;
}

export const SCORE_RUBRIC = {
  inquiryFull: INQUIRY_FULL,
  examFull: EXAM_FULL,
  diagnosisFull: DIAGNOSIS_FULL,
};
