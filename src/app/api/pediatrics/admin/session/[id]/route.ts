import { NextRequest, NextResponse } from "next/server";
import { getSessionById } from "@/lib/pediatrics/session-store";
import { isAdminAuthorized } from "@/lib/pediatrics/admin-auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const { id } = await params;
  const session = await getSessionById(id);

  if (!session) {
    return NextResponse.json({ error: "session not found" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    session: {
      id: session.id,
      doctorName: session.doctorName,
      caseId: session.caseId,
      caseName: session.caseName,
      totalTime: session.totalTime,
      finalScore: session.finalScore,
      inquiryScore: session.inquiryScore,
      examScore: session.examScore,
      diagnosisScore: session.diagnosisScore,
      detectedDiagnosis: session.detectedDiagnosis,
      messages: session.messages,
      createdAt: new Date(session.createdAt).toISOString(),
    },
  });
}
