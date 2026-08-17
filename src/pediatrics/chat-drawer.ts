/**
 * 管理员后台 - 聊天记录抽屉
 * 通过 GET /api/admin/session/:sessionId 拉取该会话的完整对话（含 messages 字段），
 * 在右侧抽屉中按时间顺序渲染消息气泡；支持处方 / 检验单 / 系统提示样式。
 */

interface DrawerMessage {
  role: 'doctor' | 'parent' | 'system';
  content: string;
  kind: 'text' | 'prescription' | 'lab_order' | 'product_favorite' | 'notice';
  timestamp: number;
  meta?: {
    diagnosis?: string;
    drugName?: string;
    usage?: string;
    items?: string[];
    productId?: string;
    productName?: string;
    category?: 'medicine' | 'supplement' | 'baby_care';
    spec?: string;
    brief?: string;
    action?: 'add' | 'remove';
  };
}

interface DrawerSession {
  session_id: string;
  case_name: string;
  doctor_tag: string;
  created_at: string;
  ended_at: string;
  messages: DrawerMessage[] | null;
}

let currentEsc: ((e: KeyboardEvent) => void) | null = null;

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatClock(ts: number): string {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatIso(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function renderMessage(m: DrawerMessage): string {
  const time = m.timestamp ? formatClock(m.timestamp) : '';
  if (m.kind === 'notice' || m.role === 'system') {
    return `
      <div class="chat-notice">
        <div class="chat-notice-text">${escapeHtml(m.content || '')}</div>
        ${time ? `<div class="chat-time chat-time-center">${time}</div>` : ''}
      </div>`;
  }

  if (m.kind === 'prescription') {
    const meta = m.meta ?? {};
    return `
      <div class="chat-row chat-row-doctor">
        <div class="chat-bubble chat-bubble-action">
          <div class="chat-action-head">
            <span class="chat-action-tag chat-action-tag-presc">处方</span>
          </div>
          <div class="chat-action-body">
            <div class="chat-kv"><span>诊断</span>${escapeHtml(meta.diagnosis || '—')}</div>
            <div class="chat-kv"><span>药品</span>${escapeHtml(meta.drugName || '—')}</div>
            <div class="chat-kv"><span>用法</span>${escapeHtml(meta.usage || '—')}</div>
          </div>
          ${time ? `<div class="chat-time chat-time-right">${time}</div>` : ''}
        </div>
      </div>`;
  }

  if (m.kind === 'lab_order') {
    const meta = m.meta ?? {};
    const items = (meta.items ?? []).map((it) => `<li>${escapeHtml(it)}</li>`).join('');
    return `
      <div class="chat-row chat-row-doctor">
        <div class="chat-bubble chat-bubble-action">
          <div class="chat-action-head">
            <span class="chat-action-tag chat-action-tag-lab">检验单</span>
          </div>
          <div class="chat-action-body">
            <div class="chat-kv"><span>初判</span>${escapeHtml(meta.diagnosis || '—')}</div>
            <div class="chat-kv chat-kv-block"><span>项目</span><ul class="chat-item-list">${items || '<li class="chat-muted">—</li>'}</ul></div>
          </div>
          ${time ? `<div class="chat-time chat-time-right">${time}</div>` : ''}
        </div>
      </div>`;
  }

  if (m.kind === 'product_favorite') {
    const meta = m.meta ?? {};
    const actionLabel = meta.action === 'remove' ? '取消收藏' : '收藏';
    const categoryLabel =
      meta.category === 'medicine'
        ? '药品'
        : meta.category === 'supplement'
          ? '保健品'
          : meta.category === 'baby_care'
            ? '母婴护理'
            : '—';
    return `
      <div class="chat-row chat-row-doctor">
        <div class="chat-bubble chat-bubble-action chat-bubble-product">
          <div class="chat-action-head">
            <span class="chat-action-tag chat-action-tag-product">商品咨询 · ${escapeHtml(actionLabel)}</span>
          </div>
          <div class="chat-action-body">
            <div class="chat-kv"><span>商品</span>${escapeHtml(meta.productName || '—')}</div>
            <div class="chat-kv"><span>类目</span>${escapeHtml(categoryLabel)}</div>
            <div class="chat-kv"><span>规格</span>${escapeHtml(meta.spec || '—')}</div>
            <div class="chat-kv"><span>说明</span>${escapeHtml(meta.brief || '—')}</div>
          </div>
          ${time ? `<div class="chat-time chat-time-right">${time}</div>` : ''}
        </div>
      </div>`;
  }

  const isDoctor = m.role === 'doctor';
  return `
    <div class="chat-row ${isDoctor ? 'chat-row-doctor' : 'chat-row-parent'}">
      ${!isDoctor ? `<div class="chat-role-badge">家长</div>` : ''}
      <div class="chat-bubble ${isDoctor ? 'chat-bubble-doctor' : 'chat-bubble-parent'}">
        <div class="chat-bubble-text">${escapeHtml(m.content || '')}</div>
        ${time ? `<div class="chat-time ${isDoctor ? 'chat-time-right' : 'chat-time-left'}">${time}</div>` : ''}
      </div>
    </div>`;
}

function renderBodyLoading(): string {
  return `<div class="chat-loading"><div class="chat-loading-text">加载中<span class="admin-dots"></span></div></div>`;
}

function renderBodyError(msg: string, retryable: boolean): string {
  return `
    <div class="chat-empty">
      <div class="chat-empty-text">${escapeHtml(msg)}</div>
      ${retryable ? '<button class="admin-btn-ghost" data-act="retry" type="button">重试</button>' : ''}
    </div>`;
}

function renderBodyEmpty(): string {
  return `
    <div class="chat-empty">
      <div class="chat-empty-text">暂无聊天记录（该会话在功能上线前完成）</div>
    </div>`;
}

function renderBodyMessages(list: DrawerMessage[]): string {
  const ordered = [...list].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
  return `<div class="chat-thread">${ordered.map(renderMessage).join('')}</div>`;
}

function closeDrawer(): void {
  const el = document.getElementById('chat-drawer-root');
  if (!el) return;
  el.classList.remove('is-open');
  // 等过渡结束再移除
  setTimeout(() => {
    el.remove();
  }, 180);
  if (currentEsc) {
    window.removeEventListener('keydown', currentEsc);
    currentEsc = null;
  }
}

function mountDrawerShell(header: { caseName: string; doctorTag: string; sessionId: string; endedAt: string }): {
  bodyEl: HTMLElement;
} {
  // 若已存在（重复点击）先移除
  document.getElementById('chat-drawer-root')?.remove();

  const wrap = document.createElement('div');
  wrap.id = 'chat-drawer-root';
  wrap.className = 'chat-drawer-root';
  wrap.innerHTML = `
    <div class="chat-drawer-mask" data-act="close"></div>
    <aside class="chat-drawer" role="dialog" aria-label="聊天记录">
      <header class="chat-drawer-header">
        <div class="chat-drawer-title-wrap">
          <div class="chat-drawer-title">聊天记录 · ${escapeHtml(header.caseName)} · ${escapeHtml(header.doctorTag)}</div>
          <div class="chat-drawer-sub">Session ${escapeHtml(header.sessionId)} · ${escapeHtml(formatIso(header.endedAt))}</div>
        </div>
        <button class="chat-drawer-close" data-act="close" type="button" aria-label="关闭">×</button>
      </header>
      <div class="chat-drawer-body" id="chat-drawer-body">${renderBodyLoading()}</div>
    </aside>
  `;
  document.body.appendChild(wrap);
  // trigger open animation
  requestAnimationFrame(() => wrap.classList.add('is-open'));

  wrap.querySelectorAll<HTMLElement>('[data-act="close"]').forEach((el) => {
    el.addEventListener('click', closeDrawer);
  });

  currentEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeDrawer();
  };
  window.addEventListener('keydown', currentEsc);

  const bodyEl = wrap.querySelector<HTMLElement>('#chat-drawer-body');
  if (!bodyEl) throw new Error('chat drawer body missing');
  return { bodyEl };
}

async function fetchSession(sessionId: string, token: string): Promise<DrawerSession> {
  const res = await fetch(`/api/admin/session/${encodeURIComponent(sessionId)}`, {
    headers: { 'X-Admin-Token': token },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { success: boolean; session?: DrawerSession; error?: string };
  if (!data.success || !data.session) throw new Error(data.error || '加载失败');
  return data.session;
}

/**
 * 打开聊天记录抽屉
 * @param sessionId 会话唯一 id
 * @param caseName 病例名（用于标题展示）
 * @param doctorTag 医生 tag（用于标题展示）
 * @param endedAt 结束时间 ISO 字符串（用于副标题）
 * @param token 管理员 token
 */
export function openChatDrawer(
  sessionId: string,
  caseName: string,
  doctorTag: string,
  endedAt: string,
  token: string,
): void {
  const { bodyEl } = mountDrawerShell({ caseName, doctorTag, sessionId, endedAt });

  const load = async (): Promise<void> => {
    bodyEl.innerHTML = renderBodyLoading();
    try {
      const session = await fetchSession(sessionId, token);
      const messages = session.messages ?? [];
      bodyEl.innerHTML = messages.length ? renderBodyMessages(messages) : renderBodyEmpty();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      bodyEl.innerHTML = renderBodyError(`加载失败：${msg}`, true);
      bodyEl.querySelector<HTMLButtonElement>('button[data-act="retry"]')?.addEventListener('click', () => {
        void load();
      });
    }
  };

  void load();
}
