import { NextRequest, NextResponse } from "next/server";
import { getSessions } from "@/lib/pediatrics/session-store";

const ADMIN_TOKEN = "pedia_admin_2024";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("pedia_admin_token")?.value;
  if (token !== ADMIN_TOKEN) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const sessions = getSessions();
  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get("page") || "1", 10);
  const pageSize = parseInt(url.searchParams.get("pageSize") || "20", 10);
  const doctorName = url.searchParams.get("doctorName") || "";
  const caseType = url.searchParams.get("caseType") || "";

  let filtered = [...sessions];
  if (doctorName) {
    filtered = filtered.filter((s) =>
      s.doctorName.includes(decodeURIComponent(doctorName))
    );
  }
  if (caseType) {
    filtered = filtered.filter((s) => s.caseName.includes(decodeURIComponent(caseType)));
  }

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize).map((s) => ({
    id: s.id,
    doctorName: s.doctorName,
    caseName: s.caseName,
    age: s.age,
    gender: s.gender,
    finalScore: s.finalScore,
    inquiryScore: s.inquiryScore,
    examScore: s.examScore,
    diagnosisScore: s.diagnosisScore,
    totalTime: s.totalTime,
    createdAt: s.createdAt,
  }));

  return NextResponse.json({
    success: true,
    data: { items, total, page, pageSize },
  });
}
