import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/pediatrics/admin-auth";
import { getAllSessionsForExport } from "@/lib/pediatrics/session-store";

export async function GET(req: NextRequest) {
  
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  try {
    const sessions = await getAllSessionsForExport();
  const headers = [
    "医生姓名",
    "病例名称",
    "总分",
    "问诊分",
    "体检分",
    "诊断分",
    "总时长(秒)",
    "完成时间",
  ];
  const rows = sessions.map((s) => [
    s.doctorName,
    s.caseName,
    s.finalScore,
    s.inquiryScore,
    s.examScore,
    s.diagnosisScore,
    s.totalTime,
    new Date(s.createdAt).toLocaleString("zh-CN"),
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  return new NextResponse("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=pediatrics-sessions.csv",
    },
  });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[pediatrics/admin/export] 导出失败:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
