import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { DERM_CASES, type DermCaseInfo } from '@/lib/dermatology-cases';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      caseId,
      messages,
      prescription,
    } = body as {
      caseId: string;
      messages: Array<{ role: 'user' | 'assistant'; content: string }>;
      prescription?: {
        diagnosis: string;
        medication: string;
        dosage: string;
      };
    };

    const caseInfo = DERM_CASES.find((c) => c.id === caseId);
    if (!caseInfo) {
      return NextResponse.json({ error: '无效的病例ID' }, { status: 400 });
    }

    const conversationText = messages
      .map((m) => `${m.role === 'user' ? '医生' : '患者'}：${m.content}`)
      .join('\n');

    const prescriptionText = prescription
      ? `\n处方信息：\n- 诊断：${prescription.diagnosis}\n- 药品：${prescription.medication}\n- 用法用量：${prescription.dosage}`
      : '\n未开具处方';

    const evalPrompt = buildEvalPrompt(caseInfo, conversationText, prescriptionText);

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const response = await client.invoke(
      [
        {
          role: 'system' as const,
          content:
            '你是一位专业的医学教学评估专家。请严格按照要求的JSON格式输出评估结果，不要输出任何其他内容。',
        },
        { role: 'user', content: evalPrompt },
      ],
      {
        model: 'doubao-seed-2-0-lite-260215',
        temperature: 0.3,
      }
    );

    // Parse the JSON response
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
        score: 60,
        breakdown: {
          inquiryTechnique: 12,
          physicalExam: 12,
          diagnosisAccuracy: 12,
          medicationRationality: 12,
          communicationSkill: 12,
        },
        deductions: [{ item: '评估结果解析异常', points: 40 }],
        highlights: ['完成了基本问诊流程'],
        suggestions: ['建议认真学习问诊规范后重新训练'],
      };
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : '评估失败';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

function buildEvalPrompt(
  caseInfo: DermCaseInfo,
  conversationText: string,
  prescriptionText: string
): string {
  return `你是一位资深的皮肤科教学评估专家。请根据以下医患对话记录，对这位实习医生的问诊表现进行专业评估。

【病例信息】
- 疾病：${caseInfo.disease}
- 患者：${caseInfo.patientName}，${caseInfo.patientAge}岁，${caseInfo.patientGender}

【对话记录】
${conversationText}
${prescriptionText}

【评估标准】请严格按照以下维度打分，每项满分20分，总分100分：
1. **问诊技巧**（20分）：是否系统性地询问主诉、现病史、既往史、个人史？是否避免了连续3个以上的快速提问？是否让患者充分表达？
2. **体格检查**（20分）：是否要求查看患处？是否关注皮损的形态特征？是否进行了必要的鉴别诊断相关检查？
3. **诊断准确性**（20分）：诊断是否正确？是否考虑了鉴别诊断？
4. **用药合理性**（20分）：处方药物是否适合该疾病？用法用量是否正确？是否考虑了患者的特殊情况（如年龄、职业等）？
5. **医患沟通**（20分）：是否给予生活建议和护理指导？是否告知随访计划？是否关注患者心理？沟通态度是否专业？

请严格按照以下JSON格式输出评估结果，不要输出其他任何内容：
{
  "score": <总分，整数>,
  "breakdown": {
    "inquiryTechnique": <问诊技巧得分>,
    "physicalExam": <体格检查得分>,
    "diagnosisAccuracy": <诊断准确性得分>,
    "medicationRationality": <用药合理性得分>,
    "communicationSkill": <医患沟通得分>
  },
  "deductions": [
    { "item": "<扣分项描述>", "points": <扣分值> }
  ],
  "highlights": ["<亮点1>", "<亮点2>"],
  "suggestions": ["<改进建议1>", "<改进建议2>"]
}`;
}
