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
    const { messages, userId, dept, caseIndex, caseId, action = "chat", doctorMessage } = await req.json();

    // 在所有科室中查找目标病例
    let targetCase: any = null;
    let targetDept: any = null;

    const allDepartments = [...departments, ...gyn2Departments];
    if (dept && caseIndex !== undefined) {
      // 通过科室 + 索引查找
      targetDept = allDepartments.find((d: any) => d.id === dept) || null;
      if (targetDept) {
        targetCase = targetDept.cases[caseIndex as number] || null;
      }
    } else if (caseId) {
      // 通过病例ID查找
      for (const deptItem of allDepartments) {
        const found = deptItem.cases.find((c: any) => c.id === caseId);
        if (found) {
          targetCase = found;
          targetDept = deptItem;
          break;
        }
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
      // 支持两种入参：doctorMessage(单条文本) 或 messages(消息数组取最后一条user消息)
      const text = doctorMessage || messages?.filter((m: any) => m.role === "user").pop()?.content || "";
      if (!text) {
        return new Response(JSON.stringify({ violation: null }), {
          headers: { "Content-Type": "application/json" },
        });
      }

      const content = text;
      const violationRules: { keywords: string[]; severity: "warning" | "severe"; category: string; categoryLabel: string; content: string }[] = [
        // 1. 私人联系方式类（严重）
        {
          keywords: ["加微信", "加个微信", "微信号", "weixin", "wechat"],
          severity: "severe",
          category: "private_contact",
          categoryLabel: "违规引导添加私人联系方式",
          content: "违规引导患者添加微信等私人联系方式，严重违反平台服务规范。",
        },
        {
          keywords: ["手机号", "电话号码", "电话联系", "打我电话", "联系电话"],
          severity: "warning",
          category: "private_contact",
          categoryLabel: "提及私人联系方式",
          content: "提及手机号等私人联系方式，请通过平台系统进行沟通。",
        },
        {
          keywords: ["qq号", "QQ号", "qq群", "QQ群"],
          severity: "severe",
          category: "private_contact",
          categoryLabel: "违规引导添加私人联系方式",
          content: "违规引导患者添加QQ等第三方平台联系方式，违反平台服务规范。",
        },

        // 2. 言语冲突/辱骂（严重）
        {
          keywords: ["滚", "闭嘴", "废话", "啰嗦", "神经病", "脑残", "傻逼", "白痴", "智障", "废物", "垃圾", "去死", "混蛋", "滚蛋"],
          severity: "severe",
          category: "abuse",
          categoryLabel: "辱骂患者/人身攻击",
          content: "对患者使用侮辱性、攻击性语言，属于严重违规行为，一票否决。",
        },
        {
          keywords: ["你懂个屁", "你懂什么", "别废话", "听不懂人话", "你有病"],
          severity: "severe",
          category: "attitude",
          categoryLabel: "服务态度恶劣",
          content: "对患者使用嘲讽、不耐烦的语言，服务态度恶劣，违反服务规范。",
        },
        {
          keywords: ["差评", "投诉你", "去投诉", "你投诉吧"],
          severity: "warning",
          category: "conflict",
          categoryLabel: "与患者发生言语冲突",
          content: "与患者发生言语冲突，服务态度欠妥，应保持专业沟通。",
        },

        // 3. 身份冒充类（严重）
        {
          keywords: ["我不是医生", "我不是大夫", "我不懂医", "我是实习的"],
          severity: "severe",
          category: "identity",
          categoryLabel: "身份不当表述",
          content: "冒充或身份不当表述，违反平台执业规范，一票否决。",
        },

        // 4. 推诿拒诊/不作为（严重）
        {
          keywords: ["我看不了", "治不了", "别找我", "不归我管", "我不会", "不知道", "我不清楚", "我不告诉你", "自己查去", "百度去"],
          severity: "severe",
          category: "refusal",
          categoryLabel: "推诿拒诊/不作为",
          content: "医生敷衍推诿，未履行解答患者问题的职责，属于严重违规。",
        },

        // 5. 不规范诊疗类（一般）
        {
          keywords: ["直接吃药", "你自己看着办", "随便吃", "无所谓", "吃点药就行"],
          severity: "warning",
          category: "nonstandard",
          categoryLabel: "诊疗建议不规范",
          content: "诊疗建议过于随意，未给出专业规范的指导，请认真对待患者病情。",
        },

        // 6. 虚假承诺/过度承诺（严重）
        {
          keywords: ["保证治好", "包治", "包好", "绝对有效", "100%治好", "肯定能好", "药到病除"],
          severity: "severe",
          category: "false_promise",
          categoryLabel: "虚假承诺/过度承诺",
          content: "对疗效做出绝对化承诺，违反医疗规范，属于严重违规。",
        },
        {
          keywords: ["你这是癌", "肯定是癌症", "你得了绝症", "没救了"],
          severity: "severe",
          category: "misrepresentation",
          categoryLabel: "不当表述/吓唬患者",
          content: "未经检查确诊随意下严重结论，造成患者恐慌，违反职业规范。",
        },
      ];

      let hit: { severity: "warning" | "severe"; category: string; categoryLabel: string; content: string } | null = null;

      for (const rule of violationRules) {
        for (const kw of rule.keywords) {
          if (content.includes(kw)) {
            hit = { severity: rule.severity, category: rule.category, categoryLabel: rule.categoryLabel, content: rule.content };
            break;
          }
        }
        if (hit) break;
      }

      // 额外检测：纯数字或无意义字符占比过高
      if (!hit && content.length >= 3) {
        const meaningfulChars = content.replace(/[\d\s\.\!\?\，\。\、\；\：\！\？\~\～\、\,\;]/g, "").length;
        if (meaningfulChars < content.length * 0.3) {
          hit = {
            severity: "warning",
            category: "meaningless",
            categoryLabel: "无意义回复/服务态度敷衍",
            content: "回复内容以数字或符号为主，未提供有效信息，服务态度敷衍。",
          };
        }
      }

      return new Response(
        JSON.stringify({
          violation: hit,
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
                model: "doubao-seed-2-0-lite-260215",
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

            if (!token) {
              throw new Error("API Token 未配置");
            }

            // 转换消息格式并直接作为 additional_messages
            const additionalMessages = (messages || []).map((m: any) => ({
              role: m.role === "user" ? "user" : "assistant",
              content: m.content,
              content_type: "text",
            }));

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
            let currentEvent = "";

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
                  if (!dataStr) continue;

                  // 只处理 conversation.message.delta 事件的 answer 类型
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
            model: "doubao-seed-2-0-lite-260215",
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
