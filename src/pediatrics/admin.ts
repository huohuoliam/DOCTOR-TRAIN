// ABOUTME: 管理员后台页面：密码保护 + 顶部统计卡 + 病例分布 + 明细表
// ABOUTME: /admin 路径由 SPA fallback 到 index.html，然后由 index.ts 分派到本模块

import { openChatDrawer } from './chat-drawer';

interface Summary {
  total: number;
  avgScore: number;
  avgDurationMin: number;
  fullFlowRate: number;
}

interface CaseDist {
  caseId: string;
  caseName: string;
  count: number;
}

interface SessionRow {
  id: string;
  session_id: string;
  doctor_tag: string;
  case_id: string;
  case_name: string;
  ended_at: string;
  duration_sec: number;
  final_score: number;
  inquiry_score: number;
  exam_score: number;
  diagnosis_score: number;
  detected_diagnosis: string | null;
  prescriptions: Array<{ diagnosis: string; drugName: string; usage: string }>;
  lab_orders: Array<{ diagnosis: string; items: string[] }>;
  hidden_clue_hits: number;
  hidden_clue_total: number;
  stages_completed: Record<string, boolean>;
  created_at: string;
}

const TOKEN_KEY = 'pediatric-admin-token';
const STAGE_LABELS: Record<string, string> = {
  inquiry: '问诊',
  diagnosis: '诊断',
  medication: '用药',
  lifestyle: '生活建议',
  closing: '结束',
};

let rootEl: HTMLElement;
let currentPage = 1;
let currentCaseFilter = '';
const expandedRows = new Set<string>();

export function initAdmin(): void {
  const root = document.getElementById('app');
  if (!root) return;
  rootEl = root;
  rootEl.className = 'admin-body';

  const token = sessionStorage.getItem(TOKEN_KEY);
  if (!token) {
    renderLogin();
  } else {
    renderDashboard(token);
  }
}

function renderLogin(): void {
  rootEl.innerHTML = `
    <div class="admin-login">
      <div class="admin-login-card">
        <div class="admin-login-title">管理员登录</div>
        <div class="admin-login-sub">请输入管理员密码以查看使用数据</div>
        <form id="admin-login-form">
          <input id="admin-pw" type="password" placeholder="管理员密码" autocomplete="current-password" />
          <button type="submit">进入后台</button>
        </form>
        <div id="admin-login-err" class="admin-login-err"></div>
      </div>
    </div>
  `;
  const form = document.getElementById('admin-login-form') as HTMLFormElement | null;
  const errEl = document.getElementById('admin-login-err');
  const input = document.getElementById('admin-pw') as HTMLInputElement | null;
  form?.addEventListener('submit', async (e: SubmitEvent) => {
    e.preventDefault();
    if (!input || !errEl) return;
    const pw = input.value.trim();
    if (!pw) return;
    errEl.textContent = '';
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      if (!res.ok) {
        errEl.textContent = '密码错误，请重试';
        return;
      }
      const data = (await res.json()) as { token?: string };
      if (!data.token) {
        errEl.textContent = '服务返回异常';
        return;
      }
      sessionStorage.setItem(TOKEN_KEY, data.token);
      renderDashboard(data.token);
    } catch (err: unknown) {
      errEl.textContent = err instanceof Error ? err.message : '登录失败';
    }
  });
}

async function renderDashboard(token: string): Promise<void> {
  rootEl.innerHTML = `
    <div class="admin-shell">
      <header class="admin-header">
        <div>
          <div class="admin-title">医生问诊使用后台</div>
          <div class="admin-sub">小儿内科问诊模拟系统 · 管理视图</div>
        </div>
        <div class="admin-header-actions">
          <a class="admin-link" href="/">返回医生端</a>
          <button id="admin-logout" class="admin-btn-ghost">退出</button>
        </div>
      </header>
      <section id="admin-summary" class="admin-summary">
        <div class="admin-loading">加载中<span class="admin-dots"></span></div>
      </section>
      <section id="admin-cases" class="admin-cases"></section>
      <section class="admin-detail">
        <div class="admin-detail-head">
          <div class="admin-detail-title">明细记录</div>
          <div class="admin-detail-tools">
            <label class="admin-filter-label">病例：</label>
            <select id="admin-case-filter" class="admin-select">
              <option value="">全部病例</option>
            </select>
          </div>
        </div>
        <div id="admin-list" class="admin-list">
          <div class="admin-loading">加载中<span class="admin-dots"></span></div>
        </div>
        <div id="admin-pager" class="admin-pager"></div>
      </section>
    </div>
  `;

  const logoutBtn = document.getElementById('admin-logout');
  logoutBtn?.addEventListener('click', () => {
    sessionStorage.removeItem(TOKEN_KEY);
    renderLogin();
  });

  await Promise.all([loadSummary(token), loadList(token)]);
}

async function loadSummary(token: string): Promise<void> {
  const summaryEl = document.getElementById('admin-summary');
  const casesEl = document.getElementById('admin-cases');
  if (!summaryEl || !casesEl) return;
  try {
    const res = await fetch('/api/admin/summary', {
      headers: { 'X-Admin-Token': token },
    });
    if (res.status === 401) {
      sessionStorage.removeItem(TOKEN_KEY);
      renderLogin();
      return;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      summary: Summary;
      caseDistribution: CaseDist[];
    };
    renderSummary(data.summary, summaryEl);
    renderCases(data.caseDistribution, casesEl);
    // 更新病例筛选器
    const select = document.getElementById('admin-case-filter') as HTMLSelectElement | null;
    if (select) {
      const options = ['<option value="">全部病例</option>']
        .concat(
          data.caseDistribution.map(
            (c) => `<option value="${escapeAttr(c.caseId)}">${escapeHtml(c.caseName)}（${c.count}）</option>`,
          ),
        )
        .join('');
      select.innerHTML = options;
      select.value = currentCaseFilter;
      select.addEventListener('change', () => {
        currentCaseFilter = select.value;
        currentPage = 1;
        void loadList(token);
      });
    }
  } catch (err: unknown) {
    summaryEl.innerHTML = `<div class="admin-error">概览加载失败：${escapeHtml(err instanceof Error ? err.message : String(err))}</div>`;
  }
}

function renderSummary(s: Summary, target: HTMLElement): void {
  target.innerHTML = `
    <div class="admin-card">
      <div class="admin-card-label">累计会话数</div>
      <div class="admin-card-value">${s.total}</div>
      <div class="admin-card-hint">次问诊记录</div>
    </div>
    <div class="admin-card">
      <div class="admin-card-label">平均总分</div>
      <div class="admin-card-value">${s.avgScore}</div>
      <div class="admin-card-hint">满分 100</div>
    </div>
    <div class="admin-card">
      <div class="admin-card-label">平均时长</div>
      <div class="admin-card-value">${s.avgDurationMin}</div>
      <div class="admin-card-hint">分钟 / 会话</div>
    </div>
    <div class="admin-card">
      <div class="admin-card-label">全流程走完</div>
      <div class="admin-card-value">${s.fullFlowRate}%</div>
      <div class="admin-card-hint">5 阶段全命中占比</div>
    </div>
  `;
}

function renderCases(list: CaseDist[], target: HTMLElement): void {
  if (!list.length) {
    target.innerHTML = `
      <div class="admin-panel">
        <div class="admin-panel-title">病例练习分布</div>
        <div class="admin-empty">暂无数据</div>
      </div>
    `;
    return;
  }
  const max = Math.max(...list.map((c) => c.count), 1);
  target.innerHTML = `
    <div class="admin-panel">
      <div class="admin-panel-title">病例练习分布</div>
      <div class="admin-bars">
        ${list
          .map(
            (c) => `
          <div class="admin-bar-row">
            <div class="admin-bar-name" title="${escapeAttr(c.caseName)}">${escapeHtml(c.caseName)}</div>
            <div class="admin-bar-track"><div class="admin-bar-fill" style="width:${Math.round((c.count / max) * 100)}%"></div></div>
            <div class="admin-bar-count">${c.count}</div>
          </div>
        `,
          )
          .join('')}
      </div>
    </div>
  `;
}

async function loadList(token?: string): Promise<void> {
  const t = token ?? sessionStorage.getItem(TOKEN_KEY);
  if (!t) {
    renderLogin();
    return;
  }
  const listEl = document.getElementById('admin-list');
  const pagerEl = document.getElementById('admin-pager');
  if (!listEl || !pagerEl) return;
  listEl.innerHTML = `<div class="admin-loading">加载中<span class="admin-dots"></span></div>`;
  pagerEl.innerHTML = '';
  try {
    const q = new URLSearchParams({ page: String(currentPage), size: '20' });
    if (currentCaseFilter) q.set('caseId', currentCaseFilter);
    const res = await fetch(`/api/admin/list?${q.toString()}`, {
      headers: { 'X-Admin-Token': t },
    });
    if (res.status === 401) {
      sessionStorage.removeItem(TOKEN_KEY);
      renderLogin();
      return;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      rows: SessionRow[];
      total: number;
      page: number;
      size: number;
    };
    renderList(data.rows, listEl);
    renderPager(data.total, data.page, data.size, pagerEl, t);
  } catch (err: unknown) {
    listEl.innerHTML = `<div class="admin-error">明细加载失败：${escapeHtml(err instanceof Error ? err.message : String(err))}</div>`;
  }
}

function renderList(rows: SessionRow[], target: HTMLElement): void {
  if (!rows.length) {
    target.innerHTML = `<div class="admin-empty">暂无问诊记录</div>`;
    return;
  }
  target.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th style="width:150px">时间</th>
          <th>病例</th>
          <th style="width:80px">医生</th>
          <th style="width:60px">总分</th>
          <th style="width:180px">问诊 / 检验 / 诊断</th>
          <th style="width:80px">时长</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map((r) => {
            const opened = expandedRows.has(r.id);
            return `
          <tr class="admin-row ${opened ? 'is-open' : ''}" data-id="${escapeAttr(r.id)}">
            <td>${escapeHtml(formatTime(r.ended_at))}</td>
            <td>${escapeHtml(r.case_name)}</td>
            <td><span class="admin-tag">${escapeHtml(r.doctor_tag)}</span></td>
            <td class="admin-score">${r.final_score}</td>
            <td class="admin-subscore">${r.inquiry_score} / ${r.exam_score} / ${r.diagnosis_score}</td>
            <td>${formatDuration(r.duration_sec)}</td>
          </tr>
          ${opened ? renderExpand(r) : ''}
        `;
          })
          .join('')}
      </tbody>
    </table>
  `;
  target.querySelectorAll<HTMLTableRowElement>('.admin-row').forEach((tr) => {
    tr.addEventListener('click', () => {
      const id = tr.dataset.id;
      if (!id) return;
      if (expandedRows.has(id)) expandedRows.delete(id);
      else expandedRows.add(id);
      void loadList();
    });
  });
  target.querySelectorAll<HTMLButtonElement>('button[data-act="view-chat"]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const token = sessionStorage.getItem(TOKEN_KEY);
      if (!token) {
        renderLogin();
        return;
      }
      const sid = btn.dataset.sessionId ?? '';
      const cname = btn.dataset.caseName ?? '';
      const dtag = btn.dataset.doctorTag ?? '';
      const ended = btn.dataset.endedAt ?? '';
      if (!sid) return;
      openChatDrawer(sid, cname, dtag, ended, token);
    });
  });
}

function renderExpand(r: SessionRow): string {
  const stages: string[] = ['inquiry', 'diagnosis', 'medication', 'lifestyle', 'closing'];
  const missed = stages
    .filter((k) => !r.stages_completed?.[k])
    .map((k) => STAGE_LABELS[k])
    .filter(Boolean);
  const prescList = r.prescriptions?.length
    ? r.prescriptions
        .map(
          (p) =>
            `<li>${escapeHtml(p.drugName)}<span class="admin-muted"> · ${escapeHtml(p.usage || '—')}</span></li>`,
        )
        .join('')
    : '<li class="admin-muted">未开具</li>';
  const labItems = r.lab_orders?.length
    ? r.lab_orders.flatMap((o) => o.items).join('、')
    : '';
  return `
    <tr class="admin-expand" data-owner="${escapeAttr(r.id)}">
      <td colspan="6">
        <div class="admin-expand-grid">
          <div>
            <div class="admin-kv-label">识别到的诊断</div>
            <div class="admin-kv-value">${escapeHtml(r.detected_diagnosis || '未识别到')}</div>
          </div>
          <div>
            <div class="admin-kv-label">隐藏线索</div>
            <div class="admin-kv-value">${r.hidden_clue_hits} / ${r.hidden_clue_total}</div>
          </div>
          <div>
            <div class="admin-kv-label">未完成阶段</div>
            <div class="admin-kv-value">${missed.length ? escapeHtml(missed.join('、')) : '全部完成'}</div>
          </div>
          <div class="admin-expand-full">
            <div class="admin-kv-label">处方</div>
            <ul class="admin-kv-list">${prescList}</ul>
          </div>
          <div class="admin-expand-full">
            <div class="admin-kv-label">检验项</div>
            <div class="admin-kv-value">${escapeHtml(labItems || '未开具')}</div>
          </div>
          <div class="admin-expand-full">
            <div class="admin-kv-label">Session ID</div>
            <div class="admin-kv-value admin-muted">${escapeHtml(r.session_id)}</div>
          </div>
          <div class="admin-expand-full admin-expand-actions">
            <button
              class="admin-btn-primary"
              type="button"
              data-act="view-chat"
              data-session-id="${escapeAttr(r.session_id)}"
              data-case-name="${escapeAttr(r.case_name)}"
              data-doctor-tag="${escapeAttr(r.doctor_tag)}"
              data-ended-at="${escapeAttr(r.ended_at)}"
            >查看聊天记录</button>
          </div>
        </div>
      </td>
    </tr>
  `;
}

function renderPager(total: number, page: number, size: number, target: HTMLElement, token: string): void {
  const pages = Math.max(1, Math.ceil(total / size));
  target.innerHTML = `
    <div class="admin-pager-info">共 ${total} 条 · 第 ${page} / ${pages} 页</div>
    <div class="admin-pager-btns">
      <button data-act="prev" ${page <= 1 ? 'disabled' : ''}>上一页</button>
      <button data-act="next" ${page >= pages ? 'disabled' : ''}>下一页</button>
    </div>
  `;
  target.querySelectorAll<HTMLButtonElement>('button[data-act]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.act === 'prev' && page > 1) currentPage = page - 1;
      else if (btn.dataset.act === 'next' && page < pages) currentPage = page + 1;
      else return;
      void loadList(token);
    });
  });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}分${s}秒` : `${s}秒`;
}

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(text: string): string {
  return escapeHtml(text);
}
