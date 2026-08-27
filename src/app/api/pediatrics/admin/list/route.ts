import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/pediatrics/admin-auth";
import { getSessions } from "@/lib/pediatrics/session-store";

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const searchParams = req.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") || "1", 10);
  const size = parseInt(searchParams.get("size") || "20", 10);
  const caseId = searchParams.get("caseId") || "";

  try {
    const result = await getSessions(page, size * 5); // 多取一些，过滤后再分页

    let sessions = result.rows;
    if (caseId) {
      sessions = sessions.filter((s) => s.caseId === caseId);
    }

    const total = sessions.length;
    const start = (page - 1) * size;
    const rows = sessions.slice(start, start + size).map((s) => ({
      id: s.id,
      case_name: s.caseName,
      doctor_tag: s.doctorName,
      final_score: s.finalScore,
      inquiry_score: s.inquiryScore,
      exam_score: s.examScore,
      diagnosis_score: s.diagnosisScore,
      duration_sec: s.totalTime,
      ended_at: new Date(s.createdAt + s.totalTime * 1000).toISOString(),
    }));

    return NextResponse.json({ rows, total, page, size });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[pediatrics/admin/list] 查询失败:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
