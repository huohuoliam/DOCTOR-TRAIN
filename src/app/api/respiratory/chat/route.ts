// 呼吸内科、妇科2 等科室训练 API
// 呼吸内科用 LLMClient + systemPrompt 模式
// 妇科2用 扣子 Bot 模式
import { NextRequest } from "next/server";
import { LLMClient, Config, HeaderUtils } from "coze-coding-dev-sdk";
import { departments } from "@/lib/respiratory-cases";
import { gyn2Departments } from "@/lib/gynecology2-cases";

// Stub: 当前项目未配置 Supabase，数据库功能静默跳过
function getSupabaseClient(): any {
  return null;
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { messages, userId, dept, caseIndex, action = "chat" } = await req.json();

    // 在所有科室中查找目标病例
    let targetCase: any = null;
    let targetDept: any = null;

    const allDepartments = [...departments, ...gyn2Departments];
    for (const deptItem of allDepartments) {
      const found = deptItem.cases.find((c: any) => c.id === caseIndex);
      if (found) {
        targetCase = found;
        targetDept = deptItem;
        break;
      }
    }

    if (!targetCase) {
      return new Response(JSON.stringify({ error: "病例不存在" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // check_violation - 违规检测
    if (action === "check_violation") {
      const lastUserMsg = messages.filter((m: any) => m.role === "user").pop();
      if (!lastUserMsg?.content) {
        return new Response(JSON.stringify({ hasViolation: false, level: "", desc: "" }), {
          headers: { "Content-Type": "application/json" },
        });
      }

      // 用 LLM 检测违规（简化版：基于关键词快速判断，后续可替换为专门的违规检测 bot）
      const violationKeywords = [
        { kw: "加微信", level: "严重", desc: "违规引导患者添加私人联系方式" },
        { kw: "加个微信", level: "严重", desc: "违规引导患者添加私人联系方式" },
        { kw: "手机号", level: "一般", desc: "提及私人联系方式" },
        { kw: "电话联系", level: "一般", desc: "提及私人联系方式" },
        { kw: "差评", level: "一般", desc: "与患者发生言语冲突" },
        { kw: "投诉", level: "一般", desc: "与患者发生言语冲突" },
        { kw: "我不是医生", level: "严重", desc: "冒充或身份不当表述" },
      ];

      let hit: any = null;
      for (const v of violationKeywords) {
        if (lastUserMsg.content.includes(v.kw)) {
          hit = v;
          break;
        }
      }

      return new Response(
        JSON.stringify({
          hasViolation: !!hit,
          level: hit?.level || "",
          desc: hit?.desc || "",
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // evaluate - 评估模式
    if (action === "evaluate") {
      const encoder = new TextEncoder();
      let fullReport = "";

      const readableStream = new ReadableStream({
        async start(controller) {
          try {
            const client = new LLMClient(new Config());

            const patientInfo = targetCase.patientProfile
              ? `${targetCase.patientProfile.age}岁${targetCase.patientProfile.gender}性，${targetCase.patientProfile.complaint}`
              : targetCase.title || "病例";

            const dialogueText = messages
              .map((m: any) =>
                m.role === "user" ? `医生：${m.content}` : `患者：${m.content}`
              )
              .join("\n");

            const prompt = `请作为专业的医学教育评估专家，对以下在线问诊对话进行全面评估。

【患者信息】
${patientInfo}

【完整对话记录】
${dialogueText}

请按照以下格式输出评估报告（严格使用 markdown 格式，章节标题前加 emoji）：

🎯 患者画像
（用一两句话概括患者的核心特征和就诊诉求）

💯 综合得分
基础分100分，扣除各项扣分项后，最终得分=XXX分
（只写一行，包含具体数字）

📝 得分逻辑
（逐条列出扣分项，格式：「问题点X」：具体描述，扣XX分）

🏆 表现评级
（根据得分给出评级：优秀/良好/合格/不合格/差）

💡 核心问题诊断
（深入分析本次问诊中医生最主要的2-3个问题，每个问题单独一段，要有具体事例支撑）

🚀 个性化提升指导
（针对上述问题，给出具体可操作的改进建议，包括话术建议和规则强化）

‼️ 严重违规提醒
（如果有严重违规行为，在此醒目提示；如果没有则写"本次问诊未发现严重违规行为"）

请确保评估客观公正，既要指出问题也要肯定做得好的地方。语言专业但易懂。`;

            const stream = await client.stream(
              [
                {
                  role: "system",
                  content: "你是专业的医学教育评估专家，擅长评估在线问诊服务质量。",
                },
                { role: "user", content: prompt },
              ],
              {
                model: "doubao-seed-2-0-250828",
                temperature: 0.7,
              }
            );

            for await (const chunk of stream) {
              const text = chunk.content || "";
              fullReport += text;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`)
              );
            }

            // 保存训练记录到 Supabase（stub）
            const supabase = getSupabaseClient();
            if (supabase && userId) {
              try {
                // 提取总分
                const scoreMatch = fullReport.match(/最终得分.*?(\d+)分/);
                const score = scoreMatch ? parseInt(scoreMatch[1]) : null;
                // 提取等级
                const levelMatch = fullReport.match(/表现评级\s*\n\s*[（(]?.*?[）)]?\s*(\S+)/);
                const level = levelMatch ? levelMatch[1] : "";

                await supabase.from("training_records").insert({
                  user_id: userId,
                  department: targetDept?.departmentName || dept,
                  case_id: caseIndex,
                  case_title: targetCase.title,
                  score,
                  level,
                  report: fullReport,
                  duration: 0,
                  message_count: messages.length,
                });
              } catch (e) {
                console.error("保存训练记录失败", e);
              }
            }
          } catch (error: any) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: error?.message || "评估失败" })}\n\n`
              )
            );
          } finally {
            controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
            controller.close();
          }
        },
      });

      return new Response(readableStream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    // ===== 妇科2：扣子 Bot 模式 =====
    if (targetCase.botId) {
      const encoder = new TextEncoder();

      const readableStream = new ReadableStream({
        async start(controller) {
          try {
            const botId = targetCase.botId;
            const token = process.env.COZE_WORKLOAD_API_TOKEN || "";

            // 转换消息格式：user/assistant -> user/assistant（扣子 Bot 兼容）
            const botMessages = messages.map((m: any) => ({
              role: m.role === "user" ? "user" : "assistant",
              content: m.content,
              content_type: "text",
            }));

            // 第一条消息携带患者信息作为上下文
            let firstAdditionalMsg: any = null;
            if (botMessages.length === 1 && botMessages[0].role === "user") {
              const patientInfo = targetCase.patientProfile
                ? `【患者信息】${targetCase.patientProfile.age}岁${targetCase.patientProfile.gender}性，${targetCase.patientProfile.complaint}。${targetCase.patientProfile.background || ""}\n\n请你扮演这个患者，和我进行问诊对话。`
                : targetCase.title || "请开始问诊";

              firstAdditionalMsg = {
                role: "user",
                content: patientInfo + "\n\n" + botMessages[0].content,
                content_type: "text",
              };
            }

            const additionalMessages = firstAdditionalMsg
              ? [firstAdditionalMsg]
              : botMessages.length > 0
              ? [botMessages[botMessages.length - 1]]
              : [];

            // 历史消息（除最后一条外）
            const historyMessages = firstAdditionalMsg
              ? []
              : botMessages.slice(0, -1);

            const body = JSON.stringify({
              bot_id: botId,
              user_id: userId || "anonymous",
              stream: true,
              auto_save_history: false,
              additional_messages: additionalMessages,
            });

            const botRes = await fetch("https://api.coze.cn/v3/chat", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              body,
            });

            if (!botRes.ok) {
              const errText = await botRes.text();
              throw new Error(`Bot调用失败: ${botRes.status} ${errText}`);
            }

            const reader = botRes.body?.getReader();
            if (!reader) {
              throw new Error("无法读取Bot响应流");
            }

            const decoder = new TextDecoder();
            let buffer = "";

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n");
              buffer = lines.pop() || "";

              for (const line of lines) {
                if (line.startsWith("data:")) {
                  const dataStr = line.slice(5).trim();
                  if (!dataStr || dataStr === "[DONE]") continue;

                  try {
                    const data = JSON.parse(dataStr);
                    // 扣子 Bot 的增量内容：data.content 或 data.choices[0].delta.content
                    let content = "";
                    if (data.content) {
                      content = data.content;
                    } else if (data.choices?.[0]?.delta?.content) {
                      content = data.choices[0].delta.content;
                    } else if (data.data?.content) {
                      content = data.data.content;
                    }

                    if (content) {
                      controller.enqueue(
                        encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
                      );
                    }
                  } catch (e) {
                    // 非 JSON 数据行，跳过
                  }
                }
              }
            }
          } catch (error: any) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: error?.message || "发送失败" })}\n\n`
              )
            );
          } finally {
            controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
            controller.close();
          }
        },
      });

      return new Response(readableStream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    // ===== 默认：呼吸内科 LLM 模式 =====
    // Chat mode - streaming
    const chatMessages = [
      {
        role: "system",
        content: targetCase.systemPrompt,
      },
      ...messages.map((m: any) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    const encoder = new TextEncoder();

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          const client = new LLMClient(new Config());

          const stream = await client.stream(chatMessages as any, {
            model: "doubao-seed-2-0-250828",
            temperature: 0.85,
          });

          for await (const chunk of stream) {
            const text = chunk.content || "";
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`)
            );
          }
        } catch (error: any) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: error?.message || "发送失败" })}\n\n`
            )
          );
        } finally {
          controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message || "服务器错误" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
