import type { CaseRecord, DialogueRule, InquiryDimension } from './types';

/**
 * 基于关键词命中规则匹配家长应答。
 * 命中后返回回复内容、并告知触发了哪些问诊维度。
 * 备注：未来可在 TODO 处接入 LLM，传入 currentCase 全文 + 问题。
 */
export interface DialogueResult {
  reply: string;
  dimensions: InquiryDimension[];
  matched: boolean;
}

const FALLBACK_REPLIES = [
  '家长想了想说不太清楚。',
  '家长摇摇头说没注意过。',
  '家长说：这个我不太确定，您再问详细一些可以吗？',
];

/** 简易标点清理与小写化 */
function normalize(input: string): string {
  return input.replace(/[\s\u3000，。？！,?.!]+/g, '').toLowerCase();
}

export function matchDialogue(question: string, caseRecord: CaseRecord): DialogueResult {
  const q = normalize(question);
  if (!q) {
    return { reply: '请输入您的问题。', dimensions: [], matched: false };
  }
  const hitDimensions = new Set<InquiryDimension>();
  const hitReplies: string[] = [];
  for (const rule of caseRecord.dialogue) {
    const matched = rule.keywords.some((kw) => q.includes(normalize(kw)));
    if (matched) {
      hitReplies.push(rule.reply);
      rule.dimensions.forEach((d) => hitDimensions.add(d));
    }
  }

  if (hitReplies.length > 0) {
    // 多条命中时合并为段落
    const dedup = Array.from(new Set(hitReplies));
    return {
      reply: dedup.join('\n'),
      dimensions: Array.from(hitDimensions),
      matched: true,
    };
  }

  const fallback = FALLBACK_REPLIES[Math.floor(Math.random() * FALLBACK_REPLIES.length)];
  return { reply: fallback, dimensions: [], matched: false };
}

/** 便捷工具：列出病例的关键词提示，仅用于开发期 */
export function listKeywords(caseRecord: CaseRecord): string[] {
  return caseRecord.dialogue.flatMap((r: DialogueRule) => r.keywords);
}

/**
 * 判定医生本轮提问命中了病例的哪些隐藏线索。
 * 只要问题中包含线索 triggers 里的任一关键词，就算问出。
 * 返回被命中的线索 id 列表。
 */
export function detectHiddenClues(question: string, caseRecord: CaseRecord): string[] {
  const q = normalize(question);
  if (!q || !caseRecord.hiddenClues || caseRecord.hiddenClues.length === 0) {
    return [];
  }
  const hits: string[] = [];
  for (const clue of caseRecord.hiddenClues) {
    if (clue.triggers.some((kw) => q.includes(normalize(kw)))) {
      hits.push(clue.id);
    }
  }
  return hits;
}

// TODO(LLM): 在此处接入大语言模型作为 fallback：
// 当 matchDialogue 返回 matched=false 时，可将病例 presentIllness + pastHistory
// 拼成 system prompt，medical question 作为 user prompt，由后端 /api/dialogue 转发。

/** 生活建议关键词（多喝水/休息/护理/复诊/饮食等） */
const LIFESTYLE_KEYWORDS = [
  '多喝水',
  '多饮水',
  '注意休息',
  '好好休息',
  '清淡饮食',
  '清淡',
  '避免',
  '护理',
  '观察',
  '监测',
  '复诊',
  '随访',
  '洗手',
  '通风',
  '隔离',
  '保暖',
  '卧床',
  '发热注意',
  '及时就诊',
  '饮食清淡',
  '忌口',
];

/** 结束/收尾用语关键词 */
const CLOSING_KEYWORDS = [
  '再见',
  '结束',
  '就到这',
  '就这样',
  '就诊结束',
  '看完了',
  '辛苦',
  '康复',
  '早日康复',
  '祝好',
  '慢走',
  '就诊完成',
  '拜拜',
  '有问题再来',
  '有情况再来',
  '注意观察后随访',
];

/** 通用诊断"动词"（表达"考虑/怀疑/初步判断"等诊断意图的前缀词） */
const DIAGNOSIS_VERBS = [
  '诊断',
  '考虑',
  '初步判断',
  '初步诊断',
  '怀疑',
  '倾向于',
  '倾向',
  '可能是',
  '大概率是',
  '大概率',
  '印象是',
  '临床印象',
  '疑似',
  '不排除',
  '待除外',
  '排除',
];

/** 通用诊断关键词兜底（当病例没配 diagnosisKeywords 时用） */
const GENERIC_DIAGNOSIS_KEYWORDS = [
  '上呼吸道感染',
  '上感',
  '肺炎',
  '支气管炎',
  '腹泻',
  '胃肠炎',
  '肠炎',
  '扁桃体炎',
  '手足口',
  '过敏性紫癜',
  '川崎病',
  '哮喘',
  '过敏',
  '荨麻疹',
];

/**
 * 从医生消息中识别是否包含"诊断"表达。
 * 命中规则（任一即算完成诊断）：
 *  1. 命中动词类关键词（如"考虑""怀疑"）——即使不带具体病名，医生表达出诊断意图也算；
 *  2. 命中病例配置的 diagnosisKeywords（近义词、简称等）；
 *  3. 命中标准诊断中的主体片段（去括号后的核心词）。
 * 返回识别到的诊断文本片段（用于结果页复盘展示），未命中返回 null。
 */
export function detectDiagnosis(
  doctorText: string,
  caseRecord: CaseRecord,
): { matched: string; precise: boolean } | null {
  const q = normalize(doctorText);
  if (!q) return null;

  // 1. 病例特定关键词最优先且视为「精确」命中
  const specific = caseRecord.diagnosisKeywords ?? [];
  for (const kw of specific) {
    const key = normalize(kw);
    if (key && q.includes(key)) {
      return { matched: kw, precise: true };
    }
  }

  // 2. 标准诊断主体（去括号 / 去符号）
  const core = caseRecord.standardDiagnosis
    .replace(/[（(].*?[)）]/g, '')
    .replace(/[，,、；;]/g, ' ')
    .trim();
  if (core) {
    const coreKey = normalize(core);
    if (coreKey && q.includes(coreKey)) {
      return { matched: core, precise: true };
    }
  }

  // 3. 通用诊断关键词（方向相关但不一定精确）
  for (const kw of GENERIC_DIAGNOSIS_KEYWORDS) {
    const key = normalize(kw);
    if (key && q.includes(key)) {
      return { matched: kw, precise: false };
    }
  }

  // 4. 动词类 + 任何后续词，视为方向表达（低置信）
  for (const verb of DIAGNOSIS_VERBS) {
    const key = normalize(verb);
    if (key && q.includes(key)) {
      // 尝试截取动词后半句作为诊断文本
      const idx = q.indexOf(key);
      const tail = doctorText.slice(idx + verb.length).trim().slice(0, 40);
      if (tail) {
        return { matched: tail, precise: false };
      }
    }
  }
  return null;
}

/** 检测医生消息中额外触发的阶段（生活建议 / 结束），支持病例专属 adviceKeywords */
export function detectExtraStages(doctorText: string, caseRecord?: CaseRecord): InquiryDimension[] {
  const q = normalize(doctorText);
  const out: InquiryDimension[] = [];
  const lifestyleHit =
    LIFESTYLE_KEYWORDS.some((kw) => q.includes(normalize(kw))) ||
    (caseRecord?.adviceKeywords ?? []).some((kw) => q.includes(normalize(kw)));
  if (lifestyleHit) out.push('lifestyle');
  if (CLOSING_KEYWORDS.some((kw) => q.includes(normalize(kw)))) {
    out.push('closing');
  }
  return out;
}
