// 儿科技能训练 - Supabase 存储
// 使用 Supabase Postgres 持久化会话数据，支持多进程/多用户共享

import { getSupabaseClient } from "@/storage/database/supabase-client";

export interface PediaSession {
  id: string;
  doctorName: string;
  doctorTag?: string;
  caseId: string;
  caseName: string;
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

// Supabase 行类型（与 pedia_training_sessions 表对应）
interface PediaSessionRow {
  id: number;
  session_id: string;
  doctor_name: string;
  doctor_tag: string | null;
  case_id: string;
  case_name: string;
  total_time: number;
  final_score: number;
  inquiry_score: number;
  exam_score: number;
  diagnosis_score: number;
  detected_diagnosis: string | null;
  prescriptions: Array<{ diagnosis: string; drugName: string; usage: string }>;
  lab_orders: Array<{ diagnosis: string; items: string[] }>;
  hidden_clue_hits: number;
  hidden_clue_total: number;
  stages_completed: {
    inquiry: boolean;
    diagnosis: boolean;
    medication: boolean;
    lifestyle: boolean;
    closing: boolean;
  };
  messages: Array<{ role: string; content: string; time?: string; type?: string }>;
  created_at: string;
}

// 将 DB 行转换为业务对象
function rowToSession(row: PediaSessionRow): PediaSession {
  return {
    id: row.session_id,
    doctorName: row.doctor_name,
    doctorTag: row.doctor_tag || undefined,
    caseId: row.case_id,
    caseName: row.case_name,
    totalTime: row.total_time,
    finalScore: row.final_score,
    inquiryScore: row.inquiry_score,
    examScore: row.exam_score,
    diagnosisScore: row.diagnosis_score,
    detectedDiagnosis: row.detected_diagnosis || "",
    prescriptions: row.prescriptions || [],
    labOrders: row.lab_orders || [],
    hiddenClueHits: row.hidden_clue_hits,
    hiddenClueTotal: row.hidden_clue_total,
    stagesCompleted: row.stages_completed || {
      inquiry: false,
      diagnosis: false,
      medication: false,
      lifestyle: false,
      closing: false,
    },
    messages: row.messages || [],
    createdAt: new Date(row.created_at).getTime(),
  };
}

// 将业务对象转换为 DB 行
function sessionToRow(session: PediaSession) {
  return {
    session_id: session.id,
    doctor_name: session.doctorName,
    doctor_tag: session.doctorTag || null,
    case_id: session.caseId,
    case_name: session.caseName,
    total_time: session.totalTime,
    final_score: session.finalScore,
    inquiry_score: session.inquiryScore,
    exam_score: session.examScore,
    diagnosis_score: session.diagnosisScore,
    detected_diagnosis: session.detectedDiagnosis || null,
    prescriptions: session.prescriptions,
    lab_orders: session.labOrders,
    hidden_clue_hits: session.hiddenClueHits,
    hidden_clue_total: session.hiddenClueTotal,
    stages_completed: session.stagesCompleted,
    messages: session.messages,
  };
}

export async function addSession(session: PediaSession): Promise<void> {
  const client = getSupabaseClient();
  const row = sessionToRow(session);
  const { error } = await client.from("pedia_training_sessions").insert(row);
  if (error) {
    throw new Error(`保存会话失败: ${error.message}`);
  }
}

export async function getSessions(
  page: number = 1,
  size: number = 20
): Promise<{ rows: PediaSession[]; total: number; page: number; size: number }> {
  const client = getSupabaseClient();

  const [{ count, error: countError }, { data, error: dataError }] = await Promise.all([
    client
      .from("pedia_training_sessions")
      .select("*", { count: "exact", head: true }),
    client
      .from("pedia_training_sessions")
      .select("*")
      .order("created_at", { ascending: false })
      .range((page - 1) * size, page * size - 1),
  ]);

  if (countError) throw new Error(`查询总数失败: ${countError.message}`);
  if (dataError) throw new Error(`查询列表失败: ${dataError.message}`);

  return {
    rows: (data as PediaSessionRow[]).map(rowToSession),
    total: count || 0,
    page,
    size,
  };
}

export async function getSessionById(id: string): Promise<PediaSession | undefined> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("pedia_training_sessions")
    .select("*")
    .eq("session_id", id)
    .maybeSingle();

  if (error) throw new Error(`查询会话失败: ${error.message}`);
  if (!data) return undefined;
  return rowToSession(data as PediaSessionRow);
}

export async function getStats(): Promise<{
  total: number;
  avgScore: number;
  avgInquiry: number;
  avgExam: number;
  avgDiagnosis: number;
  avgDurationMin: number;
  fullFlowRate: number;
  caseDistribution: Array<{ caseId: string; caseName: string; count: number }>;
}> {
  const client = getSupabaseClient();
  const { data, error, count } = await client
    .from("pedia_training_sessions")
    .select(
      "final_score, inquiry_score, exam_score, diagnosis_score, total_time, stages_completed, case_id, case_name",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) throw new Error(`统计查询失败: ${error.message}`);

  const total = count || 0;
  if (total === 0) {
    return {
      total: 0,
      avgScore: 0,
      avgInquiry: 0,
      avgExam: 0,
      avgDiagnosis: 0,
      avgDurationMin: 0,
      fullFlowRate: 0,
      caseDistribution: [],
    };
  }

  const rows = data as Array<{
    final_score: number;
    inquiry_score: number;
    exam_score: number;
    diagnosis_score: number;
    total_time: number;
    stages_completed: { inquiry: boolean; diagnosis: boolean; medication: boolean; lifestyle: boolean; closing: boolean };
    case_id: string;
    case_name: string;
  }>;

  const avgScore = Math.round(rows.reduce((sum, r) => sum + (r.final_score || 0), 0) / total);
  const avgInquiry = Math.round(rows.reduce((sum, r) => sum + (r.inquiry_score || 0), 0) / total);
  const avgExam = Math.round(rows.reduce((sum, r) => sum + (r.exam_score || 0), 0) / total);
  const avgDiagnosis = Math.round(rows.reduce((sum, r) => sum + (r.diagnosis_score || 0), 0) / total);
  const avgDurationMin = Math.round(rows.reduce((sum, r) => sum + (r.total_time || 0), 0) / total / 60);

  // 全流程走完比例
  const fullFlowCount = rows.filter((r) => {
    const st = r.stages_completed;
    return st && st.inquiry && st.diagnosis && st.medication && st.lifestyle && st.closing;
  }).length;
  const fullFlowRate = Math.round((fullFlowCount / total) * 100);

  // 病例分布
  const caseMap = new Map<string, { caseId: string; caseName: string; count: number }>();
  for (const r of rows) {
    if (!r.case_id) continue;
    const key = r.case_id;
    if (!caseMap.has(key)) {
      caseMap.set(key, { caseId: r.case_id, caseName: r.case_name || r.case_id, count: 0 });
    }
    caseMap.get(key)!.count++;
  }
  const caseDistribution = Array.from(caseMap.values()).sort((a, b) => b.count - a.count);

  return { total, avgScore, avgInquiry, avgExam, avgDiagnosis, avgDurationMin, fullFlowRate, caseDistribution };
}

// 导出所有会话（用于 CSV 导出）
export async function getAllSessionsForExport(): Promise<PediaSession[]> {
  const client = getSupabaseClient();
  const all: PediaSession[] = [];
  let page = 0;
  const pageSize = 500;

  while (true) {
    const { data, error } = await client
      .from("pedia_training_sessions")
      .select("*")
      .order("created_at", { ascending: false })
      .range(page * pageSize, (page + 1) * pageSize - 1);

    if (error) throw new Error(`导出查询失败: ${error.message}`);
    if (!data?.length) break;

    all.push(...(data as PediaSessionRow[]).map(rowToSession));
    if (data.length < pageSize) break;
    page++;
  }

  return all;
}
