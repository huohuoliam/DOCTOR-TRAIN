// Chat message types and utilities

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  timestamp: number;
  isStreaming?: boolean;
  isPrescription?: boolean;
  prescription?: {
    diagnosis: string;
    medication: string;
    dosage: string;
  };
}

export interface EvaluationResult {
  score: number;
  breakdown: {
    inquiryTechnique: number;
    physicalExam: number;
    diagnosisAccuracy: number;
    medicationRationality: number;
    communicationSkill: number;
  };
  deductions: Array<{ item: string; points: number }>;
  highlights: string[];
  suggestions: string[];
}

export function generateId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatFullTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
