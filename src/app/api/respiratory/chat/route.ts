import { NextRequest } from "next/server";
import { LLMClient, Config, HeaderUtils } from "coze-coding-dev-sdk";
import { departments } from "@/lib/respiratory-cases";

// Stub for supabase (training records not persisted in this deployment)
function getSupabaseClient() {
  return {
    from: (_table: string) => ({
      insert: (_data: unknown) => ({
        select: () => Promise.resolve({ data: null, error: null }),
      }),
    }),
  };
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { caseId, messages, action, doctorName } = body as {
    caseId: string;
    messages: Array<{ role: string; content: string }>;
    action: "chat" | "evaluate" | "check_violation";
    doctorName?: string;
  };

  // Find the case
  let targetCase = null;
  for (const dept of departments) {
    const found = dept.cases.find((c) => c.id === caseId);
    if (found) {
      targetCase = found;
      break;
    }
  }

  if (!targetCase) {
    return new Response(JSON.stringify({ error: "病例不存在" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
  const config = new Config();
  const client = new LLMClient(config, customHeaders);

  if (action === "evaluate") {
    // Generate evaluation report
    const evalMessages = [
      {
        role: "system" as const,
        content: targetCase.systemPrompt + `\n\n## 当前阶段：复盘评估
请基于以上完整对话记录，生成问诊服务质量评估报告。严格按照Output Format中的"最终评估报告"格式输出。
综合得分采用基础分扣除制（100分起扣），需清晰列出每项扣分及分值。
表现评级：85分以上为优秀，60-84分为合格，60分以下为需提升。`,
      },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      {
        role: "user" as const,
        content: "结束问诊，请生成评估报告。",
      },
    ];

    const stream = client.stream(evalMessages, {
      model: "doubao-seed-2-0-lite-260215",
      temperature: 0.3,
    });

    const encoder = new TextEncoder();
    let fullReport = "";
    
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              const content = chunk.content.toString();
              fullReport += content;
              const data = `data: ${JSON.stringify({ content })}\n\n`;
              controller.enqueue(encoder.encode(data));
            }
          }
          
          // Save training record to database
          if (doctorName) {
            try {
              const supabase = getSupabaseClient();
              // Extract score from report
              const scoreMatch = fullReport.match(/综合得分[：:]\s*(\d+)/);
              const score = scoreMatch ? parseInt(scoreMatch[1]) : 0;
              
              // Check for workflow violation
              const workflowViolation = fullReport.includes("诊疗逻辑思维能力差") || 
                                        fullReport.includes("不符合问诊流程标准") ||
                                        fullReport.includes("问诊流程缺失");
              
              // Extract deductions
              const deductions: Array<{ item: string; points: number }> = [];
              const deductionMatches = fullReport.matchAll(/[-•]\s*(.+?)[—\-]\s*(\d+)分/g);
              for (const match of deductionMatches) {
                deductions.push({ item: match[1].trim(), points: parseInt(match[2]) });
              }
              
              // Build detailed messages with timestamps and deduction info
              const detailedMessages = messages.map((m, index) => {
                // Check if this message has a deduction (system message after doctor's message)
                const hasDeduction = m.role === "system" && m.content.includes("违规");
                const deductionItem = hasDeduction 
                  ? (m.content.match(/违规项[：:](.+?)(?:\s*\||\s*扣分)/)?.[1]?.trim() || "违规")
                  : null;
                
                return {
                  role: m.role,
                  content: m.content,
                  timestamp: new Date(Date.now() - (messages.length - index) * 30000).toISOString(),
                  has_deduction: hasDeduction,
                  deduction_item: deductionItem,
                };
              });
              
              // Extract issues summary
              const issuesSummary = deductions.map(d => d.item).join("；") || 
                (workflowViolation ? "诊疗逻辑思维能力差" : "无");
              
              await supabase.from("training_records").insert({
                doctor_name: doctorName,
                case_id: caseId,
                case_title: targetCase.title,
                department: departments.find(d => d.cases.some(c => c.id === caseId))?.name || "",
                score,
                deductions,
                workflow_violation: workflowViolation,
                issues_summary: issuesSummary,
                messages: detailedMessages,
              });
            } catch (dbError) {
              console.error("Failed to save training record:", dbError);
            }
          }
          
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  // Chat mode - streaming
  const chatMessages = [
    {
      role: "system" as const,
      content: targetCase.systemPrompt,
    },
    ...messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  ];

  const stream = client.stream(chatMessages, {
    model: "doubao-seed-2-0-lite-260215",
    temperature: 0.7,
  });

  const encoder = new TextEncoder();
  let fullContent = "";
  
  const readableStream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (chunk.content) {
            const contentStr = chunk.content.toString();
            fullContent += contentStr;
            const data = `data: ${JSON.stringify({ content: contentStr })}\n\n`;
            controller.enqueue(encoder.encode(data));
          }
        }
        
        // Check if AI generated an evaluation report and save the record
        if (fullContent.includes("问诊服务质量评估报告") || fullContent.includes("综合得分")) {
          try {
            const supabase = getSupabaseClient();
            
            // Extract score from the evaluation report
            const scoreMatch = fullContent.match(/综合得分[：:]\s*(\d+)/);
            const score = scoreMatch ? parseInt(scoreMatch[1]) : 100;
            
            // Extract deductions
            const deductionMatches = fullContent.match(/扣分[：:]\s*(.+?)(?=\n|$)/g) || [];
            const deductions = deductionMatches.map(d => {
              const itemMatch = d.match(/扣分[：:]\s*(.+?)(?:\s*[-—]\s*(\d+)\s*分)?/);
              return {
                item: itemMatch?.[1]?.trim() || "违规",
                points: parseInt(itemMatch?.[2] || "0"),
              };
            }).filter(d => d.points > 0);
            
            // Check for workflow violation
            const workflowViolation = fullContent.includes("诊疗逻辑思维能力差");
            
            // Build detailed messages
            const detailedMessages = messages.map((m, index) => {
              const hasDeduction = m.role === "assistant" && 
                (m.content.includes("违规项") || m.content.includes("扣分"));
              const deductionItem = hasDeduction 
                ? (m.content.match(/违规项[：:](.+?)(?:\s*\||\s*扣分)/)?.[1]?.trim() || "违规")
                : null;
              
              return {
                role: m.role,
                content: m.content,
                timestamp: new Date(Date.now() - (messages.length - index) * 30000).toISOString(),
                has_deduction: hasDeduction,
                deduction_item: deductionItem,
              };
            });
            
            // Extract issues summary
            const issuesSummary = deductions.map(d => d.item).join("；") || 
              (workflowViolation ? "诊疗逻辑思维能力差" : "无");
            
            await supabase.from("training_records").insert({
              doctor_name: doctorName,
              case_id: caseId,
              case_title: targetCase.title,
              department: departments.find(d => d.cases.some(c => c.id === caseId))?.name || "",
              score,
              deductions,
              workflow_violation: workflowViolation,
              issues_summary: issuesSummary,
              messages: detailedMessages,
            });
          } catch (dbError) {
            console.error("Failed to save training record:", dbError);
          }
        }
        
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (error) {
        console.error("Stream error:", error);
        controller.error(error);
      }
    },
  });

  return new Response(readableStream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
