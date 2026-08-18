// 内存存储（临时实现，后续接入运营后台再替换）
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

const sessions = new Map<string, DermSession>();
const messagesMap = new Map<string, DermMessage[]>();
const evaluations = new Map<string, DermEvaluation>();

function genId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const dermStore = {
  createSession(
    data: Omit<DermSession, "id" | "created_at" | "status"> & { status?: string }
  ): DermSession {
    const id = genId("sess");
    const now = new Date().toISOString();
    const session: DermSession = {
      id,
      created_at: now,
      status: "in_progress",
      ...data,
    } as DermSession;
    sessions.set(id, session);
    messagesMap.set(id, []);
    return session;
  },

  getSession(id: string): DermSession | undefined {
    return sessions.get(id);
  },

  updateSession(id: string, updates: Partial<DermSession>): DermSession | undefined {
    const s = sessions.get(id);
    if (!s) return undefined;
    const updated = { ...s, ...updates };
    sessions.set(id, updated);
    return updated;
  },

  listSessions(opts: {
    case_type?: string;
    status?: string;
    sort_by?: string;
    sort_order?: "asc" | "desc";
    page?: number;
    page_size?: number;
  }): { data: DermSession[]; total: number } {
    let list = Array.from(sessions.values());
    if (opts.case_type) list = list.filter((s) => s.case_type === opts.case_type);
    if (opts.status) list = list.filter((s) => s.status === opts.status);
    const sortBy = (opts.sort_by || "created_at") as keyof DermSession;
    const order = opts.sort_order === "asc" ? 1 : -1;
    list.sort((a, b) => {
      const va = a[sortBy] ?? "";
      const vb = b[sortBy] ?? "";
      return va > vb ? order : va < vb ? -order : 0;
    });
    const total = list.length;
    const page = opts.page || 1;
    const pageSize = opts.page_size || 50;
    const start = (page - 1) * pageSize;
    return { data: list.slice(start, start + pageSize), total };
  },

  addMessage(
    data: Omit<DermMessage, "id" | "created_at" | "timestamp"> & {
      timestamp?: string;
    }
  ): DermMessage {
    const id = genId("msg");
    const now = data.timestamp || new Date().toISOString();
    const msg: DermMessage = {
      id,
      created_at: now,
      timestamp: now,
      ...data,
    };
    const arr = messagesMap.get(data.session_id) || [];
    arr.push(msg);
    messagesMap.set(data.session_id, arr);
    return msg;
  },

  getMessages(sessionId: string): DermMessage[] {
    return messagesMap.get(sessionId) || [];
  },

  addEvaluation(
    data: Omit<DermEvaluation, "id" | "created_at">
  ): DermEvaluation {
    const id = genId("eval");
    const now = new Date().toISOString();
    const ev: DermEvaluation = { id, created_at: now, ...data };
    evaluations.set(id, ev);
    return ev;
  },

  getEvaluationBySession(sessionId: string): DermEvaluation | undefined {
    return Array.from(evaluations.values()).find(
      (e) => e.session_id === sessionId
    );
  },

  getStats(): {
    total_sessions: number;
    completed_sessions: number;
    avg_score: number;
    by_case: Record<string, number>;
  } {
    const total = sessions.size;
    const completed = Array.from(sessions.values()).filter(
      (s) => s.status === "completed"
    ).length;
    const scores = Array.from(sessions.values())
      .filter((s) => s.total_score != null)
      .map((s) => s.total_score as number);
    const avg =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;
    const byCase: Record<string, number> = {};
    for (const s of sessions.values()) {
      byCase[s.case_type] = (byCase[s.case_type] || 0) + 1;
    }
    return {
      total_sessions: total,
      completed_sessions: completed,
      avg_score: avg,
      by_case: byCase,
    };
  },

  getSessionDetail(id: string): {
    session?: DermSession;
    messages: DermMessage[];
    evaluation?: DermEvaluation;
  } {
    return {
      session: sessions.get(id),
      messages: messagesMap.get(id) || [],
      evaluation: Array.from(evaluations.values()).find(
        (e) => e.session_id === id
      ),
    };
  },
};
