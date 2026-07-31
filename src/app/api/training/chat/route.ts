import { NextRequest } from "next/server";
import { LLMClient, Config, HeaderUtils } from "coze-coding-dev-sdk";
import { DERM_CASES } from "@/lib/dermatology-cases";

// 科室与病例对应的 Bot ID 配置（扣子 Bot 模式）
const BOT_CONFIG: Record<string, string[]> = {
  gynecology: [
    "7655585144732467236", // 患者1
    "7655586914993045513", // 患者2
    "7655588832255033385", // 患者3
  ],
};

// 皮肤科2：用 LLM + 系统提示词角色扮演模式
const isDermatology2 = (dept: string) => dept === "dermatology2";

export async function POST(req: NextRequest) {
  try {
    const { messages, userId, dept = "gynecology", caseIndex = 0 } = await req.json();

    // === 皮肤科2：LLM + 系统提示词角色扮演 ===
    if (isDermatology2(dept)) {
      const caseInfo = DERM_CASES[caseIndex as number];
      if (!caseInfo) {
        return new Response(JSON.stringify({ error: "病例不存在" }), { status: 400 });
      }

      const customHeaders = HeaderUtils.extractForwardHeaders(req.headers);
      const config = new Config();
      const client = new LLMClient(config, customHeaders);

      // 构造消息：系统提示词 + 历史消息
      // 注意：历史消息里 role 是 user=医生, assistant=患者
      // 传给LLM时需要让模型扮演患者，所以 user=医生 的话保留 user role，
      // assistant=患者 的保留 assistant role，系统提示词告诉模型扮演患者
      const llmMessages = [
        { role: "system" as const, content: caseInfo.systemPrompt },
        ...(messages || []).map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      // 确保至少有一条 user 消息
      if (!llmMessages.some((m) => m.role === "user")) {
        llmMessages.push({ role: "user", content: "请开始对话" });
      }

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
            const errorMessage = error instanceof Error ? error.message : "AI 响应失败";
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`)
            );
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
          "Transfer-Encoding": "chunked",
        },
      });
    }

    // === 其他科室：扣子 Bot 模式（原有逻辑） ===
    const botIds = BOT_CONFIG[dept];
    if (!botIds) {
      return new Response(JSON.stringify({ error: "科室不存在" }), { status: 400 });
    }

    const botId = botIds[caseIndex as number];
    if (!botId) {
      return new Response(JSON.stringify({ error: "病例不存在" }), { status: 400 });
    }

    const token = process.env.COZE_WORKLOAD_API_TOKEN;
    if (!token) {
      return new Response(JSON.stringify({ error: "API Token 未配置" }), { status: 500 });
    }

    const response = await fetch("https://api.coze.cn/v3/chat", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        bot_id: botId,
        user_id: userId || "anonymous-user",
        stream: true,
        auto_save_history: false,
        additional_messages: (messages || []).map((m: { role: string; content: string }) => ({
          role: m.role,
          content: m.content,
          content_type: "text",
        })),
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return new Response(errText, { status: response.status });
    }

    const reader = response.body?.getReader();
    if (!reader) {
      return new Response("无法读取响应流", { status: 500 });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        let buffer = "";
        let currentEvent = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            // 按行解析 SSE
            let lineEndIndex: number;
            while ((lineEndIndex = buffer.indexOf("\n")) !== -1) {
              const line = buffer.slice(0, lineEndIndex);
              buffer = buffer.slice(lineEndIndex + 1);

              if (line.startsWith("event:")) {
                currentEvent = line.slice(6).trim();
              } else if (line.startsWith("data:")) {
                const dataStr = line.slice(5).trim();
                if (dataStr === "[DONE]") continue;

                // 只处理 message.delta 的 answer 类型
                if (currentEvent === "conversation.message.delta") {
                  try {
                    const data = JSON.parse(dataStr);
                    if (data.type === "answer" && typeof data.content === "string") {
                      controller.enqueue(
                        encoder.encode(`data: ${JSON.stringify({ content: data.content })}\n\n`)
                      );
                    }
                  } catch {
                    // 解析失败跳过
                  }
                }
              }
              // 空行不处理
            }
          }

          // 流结束，发送 DONE
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
