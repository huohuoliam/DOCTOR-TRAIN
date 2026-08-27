/**
 * 训练记录持久化：Supabase dept_sessions 表（department = "gastroenterology"）
 * 核心字段映射到表列，扩展数据存入 data JSONB 字段。
 */
import { getSupabaseClient } from "@/storage/database/supabase-client";

const DEPT = "gastroenterology";

export type ConsultBubbleRecord = {
  role: 'doctor' | 'patient' | 'system' | 'violation' | 'report' | 'hint';
  content: string;
  timestamp?: string;
  createdAt: string;
};

export type DeductionRecord = {
  ruleId: string;
  title: string;
  score: number;
  quote?: string;
  turn?: number;
};

export type TrainingRecord = {
  id: string;
  createdAt: string;
  finishedAt: string;
  doctorName: string;
  caseId: string;
  caseTitle: string;
  patientName: string;
  disease: string;
  ageGender: string;
  processScore?: number;
  qualityScore?: number;
  totalScore?: number;
  vetoTriggered?: boolean;
  processLevel?: string;
  qualityLevel?: string;
  completedSteps: string[];
  missedSteps: string[];
  deductions: DeductionRecord[];
  bubbles: ConsultBubbleRecord[];
  report?: unknown;
  specialty?: string;
  evaluationStatus?: 'pending' | 'evaluated';
  evaluation?: { comment: string; summary: string; result: 'pass' | 'fail' };
};

function rowToRecord(row: any): TrainingRecord {
  const d = row.data || {};
  return {
    id: row.session_id,
    createdAt: row.created_at,
    finishedAt: d.finishedAt || row.updated_at || row.created_at,
    doctorName: row.doctor_name || '',
    caseId: row.case_id || '',
    caseTitle: row.case_name || '',
    patientName: d.patientName || '',
    disease: d.disease || '',
    ageGender: d.ageGender || '',
    processScore: d.processScore,
    qualityScore: d.qualityScore,
    totalScore: row.score ?? d.totalScore,
    vetoTriggered: d.vetoTriggered,
    processLevel: d.processLevel,
    qualityLevel: d.qualityLevel,
    completedSteps: d.completedSteps || [],
    missedSteps: d.missedSteps || [],
    deductions: d.deductions || [],
    bubbles: d.bubbles || [],
    report: d.report,
    specialty: d.specialty || 'digestive',
    evaluationStatus: d.evaluationStatus || 'pending',
    evaluation: d.evaluation,
  };
}

function recordToRowData(record: TrainingRecord) {
  return {
    department: DEPT,
    session_id: record.id,
    doctor_name: record.doctorName,
    case_id: record.caseId,
    case_name: record.caseTitle,
    status: 'completed' as const,
    score: record.totalScore ?? null,
    data: {
      finishedAt: record.finishedAt,
      patientName: record.patientName,
      disease: record.disease,
      ageGender: record.ageGender,
      processScore: record.processScore,
      qualityScore: record.qualityScore,
      vetoTriggered: record.vetoTriggered,
      processLevel: record.processLevel,
      qualityLevel: record.qualityLevel,
      completedSteps: record.completedSteps,
      missedSteps: record.missedSteps,
      deductions: record.deductions,
      bubbles: record.bubbles,
      report: record.report,
      specialty: record.specialty,
      evaluationStatus: record.evaluationStatus,
      evaluation: record.evaluation,
    },
  };
}

export async function loadRecords(): Promise<TrainingRecord[]> {
  const client = getSupabaseClient();
  const { data } = await client
    .from("dept_sessions")
    .select("*")
    .eq("department", DEPT)
    .order("created_at", { ascending: false });
  return (data || []).map((row: any) => rowToRecord(row));
}

export async function appendRecord(record: TrainingRecord): Promise<void> {
  const client = getSupabaseClient();
  const rowData = recordToRowData(record);
  await client.from("dept_sessions").insert(rowData);
}

export async function clearRecords(): Promise<void> {
  const client = getSupabaseClient();
  await client.from("dept_sessions").delete().eq("department", DEPT);
}

export async function updateRecord(
  id: string,
  updates: Partial<Pick<TrainingRecord, 'evaluationStatus' | 'evaluation'>>,
): Promise<void> {
  const client = getSupabaseClient();
  const { data: row } = await client
    .from("dept_sessions")
    .select("*")
    .eq("department", DEPT)
    .eq("session_id", id)
    .single();
  if (!row) throw new Error('记录不存在');
  const existingData = row.data || {};
  const newData = { ...existingData };
  if (updates.evaluationStatus !== undefined) newData.evaluationStatus = updates.evaluationStatus;
  if (updates.evaluation !== undefined) newData.evaluation = updates.evaluation;
  await client
    .from("dept_sessions")
    .update({ data: newData, updated_at: new Date().toISOString() })
    .eq("department", DEPT)
    .eq("session_id", id);
}

export function toCsv(records: TrainingRecord[]): string {
  const headers = [
    'id',
    'createdAt',
    'finishedAt',
    'doctorName',
    'caseId',
    'patientName',
    'disease',
    'ageGender',
    'processScore',
    'qualityScore',
    'totalScore',
    'vetoTriggered',
    'processLevel',
    'qualityLevel',
    'completedSteps',
    'missedSteps',
    'deductionCount',
    'deductionSummary',
    'bubbleCount',
  ];
  const rows = records.map((r) => [
    r.id,
    r.createdAt,
    r.finishedAt,
    r.doctorName,
    r.caseId,
    r.patientName,
    r.disease,
    r.ageGender,
    r.processScore ?? '',
    r.qualityScore ?? '',
    r.totalScore ?? '',
    r.vetoTriggered ? 'true' : 'false',
    r.processLevel ?? '',
    r.qualityLevel ?? '',
    (r.completedSteps ?? []).join(' | '),
    (r.missedSteps ?? []).join(' | '),
    (r.deductions ?? []).length,
    (r.deductions ?? []).map((d) => `${d.title}(-${d.score})`).join(' | '),
    (r.bubbles ?? []).length,
  ]);
  const escape = (v: unknown): string => {
    const s = String(v ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  return [headers.join(','), ...rows.map((row) => row.map(escape).join(','))].join('\n');
}
