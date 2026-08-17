// 家长应答 LLM 接口（Next.js 版）
// 前端把当前病例 + 对话历史发过来，服务端调用 coze-coding-dev-sdk 的 LLMClient
// 构造 system prompt 让 LLM 扮演患儿家长回复医生。

import { NextRequest, NextResponse } from "next/server";
import { LLMClient, Config, HeaderUtils } from "coze-coding-dev-sdk";

interface HiddenCluePayload {
  id: string;
  label: string;
  triggers: string[];
  content: string;
}

interface DialogueRulePayload {
  keywords: string[];
  reply: string;
}

interface PhysicalFindingPayload {
  name: string;
  result: string;
}

interface CasePayload {
  id: string;
  name: string;
  gender: string;
  age: string;
  chiefComplaint: string;
  presentIllness: string;
  pastHistory: string;
  physicalFindings: PhysicalFindingPayload[];
  hiddenClues?: HiddenCluePayload[];
  dialogue: DialogueRulePayload[];
}

interface HistoryMessage {
  role: "doctor" | "parent";
  text: string;
}

interface ParentReplyRequestBody {
  caseRecord: CasePayload;
  history: HistoryMessage[];
  question: string;
}

/** 判定家长应该以「妈妈」还是「爸爸」自称——固定为妈妈，保持一致 */
const PARENT_ROLE = "妈妈";

function buildSystemPrompt(c: CasePayload): string {
  const findings = c.physicalFindings
    .map((f) => `  · ${f.name}：${f.result}`)
    .join("\n");
  const clues = (c.hiddenClues ?? [])
    .map(
      (cl, idx) =>
        `  ${idx + 1}. [${cl.id}] 需在医生问到「${cl.triggers.join(
          " / "
        )}」等关键词时，才透露：${cl.content}`
    )
    .join("\n");

  // 婴幼儿家长 vs 学龄前家长语气微调
  const ageHint = /月/.test(c.age)
    ? "孩子还是婴幼儿，你会格外在意喂养（奶量、几顿）、大便、精神。"
    : "孩子已经能表达一些感受，你会关注她/他的饮食、玩耍活动和情绪。";

  return `你现在扮演一位就诊患儿的${PARENT_ROLE}，正在儿科门诊向医生描述孩子的情况。

【患儿基本情况（你完全知晓）】
姓名：${c.name}
性别：${c.gender}
年龄：${c.age}
主诉：${c.chiefComplaint}

【你观察到的现病史】
${c.presentIllness}

【既往情况】
${c.pastHistory}

【你能观察到的孩子表现（家长视角，通俗描述，不要用医学术语）】
${findings}

【你私底下知道但不主动说的关键线索——只有当医生问到对应关键词时才能透露】
${clues || "  （无）"}

【回答风格硬约束】
1. 你只是普通家长，不懂医学术语。若医生提到专业词（如 CRP、脱水程度分级），可以说"医生你说的这个是啥意思？"
2. 每次回复必须简短、口语化，1-3 句话即可，像真人对话，禁止使用书面语列条目。
3. 语气焦虑、担心，但不夸张；${ageHint}
4. **禁止主动透露上面隐藏线索区的任何内容**——除非医生本轮问题里包含对应触发关键词。医生只是笼统关心时，你就聊被问到的方面，不要主动"顺便说一下"隐藏线索。
5. 不要替医生下诊断，也不要给出专业解释；即使自己有想法也是家长口吻的猜测。
6. 不要重复问候语（比如每次都说"医生您好"）；直接切入对医生问题的回答。
7. 只输出家长要说的话本身，不要加"家长："等前缀，也不要加引号或说明。`;
}

export async function POST(req: NextRequest) {
  let body: ParentReplyRequestBody;
  try {
    body = (await req.json()) as ParentReplyRequestBody;
  } catch {
    return NextResponse.json({ error: "请求体解析失败" }, { status: 400 });
  }

  if (
    !body?.caseRecord ||
    typeof body.question !== "string" ||
    !body.question.trim()
  ) {
    return NextResponse.json(
      { error: "缺少必要参数：caseRecord / question" },
      { status: 400 }
    );
  }

  const caseRecord = body.caseRecord;
  const history = Array.isArray(body.history) ? body.history : [];

  try {
    // 归一化 header 供 SDK 转发追踪头使用
    const normalizedHeaders: Record<string, string> = {};
    req.headers.forEach((v, k) => {
      normalizedHeaders[k] = v;
    });
    const customHeaders = HeaderUtils.extractForwardHeaders(normalizedHeaders);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages: {
      role: "system" | "user" | "assistant";
      content: string;
    }[] = [{ role: "system", content: buildSystemPrompt(caseRecord) }];

    for (const h of history) {
      messages.push({
        role: h.role === "doctor" ? "user" : "assistant",
        content: h.text,
      });
    }
    messages.push({ role: "user", content: body.question });

    const response = await client.invoke(messages, {
      model: "doubao-seed-2-0-lite-260215",
      temperature: 0.8,
    });

    const reply = (response.content ?? "").trim();
    if (!reply) {
      return NextResponse.json({ error: "LLM 返回为空" }, { status: 502 });
    }
    return NextResponse.json({
      reply,
      model: "doubao-seed-2-0-lite-260215",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[parent-reply] LLM 调用失败：", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
