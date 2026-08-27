import { getSupabaseClient } from "@/storage/database/supabase-client";

const DEPT = "dermatology2";

export interface DermSession {
  id: string;
  doctor_name?: string;
  case_type: string;
  status: "in_progress" | "completed";
  start_time: string;
  end_time?: string;
  total_score?: number;
  created_at: string;
}

export interface DermMessage {
  id: string;
  session_id: string;
  role: string;
  content: string;
  image_url?: string;
  is_prescription?: number;
  prescription_data?: Record<string, unknown>;
  timestamp: string;
  created_at: string;
}

export interface DermEvaluation {
  id: string;
  session_id: string;
  score: number;
  breakdown?: unknown;
  deductions?: unknown;
  highlights?: unknown;
  suggestions?: unknown;
  created_at: string;
}

function genId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

async function getSessionRow(sessionId: string) {
  const client = getSupabaseClient();
  const { data } = await client
    .from("dept_sessions")
    .select("*")
    .eq("department", DEPT)
    .eq("session_id", sessionId)
    .single();
  return data as any;
}

function rowToSession(row: any): DermSession {
  const d = row.data || {};
  return {
    id: row.session_id,
    doctor_name: row.doctor_name || "",
    case_type: row.case_id || "",
    status: row.status as "in_progress" | "completed",
    start_time: d.start_time || row.created_at,
    end_time: d.end_time,
    total_score: row.score ?? d.total_score,
    created_at: row.created_at,
  };
}

export const dermStore = {
  async createSession(
    data: Omit<DermSession, "id" | "created_at" | "status"> & { status?: string }
  ): Promise<DermSession> {
    const sessionId = genId("sess");
    const now = new Date().toISOString();
    const client = getSupabaseClient();
    await client.from("dept_sessions").insert({
      department: DEPT,
      session_id: sessionId,
      doctor_name: data.doctor_name || "",
      case_id: data.case_type || "",
      case_name: "",
      status: data.status || "in_progress",
      data: { start_time: data.start_time || now, end_time: data.end_time },
    });
    const row = await getSessionRow(sessionId);
    return rowToSession(row);
  },

  async getSession(id: string): Promise<DermSession | undefined> {
    try {
      const row = await getSessionRow(id);
      if (!row) return undefined;
      return rowToSession(row);
    } catch {
        return undefined;
    }
  },

  async updateSession(id: string, sessionUpdates: Partial<DermSession> & { case_name?: string; image_url?: string; patient_profile?: string }): Promise<DermSession | undefined> {
    const row = await getSessionRow(id);
    if (!row) return undefined;
    const client = getSupabaseClient();
    const existingData = row.data || {};
    const newData = { ...existingData };
    const dbUpdates: any = {};
    if (sessionUpdates.case_type !== undefined) dbUpdates.case_id = sessionUpdates.case_type;
    if (sessionUpdates.case_name !== undefined) dbUpdates.case_name = sessionUpdates.case_name;
    if (sessionUpdates.status !== undefined) dbUpdates.status = sessionUpdates.status;
    if (sessionUpdates.total_score !== undefined) dbUpdates.score = sessionUpdates.total_score;
    if (sessionUpdates.doctor_name !== undefined) dbUpdates.doctor_name = sessionUpdates.doctor_name;
    if (sessionUpdates.start_time !== undefined) newData.start_time = sessionUpdates.start_time;
    if (sessionUpdates.end_time !== undefined) newData.end_time = sessionUpdates.end_time;
    if (sessionUpdates.image_url !== undefined) newData.image_url = sessionUpdates.image_url;
    if (sessionUpdates.patient_profile !== undefined) newData.patient_profile = sessionUpdates.patient_profile;
    dbUpdates.data = newData;
    dbUpdates.updated_at = new Date().toISOString();
    await client.from("dept_sessions").update(dbUpdates).eq("department", DEPT).eq("session_id", id);
    const updatedRow = await getSessionRow(id);
    return rowToSession(updatedRow);
  },

  async listSessions(opts: {
    case_type?: string;
    status?: string;
    sort_by?: string;
    sort_order?: "asc" | "desc";
    page?: number;
    page_size?: number;
  }): Promise<{ data: DermSession[]; total: number }> {
    const client = getSupabaseClient();
    let query = client.from("dept_sessions").select("*", { count: "exact" }).eq("department", DEPT);
    if (opts.case_type) query = query.eq("case_id", opts.case_type);
    if (opts.status) query = query.eq("status", opts.status);
    const sortBy = opts.sort_by || "created_at";
    const order = opts.sort_order === "asc" ? true : false;
    if (sortBy === "total_score") {
      query = query.order("score", { ascending: order });
    } else {
      query = query.order(sortBy === "created_at" ? "created_at" : sortBy, { ascending: order });
    }
    const page = opts.page || 1;
    const pageSize = opts.page_size || 50;
    const start = (page - 1) * pageSize;
    const end = start + pageSize - 1;
    const { data, count } = await query.range(start, end);
    return {
      data: (data || []).map((row: any) => rowToSession(row)),
      total: count || 0,
    };
  },

  async addMessage(
    data: Omit<DermMessage, "id" | "created_at" | "timestamp"> & {
      timestamp?: string;
    }
  ): Promise<DermMessage> {
    const msgId = genId("msg");
    const now = data.timestamp || new Date().toISOString();
    const msg: DermMessage = {
      id: msgId,
      created_at: now,
      timestamp: now,
      ...data,
    };
    const row = await getSessionRow(data.session_id);
    const existingData = row?.data || {};
    const messages = existingData.messages || [];
    messages.push(msg);
    const client = getSupabaseClient();
    await client.from("dept_sessions").update({ data: { ...existingData, messages } }).eq("department", DEPT).eq("session_id", data.session_id);
    return msg;
  },

  async getMessages(sessionId: string): Promise<DermMessage[]> {
    try {
      const row = await getSessionRow(sessionId);
      return row?.data?.messages || [];
    } catch {
      return [];
    }
  },

  async addEvaluation(
    data: Omit<DermEvaluation, "id" | "created_at">
  ): Promise<DermEvaluation> {
    const evalId = genId("eval");
    const now = new Date().toISOString();
    const ev: DermEvaluation = { id: evalId, created_at: now, ...data };
    const row = await getSessionRow(data.session_id);
    const existingData = row?.data || {};
    const client = getSupabaseClient();
    await client.from("dept_sessions").update({
      score: data.score,
      data: { ...existingData, evaluation: ev },
    }).eq("department", DEPT).eq("session_id", data.session_id);
    return ev;
  },

  async getEvaluationBySession(sessionId: string): Promise<DermEvaluation | undefined> {
    try {
      const row = await getSessionRow(sessionId);
      return row?.data?.evaluation;
    } catch {
      return undefined;
    }
  },

  async getStats(): Promise<{
    total_sessions: number;
    completed_sessions: number;
    avg_score: number;
    by_case: Record<string, number>;
  }> {
    const client = getSupabaseClient();
    const { data, count } = await client
      .from("dept_sessions")
      .select("case_id, status, score", { count: "exact" })
      .eq("department", DEPT);
    const rows = data || [];
    const total = count || 0;
    const completed = rows.filter((r: any) => r.status === "completed").length;
    const scores = rows.filter((r: any) => r.score != null).map((r: any) => r.score);
    const avg = scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) : 0;
    const byCase: Record<string, number> = {};
    for (const r of rows) {
      const key = (r as any).case_id || "unknown";
      byCase[key] = (byCase[key] || 0) + 1;
    }
    return {
      total_sessions: total,
      completed_sessions: completed,
      avg_score: avg,
      by_case: byCase,
    };
  },

  async getSessionDetail(id: string): Promise<{
    session?: DermSession;
    messages: DermMessage[];
    evaluation?: DermEvaluation;
  }> {
    try {
      const row = await getSessionRow(id);
      if (!row) return { session: undefined, messages: [], evaluation: undefined };
      const d = row.data || {};
      return {
        session: rowToSession(row),
        messages: d.messages || [],
        evaluation: d.evaluation,
      };
    } catch {
      return { session: undefined, messages: [], evaluation: undefined };
    }
  },
};
