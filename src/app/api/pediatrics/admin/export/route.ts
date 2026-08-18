import { NextRequest, NextResponse } from "next/server";
import { getSessions } from "@/lib/pediatrics/session-store";

const ADMIN_TOKEN = "pedia_admin_2024";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("pedia_admin_token")?.value;
  if (token !== ADMIN_TOKEN) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const sessions = getSessions();
  const headers = [
    "医生姓名",
    "病例名称",
    "年龄",
    "性别",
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
    s.age,
    s.gender,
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
}
