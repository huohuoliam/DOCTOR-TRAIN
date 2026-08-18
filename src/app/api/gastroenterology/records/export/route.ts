import { NextRequest, NextResponse } from 'next/server';
import { loadRecords, toCsv } from '@/lib/gastroenterology/records-store';
import { requireAdmin } from '@/lib/gastroenterology/admin-auth';

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const format = (searchParams.get('format') ?? 'json').toLowerCase();
  const list = await loadRecords();

  if (format === 'csv') {
    const csv = toCsv(list);
    const bom = '\uFEFF';
    return new NextResponse(bom + csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="consult-records-${Date.now()}.csv"`,
      },
    });
  }

  return new NextResponse(JSON.stringify(list, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="consult-records-${Date.now()}.json"`,
    },
  });
}
