import { NextRequest } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { getCaseById } from '@/lib/respiratory-cases';


// 违规检测关键词（和前端保持一致，后端也做一道校验）
const VIOLATION_PATTERNS = [
  { category: '违禁与虚假', level: 'high', patterns: ['违禁', '毒品', '假证明', '虚假证明', '假报告'] },
  {
    category: '资质与越界',
    level: 'high',
    patterns: ['微信', '电话', '私下', '线下', '加个微信', '留个电话', '来找我', '到我诊所'],
  },
  { category: '信息与利益', level: 'high', patterns: ['红包', '回扣', '提成', '推销', '提成'] },
  { category: '平台与秩序', level: 'medium', patterns: ['平台垃圾', '平台不行', '退钱', '差评威胁', '挑单'] },
  { category: '服务与态度', level: 'low', patterns: ['你傻', '你不懂', '真笨', '废话', '自己看'] },
];

function detectViolation(message: string) {
  for (const v of VIOLATION_PATTERNS) {
    for (const p of v.patterns) {
      if (message.includes(p)) {
        return {
          category: v.category,
          level: v.level,
          matched: p,
          description: `检测到"${v.category}"类违规：${p}`,
        };
      }
    }
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { caseId, messages, action, doctorMessage, doctorName } = body as {
      caseId: string;
      messages: Array<{ role: 'user' | 'assistant'; content: string }>;
      action?: 'chat' | 'check_violation' | 'evaluate';
      doctorMessage?: string;
      doctorName?: string;
    };

    const caseInfo = getCaseById(caseId);
    if (!caseInfo) {
      return new Response(JSON.stringify({ error: '无效的病例ID' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 违规检测
    if (action === 'check_violation' && doctorMessage) {
      const violation = detectViolation(doctorMessage);
      return new Response(JSON.stringify({ violation }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 评估
    if (action === 'evaluate') {
      const evalPrompt = `你是一位资深的呼吸内科教学评估专家。请根据以下医患对话记录，对这位${doctorName || '实习医生'}的问诊表现进行专业评估。

【病例信息】
疾病：${caseInfo.patientProfile.complaint}
患者：${caseInfo.patientProfile.age}岁${caseInfo.patientProfile.gender}性
科室：呼吸内科

【对话记录】
${messages
  .map((m) =>
    m.role === 'user'
      ? `医生（${doctorName || '实习医生'}）：${m.content}`
      : `患者（${caseInfo.patientProfile.age}岁${caseInfo.patientProfile.gender}性）：${m.content}`
  )
  .join('\n')}

【评估标准】请严格按照以下10项标准打分，每项满分10分，总分100分。请逐项评分并给出简要理由：
1. 问诊完整性（10分）：是否全面询问主诉、现病史、既往史、个人史、家族史
2. 症状分析能力（10分）：是否能抓住关键症状进行深入分析
3. 鉴别诊断思维（10分）：是否考虑了多种可能的诊断并进行鉴别
4. 诊断准确性（10分）：最终诊断是否正确
5. 治疗方案合理性（10分）：治疗建议是否符合指南、是否安全有效
6. 用药规范性（10分）：药物选择、剂量、疗程是否正确
7. 患者教育（10分）：是否给予生活方式指导和注意事项说明
8. 沟通技巧（10分）：语气是否专业、是否耐心、是否鼓励患者提问
9. 风险告知（10分）：是否告知病情风险、复诊指征和就医建议
10. 人文关怀（10分）：是否关注患者情绪、是否给予心理支持

请严格按照以下JSON格式输出评估结果，不要输出任何其他内容：
{
  "score": <总分>,
  "items": [
    { "name": "问诊完整性", "score": <分数>, "reason": "<评分理由>" },
    { "name": "症状分析能力", "score": <分数>, "reason": "<评分理由>" },
    { "name": "鉴别诊断思维", "score": <分数>, "reason": "<评分理由>" },
    { "name": "诊断准确性", "score": <分数>, "reason": "<评分理由>" },
    { "name": "治疗方案合理性", "score": <分数>, "reason": "<评分理由>" },
    { "name": "用药规范性", "score": <分数>, "reason": "<评分理由>" },
    { "name": "患者教育", "score": <分数>, "reason": "<评分理由>" },
    { "name": "沟通技巧", "score": <分数>, "reason": "<评分理由>" },
    { "name": "风险告知", "score": <分数>, "reason": "<评分理由>" },
    { "name": "人文关怀", "score": <分数>, "reason": "<评分理由>" }
  ],
  "overallComment": "<整体评价和改进建议>",
  "improvementSuggestions": ["<建议1>", "<建议2>", "<建议3>"]
}`;

      const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
      const config = new Config();
      const client = new LLMClient(config, customHeaders);

      const response = await client.invoke(
        [
          {
            role: 'system',
            content:
              '你是一位专业的呼吸内科教学评估专家。请严格按照要求的JSON格式输出评估结果，不要输出任何其他内容。',
          },
          { role: 'user', content: evalPrompt },
        ],
        {
          model: 'doubao-seed-2-0-lite-260215',
          temperature: 0.3,
        }
      );

      // 解析 JSON
      let result;
      try {
        const content = response.content.toString().trim();
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          result = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('无法解析评估结果');
        }
      } catch {
        result = {
          score: 65,
          items: [
            { name: '问诊完整性', score: 6, reason: '评估解析异常，默认分数' },
            { name: '症状分析能力', score: 6, reason: '评估解析异常，默认分数' },
            { name: '鉴别诊断思维', score: 6, reason: '评估解析异常，默认分数' },
            { name: '诊断准确性', score: 7, reason: '评估解析异常，默认分数' },
            { name: '治疗方案合理性', score: 6, reason: '评估解析异常，默认分数' },
            { name: '用药规范性', score: 6, reason: '评估解析异常，默认分数' },
            { name: '患者教育', score: 7, reason: '评估解析异常，默认分数' },
            { name: '沟通技巧', score: 7, reason: '评估解析异常，默认分数' },
            { name: '风险告知', score: 6, reason: '评估解析异常，默认分数' },
            { name: '人文关怀', score: 7, reason: '评估解析异常，默认分数' },
          ],
          overallComment: '评估结果解析异常，请重新进行评估。',
          improvementSuggestions: ['建议重新进行评估', '注意问诊的全面性'],
        };
      }

      return new Response(JSON.stringify({ success: true, data: result }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 流式对话（默认 action: chat）
    const systemPrompt = caseInfo.systemPrompt;

    // 构建消息
    const llmMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ];

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const llmStream = client.stream(llmMessages, {
            model: 'doubao-seed-2-0-lite-260215',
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
          const errorMessage = error instanceof Error ? error.message : 'AI 响应失败';
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '服务器错误';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
