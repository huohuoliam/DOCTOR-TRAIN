import { NextRequest } from "next/server";
import { LLMClient, Config, HeaderUtils } from "coze-coding-dev-sdk";
import { CASES, type CaseId } from "@/lib/dermatology2/cases";

export const runtime = "nodejs";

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
      return new Response(`data: ${JSON.stringify({ error: "无效的病例ID" })}\n\n`, {
        status: 400,
        headers: { "Content-Type": "text/event-stream" },
      });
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

    const encoder = new TextEncoder();
    let fullReply = "";

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const response = await client.invoke(llmMessages, {
            model: "doubao-seed-2-0-lite-260215",
            temperature: 0.8,
          });

          const reply = (response.content ?? "").trim();
          if (!reply) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ error: "LLM 返回为空" })}\n\n`)
            );
            controller.close();
            return;
          }

          fullReply = reply;
          // 一次性返回完整回复（非流式也按 data 格式发送，保证前端解析一致）
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: reply })}\n\n`));
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          console.error("[derm2/chat] LLM 调用失败：", message);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[derm2/chat] 异常：", message);
    return new Response(`data: ${JSON.stringify({ error: message })}\n\n`, {
      status: 500,
      headers: { "Content-Type": "text/event-stream" },
    });
  }
}
