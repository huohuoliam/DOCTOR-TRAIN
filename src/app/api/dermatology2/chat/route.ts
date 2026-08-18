import { NextRequest, NextResponse } from "next/server";
import { LLMClient, Config, HeaderUtils } from "coze-coding-dev-sdk";
import { CASES, type CaseId } from "@/lib/dermatology2/cases";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      caseId,
      messages,
      action,
      prescription,
    } = body as {
      caseId: CaseId;
      messages: Array<{ role: "user" | "assistant" | "system"; content: string }>;
      action?: "chat" | "prescription" | "end";
      prescription?: { diagnosis: string; medication: string; dosage: string };
    };

    const caseInfo = CASES[caseId];
    if (!caseInfo) {
      return NextResponse.json({ error: "无效的病例ID" }, { status: 400 });
    }

    let systemPrompt = caseInfo.systemPrompt;

    if (action === "prescription" && prescription) {
      systemPrompt += `\n\n【当前情况】医生刚刚给你开了以下处方：
- 诊断：${prescription.diagnosis}
- 药品：${prescription.medication}
- 用法用量：${prescription.dosage}

请根据处方内容做出合理的患者反应：
1. 如果诊断正确且用药合理，表示认可并感谢
2. 如果有明显不合理之处，委婉提出疑问
3. 可以询问用药注意事项
4. 保持患者角色，不要变成医生`;
    }

    if (action === "end") {
      systemPrompt += `\n\n【当前情况】医生已经表示问诊结束。请你作为患者：
1. 感谢医生
2. 表示会遵医嘱
3. 如有疑问可以最后问一下
4. 自然地结束对话`;
    }

    const llmMessages = [
      { role: "system" as const, content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    if (!llmMessages.some((m) => m.role === "user")) {
      llmMessages.push({ role: "user", content: "请开始对话" });
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(
      Object.fromEntries(request.headers.entries())
    );
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const response = await client.invoke(llmMessages, {
      model: "doubao-seed-2-0-lite-260215",
      temperature: 0.8,
    });

    const reply = (response.content ?? "").trim();
    if (!reply) {
      return NextResponse.json({ error: "LLM 返回为空" }, { status: 502 });
    }
    return NextResponse.json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[derm2/chat] LLM 调用失败：", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
