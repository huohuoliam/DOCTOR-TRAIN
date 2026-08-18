import { NextRequest, NextResponse } from "next/server";
import { addSession, type PediaSession } from "@/lib/pediatrics/session-store";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<PediaSession> & { sessionId?: string };
    const session: PediaSession = {
      id: body.sessionId || body.id || `sess_${Date.now()}`,
      doctorName: body.doctorName || "未知医生",
      doctorId: body.doctorId,
      caseId: body.caseId || "",
      caseName: body.caseName || "",
      age: body.age || "",
      gender: body.gender || "",
      totalTime: body.totalTime || 0,
      finalScore: body.finalScore ?? 0,
      inquiryScore: body.inquiryScore ?? 0,
      examScore: body.examScore ?? 0,
      diagnosisScore: body.diagnosisScore ?? 0,
      detectedDiagnosis: body.detectedDiagnosis || "",
      prescriptions: body.prescriptions || [],
      labOrders: body.labOrders || [],
      hiddenClueHits: body.hiddenClueHits || 0,
      hiddenClueTotal: body.hiddenClueTotal || 0,
      stagesCompleted: body.stagesCompleted || {
        inquiry: false,
        diagnosis: false,
        medication: false,
        lifestyle: false,
        closing: false,
      },
      messages: body.messages || [],
      createdAt: Date.now(),
    };
    addSession(session);
    return NextResponse.json({ success: true, sessionId: session.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[pediatrics/session] 保存失败:", message);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
