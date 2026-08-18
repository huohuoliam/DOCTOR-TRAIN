// 儿科技能训练 - 内存存储
// 服务端内存维护会话列表，供后台页面查询使用

export interface PediaSession {
  id: string;
  doctorName: string;
  doctorId?: string;
  caseId: string;
  caseName: string;
  age: string;
  gender: string;
  totalTime: number;
  finalScore: number;
  inquiryScore: number;
  examScore: number;
  diagnosisScore: number;
  detectedDiagnosis: string;
  prescriptions: Array<{ diagnosis: string; drugName: string; usage: string }>;
  labOrders: Array<{ diagnosis: string; items: string[] }>;
  hiddenClueHits: number;
  hiddenClueTotal: number;
  stagesCompleted: {
    inquiry: boolean;
    diagnosis: boolean;
    medication: boolean;
    lifestyle: boolean;
    closing: boolean;
  };
  messages: Array<{
    role: string;
    content: string;
    time?: string;
    type?: string;
  }>;
  createdAt: number;
}

let sessions: PediaSession[] = [];

export function addSession(session: PediaSession) {
  sessions.unshift(session);
  // 最多保留 500 条
  if (sessions.length > 500) {
    sessions = sessions.slice(0, 500);
  }
}

export function getSessions() {
  return sessions;
}

export function getSessionById(id: string) {
  return sessions.find((s) => s.id === id);
}

export function getStats() {
  const total = sessions.length;
  if (total === 0) {
    return { total, avgScore: 0, avgInquiry: 0, avgExam: 0, avgDiagnosis: 0, avgDurationMin: 0, fullFlowRate: 0 };
  }
  const avgScore = Math.round(
    sessions.reduce((sum, s) => sum + (s.finalScore || 0), 0) / total
  );
  const avgInquiry = Math.round(
    sessions.reduce((sum, s) => sum + (s.inquiryScore || 0), 0) / total
  );
  const avgExam = Math.round(
    sessions.reduce((sum, s) => sum + (s.examScore || 0), 0) / total
  );
  const avgDiagnosis = Math.round(
    sessions.reduce((sum, s) => sum + (s.diagnosisScore || 0), 0) / total
  );
  // 平均时长（分钟）
  const avgDurationMin = Math.round(
    sessions.reduce((sum, s) => sum + (s.totalTime || 0), 0) / total / 60
  );
  // 全流程走完比例（5 个阶段全部完成）
  const fullFlowCount = sessions.filter((s) => {
    const st = s.stagesCompleted;
    return st && st.inquiry && st.diagnosis && st.medication && st.lifestyle && st.closing;
  }).length;
  const fullFlowRate = Math.round((fullFlowCount / total) * 100);
  return { total, avgScore, avgInquiry, avgExam, avgDiagnosis, avgDurationMin, fullFlowRate };
}
