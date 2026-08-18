import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/pediatrics/admin-auth";
import { getSessions, getStats } from "@/lib/pediatrics/session-store";

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const sessions = getSessions();
  const stats = getStats();

  // 按病例分组统计
  const caseMap = new Map<string, { caseId: string; caseName: string; count: number }>();
  for (const s of sessions) {
    if (!caseMap.has(s.caseId)) {
      caseMap.set(s.caseId, { caseId: s.caseId, caseName: s.caseName, count: 0 });
    }
    caseMap.get(s.caseId)!.count++;
  }
  const caseDistribution = Array.from(caseMap.values());

  return NextResponse.json({
    summary: {
      total: stats.total,
      avgScore: stats.avgScore,
      avgInquiry: stats.avgInquiry,
      avgExam: stats.avgExam,
      avgDiagnosis: stats.avgDiagnosis,
      avgDurationMin: stats.avgDurationMin,
      fullFlowRate: stats.fullFlowRate,
    },
    caseDistribution,
  });
}
