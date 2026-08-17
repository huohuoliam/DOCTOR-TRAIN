// 前端 LLM 调用封装
// 负责把当前病例和对话历史发到 /api/parent-reply，由服务端调用 doubao 模型生成家长应答。
// 失败时抛错，交由调用方走本地关键词兜底。

import type { CaseRecord, ChatMessage } from './types';

export interface AskParentResult {
  reply: string;
  model?: string;
}

/**
 * 请求 LLM 生成家长回复。
 * @param caseRecord 当前病例（会连同病史、隐藏线索、体格所见等作为 system prompt 上下文）
 * @param messages 完整对话消息序列（只筛选 doctor/parent 两类，保持医生问 → 家长答顺序）
 * @param question 医生最新提问
 * @param signal AbortController.signal，用于超时/取消
 */
export async function askParent(
  caseRecord: CaseRecord,
  messages: ChatMessage[],
  question: string,
  signal?: AbortSignal,
): Promise<AskParentResult> {
  // 过滤系统提示，只保留医生/家长的多轮上下文（不含刚刚正在问的那一条）
  const history = messages
    .filter(m => m.role === 'doctor' || m.role === 'parent')
    .map(m => ({ role: m.role as 'doctor' | 'parent', text: m.text }));

  const res = await fetch('/api/pediatrics/parent-reply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      caseRecord,
      history,
      question,
    }),
    signal,
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`parent-reply HTTP ${res.status} ${detail}`);
  }
  const data = (await res.json()) as { reply?: string; model?: string; error?: string };
  if (!data.reply) {
    throw new Error(data.error ?? 'parent-reply 返回为空');
  }
  return { reply: data.reply, model: data.model };
}
