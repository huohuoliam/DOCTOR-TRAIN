import { NextRequest, NextResponse } from 'next/server';
import { loadRecords, updateRecord } from '@/lib/gastroenterology/records-store';
import { requireAdmin } from '@/lib/gastroenterology/admin-auth';

export async function PUT(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 });

  const body = (await req.json()) as {
    id: string;
    evaluation?: { comment: string; summary: string; result: 'pass' | 'fail' };
  };
  if (!body.id) {
    return NextResponse.json({ error: '缺少记录ID' }, { status: 400 });
  }

  const records = await loadRecords();
  const idx = records.findIndex((r) => r.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: '记录不存在' }, { status: 404 });
  }

  await updateRecord(body.id, {
    evaluationStatus: 'evaluated',
    evaluation: body.evaluation,
  });

  const updatedRecords = await loadRecords();
  const record = updatedRecords.find((r) => r.id === body.id);

  return NextResponse.json({ ok: true, record });
}