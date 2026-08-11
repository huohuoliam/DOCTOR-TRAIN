import { NextRequest } from "next/server";
import { LLMClient, Config, HeaderUtils } from "coze-coding-dev-sdk";
import { RESP_CASES, WORKFLOW_RULE, SERVICE_STANDARD } from "@/lib/respiratory-cases";

// 流式对话接口
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { caseId, messages, action } = body as {
      caseId: string;
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      action?: "chat" | "end";
    };

    const caseInfo = RESP_CASES.find((c) => c.id === caseId);
    if (!caseInfo) {
      return new Response(JSON.stringify({ error: "无效的病例ID" }), { status: 400 });
    }

    const systemPrompt = caseInfo.systemPrompt;

    const llmMessages = [
      { role: "system" as const, content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    if (!llmMessages.some((m) => m.role === "user")) {
      llmMessages.push({ role: "user", content: "你好，请开始描述你的症状" });
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(llmMessages, {
            model: "doubao-seed-2-0-lite-260215",
            temperature: 0.7,
          });

          for await (const chunk of llmStream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`)
              );
            }
          }

          controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
          controller.close();
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "AI 响应失败";
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`)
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
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "服务器错误";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

// 评估接口
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { caseId, messages } = body as {
      caseId: string;
      messages: Array<{ role: "user" | "assistant"; content: string }>;
    };

    const caseInfo = RESP_CASES.find((c) => c.id === caseId);
    if (!caseInfo) {
      return new Response(JSON.stringify({ error: "无效的病例ID" }), { status: 400 });
    }

    const conversationText = messages
      .map((m) => `${m.role === "user" ? "医生" : "患者"}：${m.content}`)
      .join("\n");

    const evalPrompt = `你是一位专业的呼吸内科教学评估专家。请根据以下医患对话记录，对这位医生的问诊表现进行全面评估。

【病例信息】
- 病例：${caseInfo.title}
- 患者：${caseInfo.patientProfile.gender}性，${caseInfo.patientProfile.age}岁
- 主诉：${caseInfo.patientProfile.complaint}

【对话记录】
${conversationText}

【评估标准】
${WORKFLOW_RULE}

${SERVICE_STANDARD}

【评分体系】
基础分100分。
最终得分 = 100 - 服务标准扣分总和 - 问诊流程标准扣分总和。
若触发"一票否决"项（违规四大类或抗生素使用违规），直接得0分。

请严格按照以下JSON格式输出评估结果，不要输出其他任何内容：
{
  "score": <总分，整数>,
  "deductions": [
    { "category": "<扣分类别：服务标准/问诊流程>", "item": "<扣分项描述>", "points": <扣分值> }
  ],
  "highlights": ["<亮点1>", "<亮点2>"],
  "suggestions": ["<改进建议1>", "<改进建议2>"],
  "isZeroScore": <是否一票否决，布尔值>,
  "zeroScoreReason": "<如果是0分，说明原因；如果不是，为null>"
}`;

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(
            [
              {
                role: "system",
                content:
                  "你是一位专业的医学教学评估专家。请严格按照要求的JSON格式输出评估结果，不要输出任何其他内容。",
              },
              { role: "user", content: evalPrompt },
            ],
            {
              model: "doubao-seed-2-0-lite-260215",
              temperature: 0.3,
            }
          );

          let fullContent = "";
          for await (const chunk of llmStream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              fullContent += text;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`)
              );
            }
          }

          // 解析完整结果
          try {
            const jsonMatch = fullContent.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const result = JSON.parse(jsonMatch[0]);
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "result", result })}\n\n`
                )
              );
            }
          } catch {
            // ignore
          }

          controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
          controller.close();
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "评估失败";
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`)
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
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "服务器错误";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
