/**
 * 训练记录持久化：会话结束时把整份数据写入 JSON 文件（生产环境写 /tmp，开发环境写 public 目录之外的 workspace 路径）。
 * 用于管理后台的列表展示与导出。
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';

const DEFAULT_DIR = process.env.COZE_PROJECT_ENV === 'PROD'
  ? '/tmp'
  : path.join(process.cwd(), '.records');

const FILE_PATH = path.join(DEFAULT_DIR, 'consult-records.json');

export type ConsultBubbleRecord = {
  role: 'doctor' | 'patient' | 'system' | 'violation' | 'report' | 'hint';
  content: string;
  timestamp?: string;
  createdAt: string; // ISO
};

export type DeductionRecord = {
  ruleId: string;
  title: string;
  score: number;
  quote?: string;
  turn?: number;
};

export type TrainingRecord = {
  id: string;
  createdAt: string;
  finishedAt: string;
  doctorName: string;
  caseId: string;
  caseTitle: string;
  patientName: string;
  disease: string;
  ageGender: string;
  processScore?: number;
  qualityScore?: number;
  totalScore?: number;
  vetoTriggered?: boolean;
  processLevel?: string;
  qualityLevel?: string;
  completedSteps: string[];
  missedSteps: string[];
  deductions: DeductionRecord[];
  bubbles: ConsultBubbleRecord[];
  report?: unknown;
  specialty?: string;
  evaluationStatus?: 'pending' | 'evaluated';
  evaluation?: { comment: string; summary: string; result: 'pass' | 'fail' };
};

async function ensureFile(): Promise<void> {
  await fs.mkdir(DEFAULT_DIR, { recursive: true });
  try {
    await fs.access(FILE_PATH);
  } catch {
    await fs.writeFile(FILE_PATH, '[]', 'utf8');
  }
}

export async function loadRecords(): Promise<TrainingRecord[]> {
  await ensureFile();
  const raw = await fs.readFile(FILE_PATH, 'utf8');
  try {
    return JSON.parse(raw) as TrainingRecord[];
  } catch {
    return [];
  }
}

export async function appendRecord(record: TrainingRecord): Promise<void> {
  await ensureFile();
  const list = await loadRecords();
  list.push(record);
  await fs.writeFile(FILE_PATH, JSON.stringify(list, null, 2), 'utf8');
}

export async function clearRecords(): Promise<void> {
  await ensureFile();
  await fs.writeFile(FILE_PATH, '[]', 'utf8');
}

export async function updateRecord(
  id: string,
  updates: Partial<Pick<TrainingRecord, 'evaluationStatus' | 'evaluation'>>,
): Promise<void> {
  await ensureFile();
  const list = await loadRecords();
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) throw new Error('记录不存在');
  list[idx] = { ...list[idx], ...updates };
  await fs.writeFile(FILE_PATH, JSON.stringify(list, null, 2), 'utf8');
}

export function toCsv(records: TrainingRecord[]): string {
  const headers = [
    'id',
    'createdAt',
    'finishedAt',
    'doctorName',
    'caseId',
    'patientName',
    'disease',
    'ageGender',
    'processScore',
    'qualityScore',
    'totalScore',
    'vetoTriggered',
    'processLevel',
    'qualityLevel',
    'completedSteps',
    'missedSteps',
    'deductionCount',
    'deductionSummary',
    'bubbleCount',
  ];
  const rows = records.map((r) => [
    r.id,
    r.createdAt,
    r.finishedAt,
    r.doctorName,
    r.caseId,
    r.patientName,
    r.disease,
    r.ageGender,
    r.processScore ?? '',
    r.qualityScore ?? '',
    r.totalScore ?? '',
    r.vetoTriggered ? 'true' : 'false',
    r.processLevel ?? '',
    r.qualityLevel ?? '',
    (r.completedSteps ?? []).join(' | '),
    (r.missedSteps ?? []).join(' | '),
    (r.deductions ?? []).length,
    (r.deductions ?? []).map((d) => `${d.title}(-${d.score})`).join(' | '),
    (r.bubbles ?? []).length,
  ]);
  const escape = (v: unknown): string => {
    const s = String(v ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  return [headers.join(','), ...rows.map((row) => row.map(escape).join(','))].join('\n');
}
