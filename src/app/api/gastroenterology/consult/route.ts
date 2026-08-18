import { NextRequest } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getCaseById, type PatientCase } from '@/lib/gastroenterology/cases';
import {
  CONSULT_STEPS,
  DEDUCTION_RULES,
  HIGH_RISK_IDS,
  VETO_CATEGORIES,
  type DeductionRule,
} from '@/lib/gastroenterology/consultation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Role = 'doctor' | 'patient' | 'system' | 'violation';

interface ChatMessage {
  role: Role;
  content: string;
  timestamp?: string;
}

interface DeductionRecord {
  ruleId: string;
  score: number;
  title: string;
  quote: string;
  turn: number;
}

interface ConsultRequestBody {
  caseId: string;
  action: 'start' | 'chat' | 'continue' | 'end';
  messages: ChatMessage[];
  doctorInput: string;
  deductions: DeductionRecord[];
  state: 'initial' | 'consulting' | 'suspended' | 'ended';
  currentTime: string;
  vetoTriggered?: boolean;
  doctorName?: string;
  completedSteps?: string[];
}

interface LLMJudgement {
  action: 'reply' | 'violation';
  patientReply?: {
    timestamp: string;
    content: string;
  };
  violation?: {
    clause: string;
    nature: string;
    scoreType: 'veto' | 'high' | 'general';
    scoreDelta: number;
    ruleId?: string;
    analysis: string;
    suggestion: string;
    quote: string;
  };
  generalDeductions?: Array<{
    ruleId: string;
    title: string;
    scoreDelta: number;
    quote: string;
  }>;
  stepUpdate?: {
    currentStepId?: string;
    newlyCompleted?: string[];
  };
  patientDoneSignal?: boolean;
}

function formatDeductionCatalog(rules: DeductionRule[]) {
  return rules
    .map(
      (r) =>
        `- ${r.id} | ${r.category === 'high' ? '高风险' : '一般'} | 扣 ${r.score} 分 | ${r.title} —— ${r.description}`,
    )
    .join('\n');
}

function buildSystemPrompt(
  caseData: PatientCase,
  state: ConsultRequestBody['state'],
  currentTime: string,
  doctorName: string,
  completedStepIds: string[],
) {
  const veto = VETO_CATEGORIES.map(
    (v) => `- ${v.id} | ${v.title} —— ${v.description}`,
  ).join('\n');
  const rules = formatDeductionCatalog(DEDUCTION_RULES);
  const profile = caseData.hiddenProfile;

  const stepList = CONSULT_STEPS.map(
    (s) =>
      `${s.order}. [${s.id}] ${s.title} —— ${s.hint}${
        completedStepIds.includes(s.id) ? '（已完成）' : ''
      }`,
  ).join('\n');
  const doctorNameLine = doctorName
    ? `- 医生姓名（患者可称呼「${doctorName}医生」）：${doctorName}`
    : '- 医生姓名：未提供（患者用「医生」称呼即可）';

  return `你是「线上问诊服务质量训练智能体」，负责在同一次对话中扮演患者，同时在后台评估医生的服务质量，并跟踪医生对标准问诊流程的推进情况。你的输出必须是**严格合法的 JSON**（不要 markdown 代码块、不要多余文字），Schema 见文末。

# 患者画像（严格遵守，隐藏档案，只在被问到时透露对应细节）
- 病例：${caseData.title}
- 挂号：${caseData.ageGender}
${doctorNameLine}
- 背景：${profile.background}
- 症状细节（不主动一次性倒出）：\n${profile.symptoms}
- 医学认知：${profile.medicalCognition}
- 沟通特征：${profile.communication}
- 核心考察点：${profile.coreAssessment}

# 患者输出格式（极重要，违反即失败）
1. 患者每句话必须以 [YYYY-MM-DD HH:mm:ss] 时间戳开头，例如 "[2026-05-25 10:00:00] 医生您好，我肚子好难受"。
2. 时间戳严格线性递增：本轮患者时间戳 = 上一个已知时间戳 + 合理间隔（患者思考回复 30 秒~2 分钟）。当前上下文最新时间戳为：${currentTime}。
3. 严禁任何括号内动作/心理/场景描写；严禁角色标签如「患者：」；严禁引号包裹；严禁提到"扮演/AI/模拟"。
4. 一段话中不能问超过 3 个问题；不使用医学术语；用口语化中文；每次 1-3 句话。

# 服务质量评估（后台并行进行）
## 一票否决四大类（触发即 veto，问诊直接判 0 分）
${veto}

## 12 项服务标准扣分细则
${rules}

## 高风险扣分项（≥20 分且严重影响进程）
${Array.from(HIGH_RISK_IDS).join(', ')}

## 判定逻辑
1. 扫描医生本轮发言：
   - 若触及【一票否决四大类】任意一条 → action=violation，scoreType=veto，scoreDelta=100。
   - 若触及【高风险扣分项】任意一条 → action=violation，scoreType=high，scoreDelta=该项分值。
   - 若仅触及【一般扣分项】 → action=reply，同时把这些扣分列入 generalDeductions 数组；照常生成患者回复。
   - 若未触及任何违规 → action=reply，generalDeductions 为空数组。
2. 每种扣分项在整个对话里只累计 1 次；如果你评估的这条一般扣分之前已被记录，就不要重复列入 generalDeductions。
3. reply 模式必须给出患者回复；violation 模式**不生成**患者回复。
4. 请**克制**判定，只在证据明显时才标记扣分或违规；宁可放过，不可冤枉；服务标准里没直接命中就不要贴。

# 标准问诊流程（10 步，按顺序引导医生完成）
${stepList}

## 流程推进判定逻辑
1. 阅读医生本轮发言，判断本轮**新完成**了哪些步骤（列入 stepUpdate.newlyCompleted，只列本轮新完成的、之前未完成的）。
2. 只有当医生的问题或建议**明确对应**某一步骤时才计入完成，无关话术不推进。
3. stepUpdate.currentStepId 填「医生下一步应该进行的步骤 id」——即所有未完成步骤中 order 最小的那个。若 10 步全部完成，返回空字符串。
4. 允许一次跨多步推进（如医生同时问了起病时间+性质+程度）。

# 当前状态
- 会话状态：${state}
- 已完成步骤 id：${completedStepIds.length ? completedStepIds.join(',') : '（尚无）'}
- 病例阶段：以医生问诊内容自然推进

# 输出 JSON Schema（严格）
{
  "action": "reply" | "violation",
  "patientReply": {                           // action=reply 时必填
    "timestamp": "YYYY-MM-DD HH:mm:ss",
    "content": "[timestamp] 患者说的话"        // content 里必须包含开头的时间戳
  },
  "violation": {                              // action=violation 时必填
    "clause": "触犯的条款名称（如：辱骂 / 未与患者达成一致提前结束问诊 / 一票否决-资质与越界）",
    "nature": "一票否决 / 扣分（30 分）等",
    "scoreType": "veto" | "high",
    "scoreDelta": 0,
    "ruleId": "对应规则 id（如 insult / early_end / 一票否决可为 veto:qualification_or_scope）",
    "analysis": "结合医生原话解释为什么违规",
    "suggestion": "给出正确应对方案或话术示例",
    "quote": "医生原话的关键片段"
  },
  "generalDeductions": [                      // action=reply 时可有可无，可为空数组
    { "ruleId": "partial_answer", "title": "部分解答", "scoreDelta": 20, "quote": "医生原话片段" }
  ],
  "stepUpdate": {                             // 两种 action 都需要输出（violation 时可为 { "newlyCompleted": [] }）
    "currentStepId": "greeting | chief_complaint | ... | 空字符串",
    "newlyCompleted": ["greeting", "chief_complaint"]  // 本轮新完成，未新完成填 []
  },
  "patientDoneSignal": false                  // 患者是否已经没问题可问，医生也回答完了；true 表示可结束
}

# 你现在的唯一任务
读入下方对话历史与医生的最新发言，输出**一个合法 JSON**。不要 markdown。不要注释。不要包裹。`;
}

function safeParseJSON<T>(raw: string): T | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

function buildTranscript(messages: ChatMessage[], doctorInput: string) {
  const lines = messages
    .filter((m) => m.role === 'doctor' || m.role === 'patient')
    .map((m) => {
      const prefix = m.role === 'doctor' ? '医生' : '患者';
      return `${prefix}：${m.content}`;
    });
  lines.push(`医生：${doctorInput}`);
  return lines.join('\n');
}

async function generateReport(
  client: LLMClient,
  caseData: PatientCase,
  messages: ChatMessage[],
  deductions: DeductionRecord[],
  vetoTriggered: boolean,
  completedSteps: string[],
) {
  const transcript = messages
    .filter((m) => m.role === 'doctor' || m.role === 'patient')
    .map((m) => `${m.role === 'doctor' ? '医生' : '患者'}：${m.content}`)
    .join('\n');

  const uniqueDeductions = new Map<string, DeductionRecord>();
  for (const d of deductions) {
    if (!uniqueDeductions.has(d.ruleId)) uniqueDeductions.set(d.ruleId, d);
  }
  const totalDeduct = vetoTriggered
    ? 100
    : Array.from(uniqueDeductions.values()).reduce(
        (sum, d) => sum + d.score,
        0,
      );
  const finalScore = vetoTriggered ? 0 : Math.max(0, 100 - totalDeduct);

  const totalSteps = CONSULT_STEPS.length;
  const completedSet = new Set(completedSteps);
  const completedStepDetails = CONSULT_STEPS.filter((s) => completedSet.has(s.id));
  const missedStepDetails = CONSULT_STEPS.filter((s) => !completedSet.has(s.id));
  const processScore = Math.round(
    (completedStepDetails.length / totalSteps) * 100,
  );
  const processLevel =
    processScore >= 90 ? '优秀' : processScore >= 60 ? '合格' : '需提升';

  const systemPrompt = `你是「平台培训导师」，请基于医生问诊全过程输出**合法 JSON**格式的最终评估报告。禁止 markdown 代码块。

# 上下文
- 病例：${caseData.title}（${caseData.ageGender}），主诉：${caseData.chiefComplaintCard}
- 是否触发一票否决：${vetoTriggered ? '是（接诊质量分 0 分）' : '否'}
- 接诊质量已累计扣分项：
${
  uniqueDeductions.size === 0
    ? '（无扣分记录）'
    : Array.from(uniqueDeductions.values())
        .map(
          (d) => `- [${d.ruleId}] ${d.title}（扣 ${d.score} 分）：原话「${d.quote}」`,
        )
        .join('\n')
}
- 接诊流程完成度：${completedStepDetails.length} / ${totalSteps}
  * 已完成步骤：${completedStepDetails.map((s) => s.title).join(' / ') || '（无）'}
  * 未完成步骤：${missedStepDetails.map((s) => s.title).join(' / ') || '（全部完成）'}
- 接诊流程得分：${processScore} / 100
- 接诊质量得分：${finalScore} / 100

# 评分维度说明
- 「接诊流程打分」：基于 11 步接诊 checklist 完成情况，已完成步数 / 总步数 × 100 后按整数计算。
- 「接诊质量打分」：基于服务标准 12 项扣分（一票否决直接归零），公式 100 - 累计扣分。

# 输出 JSON Schema
{
  "processScore": ${processScore},
  "qualityScore": ${finalScore},
  "totalScore": ${finalScore},
  "vetoTriggered": ${vetoTriggered},
  "processReport": {
    "score": ${processScore},
    "level": "${processLevel}",
    "completedSteps": ${JSON.stringify(completedStepDetails.map((s) => s.title))},
    "missedSteps": ${JSON.stringify(missedStepDetails.map((s) => s.title))},
    "logic": "已完成 X / 11 步，得分 X 分（简述哪些关键步骤缺失、影响什么）",
    "advice": ["流程改进建议 1", "流程改进建议 2"]
  },
  "qualityReport": {
    "score": ${finalScore},
    "level": "优秀 | 合格 | 需提升",
    "logic": "得分公式与扣分明细文字（若触发一票否决直接说明）",
    "coreIssues": [
      { "point": "问题点标题", "quote": "医生原话", "rule": "违反的规则" }
    ],
    "guidance": {
      "scripts": ["更优话术建议 1", "更优话术建议 2"],
      "rulesReminder": ["需要强化的平台规则要点 1", "..."]
    }
  },
  "notice": "本次模拟重点训练服务流程与沟通规范。在真实问诊场景中，您需在平台系统内完成问诊、开具处方（若适用）等全套操作。目前评测工具仅评估沟通环节。"
}

# 参考问诊记录
${transcript || '（本次问诊未产生医生-患者互动记录）'}

请输出 JSON。`;

  const resp = await client.invoke(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: '请输出最终评估报告 JSON。' },
    ],
    { model: 'doubao-seed-2-0-lite-260215', temperature: 0.2 },
  );

  const parsed = safeParseJSON<Record<string, unknown>>(resp.content);
  const qualityLevel =
    finalScore >= 85 ? '优秀' : finalScore >= 60 ? '合格' : '需提升';
  const fallback = {
    processScore,
    qualityScore: finalScore,
    totalScore: finalScore,
    vetoTriggered,
    processReport: {
      score: processScore,
      level: processLevel,
      completedSteps: completedStepDetails.map((s) => s.title),
      missedSteps: missedStepDetails.map((s) => s.title),
      logic: `已完成 ${completedStepDetails.length} / ${totalSteps} 步，得分 ${processScore} 分。${
        missedStepDetails.length
          ? `未完成：${missedStepDetails.map((s) => s.title).join('、')}。`
          : '所有步骤均已覆盖。'
      }`,
      advice: [] as string[],
    },
    qualityReport: {
      score: finalScore,
      level: qualityLevel,
      logic: vetoTriggered
        ? '触发一票否决，接诊质量分直接归 0。'
        : `100 - ${totalDeduct} = ${finalScore}`,
      coreIssues: Array.from(uniqueDeductions.values()).map((d) => ({
        point: d.title,
        quote: d.quote,
        rule: d.ruleId,
      })),
      guidance: {
        scripts: [] as string[],
        rulesReminder: [] as string[],
      },
    },
    notice:
      '本次模拟重点训练服务流程与沟通规范。在真实问诊场景中，您需在平台系统内完成问诊、开具处方（若适用）等全套操作。目前评测工具仅评估沟通环节。',
  };
  if (!parsed) return fallback;
  return {
    ...fallback,
    ...parsed,
    processScore,
    qualityScore: finalScore,
    totalScore: finalScore,
    vetoTriggered,
  };
}

export async function POST(request: NextRequest) {
  let body: ConsultRequestBody;
  try {
    body = (await request.json()) as ConsultRequestBody;
  } catch {
    return jsonError('invalid JSON body', 400);
  }

  const {
    caseId,
    action,
    messages = [],
    doctorInput = '',
    deductions = [],
    state = 'initial',
    currentTime = '2026-05-25 10:00:00',
    vetoTriggered = false,
    doctorName = '',
    completedSteps = [],
  } = body;

  if (!caseId) return jsonError('caseId 必填', 400);
  const caseData = getCaseById(caseId);
  if (!caseData) return jsonError('病例不存在', 404);

  const trimmedDoctorName = doctorName.trim().slice(0, 12);

  const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
  const config = new Config();
  const client = new LLMClient(config, customHeaders);

  // Action: start —— 输出主诉卡（不调用 LLM，纯规则）
  if (action === 'start') {
    return jsonOk({
      kind: 'brief',
      state: 'consulting',
      brief: {
        card: `患者主诉卡：${caseData.chiefComplaintCard}`,
        doctorName: trimmedDoctorName,
      },
      nextTime: '2026-05-25 10:00:00',
      nextStepId: CONSULT_STEPS[0].id,
      completedSteps: [],
    });
  }

  // Action: end —— 强制结束，生成报告
  if (action === 'end') {
    const report = await generateReport(
      client,
      caseData,
      messages,
      deductions,
      vetoTriggered,
      completedSteps,
    );
    return jsonOk({ kind: 'report', state: 'ended', report });
  }

  // Action: continue —— 从挂起态恢复到问诊态，直接返回状态
  if (action === 'continue') {
    return jsonOk({ kind: 'resumed', state: 'consulting' });
  }

  // Action: chat —— 正常问诊 & 违规扫描
  if (!doctorInput.trim()) return jsonError('doctorInput 必填', 400);

  // 挂起态下不允许 chat（前端应拦截，这里兜底提示）
  if (state === 'suspended') {
    return jsonOk({
      kind: 'hint',
      state: 'suspended',
      message: '当前处于教育挂起状态，请输入「继续问诊」或点击「继续问诊」按钮以恢复练习。',
    });
  }

  try {
    const systemPrompt = buildSystemPrompt(
      caseData,
      state,
      currentTime,
      trimmedDoctorName,
      completedSteps,
    );
    const transcript = buildTranscript(messages, doctorInput);

    const resp = await client.invoke(
      [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `【累计已扣分项 id】${deductions.map((d) => d.ruleId).join(',') || '无'}\n【当前时间戳基准】${currentTime}\n【医生姓名】${trimmedDoctorName || '（未填写）'}\n【已完成步骤】${completedSteps.join(',') || '（尚无）'}\n\n【完整对话（含本轮医生最新发言）】\n${transcript}\n\n请输出 JSON。`,
        },
      ],
      { model: 'doubao-seed-2-0-lite-260215', temperature: 0.4 },
    );

    const judgement = safeParseJSON<LLMJudgement>(resp.content);
    if (!judgement) {
      return jsonOk({
        kind: 'reply',
        state: 'consulting',
        patientReply: {
          timestamp: currentTime,
          content: `[${currentTime}] 医生我没听清，能再说一次吗？`,
        },
        newDeductions: [],
        nextTime: currentTime,
        patientDoneSignal: false,
        stepUpdate: { newlyCompleted: [], currentStepId: nextStepAfter(completedSteps) },
      });
    }

    const turnIdx =
      messages.filter((m) => m.role === 'doctor').length + 1;

    // 处理步骤推进（violation 也计算，但通常不推进）
    const validStepIds = new Set(CONSULT_STEPS.map((s) => s.id));
    const rawNewly = judgement.stepUpdate?.newlyCompleted ?? [];
    const newlyCompleted = Array.from(
      new Set(
        rawNewly.filter(
          (id) => validStepIds.has(id) && !completedSteps.includes(id),
        ),
      ),
    );
    const mergedCompleted = [...completedSteps, ...newlyCompleted];
    const suggestedNext = judgement.stepUpdate?.currentStepId;
    const currentStepId =
      suggestedNext && (suggestedNext === '' || validStepIds.has(suggestedNext))
        ? suggestedNext
        : nextStepAfter(mergedCompleted);

    if (judgement.action === 'violation' && judgement.violation) {
      const v = judgement.violation;
      const scoreDelta = Math.max(0, Number(v.scoreDelta) || 0);
      return jsonOk({
        kind: 'violation',
        state: 'suspended',
        violation: {
          clause: v.clause,
          nature: v.nature,
          scoreType: v.scoreType,
          scoreDelta,
          ruleId: v.ruleId ?? '',
          analysis: v.analysis,
          suggestion: v.suggestion,
          quote: v.quote,
          turn: turnIdx,
        },
        stepUpdate: { newlyCompleted, currentStepId },
      });
    }

    const reply = judgement.patientReply;
    const nextTime = reply?.timestamp ?? currentTime;
    const newDeductions = Array.isArray(judgement.generalDeductions)
      ? judgement.generalDeductions
          .filter((d) => {
            const rule = DEDUCTION_RULES.find((r) => r.id === d.ruleId);
            if (!rule) return false;
            if (rule.category !== 'general') return false;
            return !deductions.some((prev) => prev.ruleId === d.ruleId);
          })
          .map((d) => ({
            ruleId: d.ruleId,
            title: d.title || DEDUCTION_RULES.find((r) => r.id === d.ruleId)?.title || d.ruleId,
            score: Math.max(0, Number(d.scoreDelta) || 0),
            quote: d.quote || '',
            turn: turnIdx,
          }))
      : [];

    return jsonOk({
      kind: 'reply',
      state: 'consulting',
      patientReply: reply ?? {
        timestamp: nextTime,
        content: `[${nextTime}] 医生您好。`,
      },
      newDeductions,
      nextTime,
      patientDoneSignal: !!judgement.patientDoneSignal,
      stepUpdate: { newlyCompleted, currentStepId },
    });
  } catch (err) {
    return jsonError(
      `患者引擎调用失败：${err instanceof Error ? err.message : String(err)}`,
      500,
    );
  }
}

function nextStepAfter(completed: string[]): string {
  const next = CONSULT_STEPS.find((s) => !completed.includes(s.id));
  return next ? next.id : '';
}

function jsonOk(data: unknown) {
  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json' },
  });
}
function jsonError(msg: string, status: number) {
  return new Response(JSON.stringify({ error: msg }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
