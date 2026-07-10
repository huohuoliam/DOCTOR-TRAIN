import { NextRequest } from "next/server";

// 科室与病例对应的 Bot ID 配置
const BOT_CONFIG: Record<string, string[]> = {
  gynecology: [
    "7655585144732467236", // 患者1
    "7655586914993045513", // 患者2
    "7655588832255033385", // 患者3
  ],
};

export async function POST(req: NextRequest) {
  try {
    const { messages, userId, dept = "gynecology", caseIndex = 0 } = await req.json();

    const botIds = BOT_CONFIG[dept];
    if (!botIds) {
      return new Response(JSON.stringify({ error: "科室不存在" }), { status: 400 });
    }

    const botId = botIds[caseIndex];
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
        additional_messages: messages.map((m: { role: string; content: string }) => ({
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
