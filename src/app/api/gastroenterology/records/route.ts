import { NextRequest, NextResponse } from 'next/server';
import { appendRecord, loadRecords, type TrainingRecord } from '@/lib/gastroenterology/records-store';
import { requireAdmin } from '@/lib/gastroenterology/admin-auth';

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Partial<TrainingRecord> & { report?: unknown };
  if (!body.doctorName || !body.caseId) {
    return NextResponse.json({ error: '缺少必要字段' }, { status: 400 });
  }
  const rep = (body.report ?? {}) as {
    processScore?: number;
    qualityScore?: number;
    totalScore?: number;
    vetoTriggered?: boolean;
    processReport?: {
      level?: string;
      completedSteps?: string[];
      missedSteps?: string[];
    };
    qualityReport?: { level?: string };
  };
  const record: TrainingRecord = {
    id:
      body.id ??
      `rec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: body.createdAt ?? new Date().toISOString(),
    finishedAt: body.finishedAt ?? new Date().toISOString(),
    doctorName: body.doctorName,
    caseId: body.caseId,
    caseTitle: body.caseTitle ?? '',
    patientName: body.patientName ?? '',
    disease: body.disease ?? '',
    ageGender: body.ageGender ?? '',
    specialty: body.specialty ?? 'digestive',
    processScore: body.processScore ?? rep.processScore,
    qualityScore: body.qualityScore ?? rep.qualityScore,
    totalScore: body.totalScore ?? rep.totalScore,
    vetoTriggered: body.vetoTriggered ?? rep.vetoTriggered,
    processLevel: body.processLevel ?? rep.processReport?.level,
    qualityLevel: body.qualityLevel ?? rep.qualityReport?.level,
    completedSteps:
      body.completedSteps ?? rep.processReport?.completedSteps ?? [],
    missedSteps: body.missedSteps ?? rep.processReport?.missedSteps ?? [],
    deductions: body.deductions ?? [],
    bubbles: body.bubbles ?? [],
    report: body.report,
    evaluationStatus: body.evaluationStatus ?? 'pending',
    evaluation: body.evaluation,
  };
  await appendRecord(record);
  return NextResponse.json({ ok: true, id: record.id });
}

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 });
  const list = await loadRecords();
  return NextResponse.json({ records: list });
}
