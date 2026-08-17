import { CASES, casesByTier, pickRandomCase } from './cases';
import { matchDialogue, detectExtraStages, detectHiddenClues, detectDiagnosis } from './dialogue';
import { evaluate, SCORE_RUBRIC } from './scoring';
import { askParent } from './llm';
import { hasSeenOnboarding, reopenOnboarding, startOnboarding } from './onboarding';
import { MOCK_PRODUCTS } from './mock/products';
import { ProductDrawer } from './product-drawer';
import type {
  AssessmentResult,
  CaseRecord,
  ChatMessage,
  InquiryDimension,
  LabOrderEntry,
  ModalType,
  PrescriptionEntry,
  SessionState,
} from './types';
import { DIMENSION_LABELS } from './types';

// ---------------- 全局会话状态 ----------------
let session: SessionState = createInitialSession();
let rootEl: HTMLElement = document.body;
const productDrawer = new ProductDrawer();

function createInitialSession(): SessionState {
  // 默认进入病例选择页，尚未选择具体病例；用第一个占位。
  return {
    stage: 'select',
    activeModal: null,
    currentCase: CASES[0],
    messages: [],
    coveredDimensions: new Set<InquiryDimension>(),
    currentStage: undefined,
    selectedExams: new Set<string>(),
    selectedPrescriptions: new Set<string>(),
    prescriptions: [],
    labOrders: [],
    detectedDiagnosis: '',
    discoveredClues: new Set<string>(),
    submitted: false,
    favoriteProducts: [],
  };
}

function startChatSession(caseRecord: CaseRecord): SessionState {
  const now = Date.now();
  const openingLine = buildPatientOpening(caseRecord);
  return {
    stage: 'chat',
    activeModal: null,
    currentCase: caseRecord,
    messages: [
      {
        role: 'system',
        text: `已开始病例「${caseRecord.name} · ${caseRecord.chiefComplaint}」的问诊。家长应答由 AI 模拟，回答基于本病例背景。`,
        timestamp: now,
      },
      {
        role: 'parent',
        text: openingLine,
        timestamp: now + 1,
      },
      {
        role: 'system',
        text: '💡 建议先从主诉入手询问家长，例如：宝宝腹泻多久了？大便什么样？',
        timestamp: now + 2,
        hint: true,
      },
    ],
    coveredDimensions: new Set<InquiryDimension>(),
    currentStage: undefined,
    selectedExams: new Set<string>(),
    selectedPrescriptions: new Set<string>(),
    prescriptions: [],
    labOrders: [],
    detectedDiagnosis: '',
    discoveredClues: new Set<string>(),
    submitted: false,
    sessionId: generateSessionId(),
    sessionStartAt: now,
    favoriteProducts: [],
  };
}

function generateSessionId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `sess_${Date.now().toString(36)}_${rand}`;
}

/** 5 阶段单调序号；数字越大越靠后 */
const STAGE_ORDER: Record<InquiryDimension, number> = {
  inquiry: 1,
  diagnosis: 2,
  medication: 3,
  lifestyle: 4,
  closing: 5,
};

/**
 * 阶段触发器：只前进不回退。
 * - 命中的阶段永久记入 coveredDimensions；
 * - currentStage 只在新阶段序号 ≥ 当前 currentStage 序号时切换（保持"你在这里"高亮位置单调递进）。
 * - 若一次调用多次（不同阶段），caller 可按顺序调用，本函数自然只把 currentStage 定在最靠后的一个。
 */
function triggerStage(stage: InquiryDimension): void {
  session.coveredDimensions.add(stage);
  const cur = session.currentStage;
  if (!cur || STAGE_ORDER[stage] >= STAGE_ORDER[cur]) {
    session.currentStage = stage;
  }
}

function buildPatientOpening(c: CaseRecord): string {
  return `医生您好，我是${c.name}的家长。孩子${c.age}，${c.chiefComplaint}，麻烦您帮忙看看。`;
}

// ---------------- 入口 ----------------
export function initApp(root: HTMLElement): void {
  if (!root) {
    console.error('root element not found');
    return;
  }
  rootEl = root;
  render(root);
}

/** 销毁：清空 DOM、解绑事件（目前由 innerHTML 覆盖实现，这里留接口） */
export function destroyApp(root: HTMLElement): void {
  if (root) {
    root.innerHTML = '';
  }
}

function render(root: HTMLElement): void {
  if (session.submitted && session.result) {
    root.innerHTML = renderResultPage(session.result, session.currentCase);
    bindResultEvents(root);
    return;
  }
  if (session.stage === 'select') {
    root.innerHTML = renderSelectPage();
    bindSelectEvents(root);
    return;
  }
  root.innerHTML = renderChatPage(session);
  bindChatEvents(root);
  scrollChatToBottom();
  // 首次进入聊天页自动弹引导；已看过不再弹（可点右上角 ? 重新唤起）
  if (!hasSeenOnboarding()) {
    startOnboarding();
  }
}

// ---------------- 阶段一：病例选择 ----------------
function renderSelectPage(): string {
  const renderCard = (c: CaseRecord) => `
    <button class="case-card" data-case-id="${c.id}">
      <div class="flex items-center justify-between">
        <div class="text-base font-semibold" style="color:#0f172a;">${c.name}</div>
        <span class="badge badge-neutral tabular">${c.gender} · ${c.age}</span>
      </div>
      <div class="text-sm mt-3 leading-relaxed" style="color:#334155;">${c.chiefComplaint}</div>
      <div class="mt-4 flex items-center justify-between text-xs" style="color:#64748b;">
        <span>需要覆盖 ${c.requiredDimensions.length} 个诊疗阶段</span>
        <span class="inline-flex items-center gap-1" style="color:#0d9488;">
          开始问诊
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </span>
      </div>
    </button>
  `;

  const core = casesByTier('core');
  const extended = casesByTier('extended');
  const coreSection = `
    <section class="mb-8">
      <div class="flex items-baseline gap-3 mb-3">
        <h2 class="text-base font-semibold" style="color:#0f172a;">主考核题</h2>
        <span class="text-xs" style="color:#64748b;">共 ${core.length} 例 · 建议优先完成</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${core.map(renderCard).join('')}</div>
    </section>
  `;
  const extendedSection = extended.length
    ? `
    <section>
      <div class="flex items-baseline gap-3 mb-3">
        <h2 class="text-base font-semibold" style="color:#0f172a;">扩展题库</h2>
        <span class="text-xs" style="color:#64748b;">共 ${extended.length} 例 · 用于日常演练</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${extended.map(renderCard).join('')}</div>
    </section>`
    : '';

  return `
    <div class="min-h-screen flex flex-col">
      <header class="app-header px-4 lg:px-6 py-3">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg flex items-center justify-center" style="background:#0d9488;">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20">
              <path d="M12 2v6"/><path d="M9 5h6"/>
              <path d="M6 22V10a6 6 0 0112 0v12"/>
              <path d="M9 16h6"/>
            </svg>
          </div>
          <div>
            <div class="font-semibold text-base" style="color:#0f172a;">小儿内科问诊培训模拟系统</div>
            <div class="text-xs" style="color:#64748b;">请选择一个病例开始问诊 · 主考核 ${core.length} 例 · 扩展 ${extended.length} 例</div>
          </div>
        </div>
      </header>
      <main class="flex-1 px-4 lg:px-6 py-8">
        <div class="max-w-5xl mx-auto">
          <div class="mb-6">
            <h1 class="text-lg font-semibold" style="color:#0f172a;">选择本次培训病例</h1>
            <p class="text-sm mt-1" style="color:#64748b;">进入问诊界面后，AI 将扮演患儿家长，请按规范完成病史采集、体格检查、辅助检查、诊断与处方开具。</p>
          </div>
          ${coreSection}
          ${extendedSection}
        </div>
      </main>
    </div>
  `;
}

function bindSelectEvents(root: HTMLElement): void {
  root.querySelectorAll<HTMLButtonElement>('.case-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.caseId ?? '';
      const target = CASES.find((c) => c.id === id);
      if (!target) return;
      session = startChatSession(target);
      render(root);
    });
  });
}

// ---------------- 阶段二：聊天页 ----------------
function renderChatPage(s: SessionState): string {
  const c = s.currentCase;
  const chat = s.messages.map((m) => renderMessage(m)).join('');
  const covered = s.coveredDimensions.size;
  const required = c.requiredDimensions.length;
  const percent = Math.min(100, Math.round((covered / Math.max(required, 1)) * 100));
  const canSubmit = s.messages.some((m) => m.role === 'doctor');
  const placeholder = stagePlaceholder(s.currentStage);

  return `
    <div class="min-h-screen flex flex-col">
      <button id="btn-help" class="help-fab" title="重新查看新手引导">?</button>
      <header class="app-header px-4 lg:px-6 py-3">
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <div class="flex items-center gap-3" data-tour="case-info">
            <button id="btn-back" class="btn btn-ghost" title="返回病例选择">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
              返回
            </button>
            <div class="pl-3" style="border-left:1px solid #e2e8f0;">
              <div class="font-semibold text-base" style="color:#0f172a;">${c.name} · ${c.gender} · <span class="tabular">${c.age}</span></div>
              <div class="text-xs flex items-center gap-2" style="color:#64748b;">
                <span>主诉：${c.chiefComplaint}</span>
                <span class="ai-badge" title="家长应答由 AI 模拟，回答基于本病例背景">
                  <span class="ai-dot"></span>
                  AI 模拟家长
                </span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-4 flex-wrap">
            <div class="text-xs" style="color:#64748b;">
              诊疗流程 <span class="tabular font-medium" style="color:#0f172a;">${covered}/${required}</span>
            </div>
            <div style="width:140px;" class="progress">
              <div class="progress-fill" style="width:${percent}%"></div>
            </div>
            <button id="btn-submit" class="btn btn-primary" ${canSubmit ? '' : 'disabled'} title="${canSubmit ? '提交并查看评分' : '请先与家长开始问诊'}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              交卷评分
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 px-4 lg:px-6 py-4">
        <div class="max-w-4xl mx-auto card flex flex-col" style="min-height: calc(100vh - 110px);">
          <div data-tour="stages">${renderStageGuide(s)}</div>
          <div id="chat-list" class="scroll-y flex-1 px-4 py-4 space-y-4" style="min-height: 320px;" data-tour="chat">
            ${chat}
          </div>
          <div class="border-t px-3 pt-3 pb-3 space-y-3" style="border-color:#e2e8f0;">
            <div data-tour="toolbar">${renderActionBar(s)}</div>
            <div class="flex items-end gap-2">
              <textarea id="chat-input" class="textarea" rows="2" placeholder="${escapeHtml(placeholder)}"></textarea>
              <button id="btn-send" class="btn btn-primary" style="height:64px;min-width:72px;">发送</button>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${quickQuestions().map((q) => `<button class="dim-chip quick-q" data-q="${q}">${q}</button>`).join('')}
            </div>
          </div>
        </div>
      </main>

      ${renderModal(s)}
    </div>
  `;
}

/** 根据当前阶段返回输入框动态占位符 */
function stagePlaceholder(stage: InquiryDimension | undefined): string {
  switch (stage) {
    case 'diagnosis':
      return '可以说出你的诊断... 例如：考虑急性胃肠炎伴轻度脱水';
    case 'medication':
      return '点右下角『开处方』填写药品；也可以继续向家长解释';
    case 'lifestyle':
      return '给家长一些护理建议... 例如：少量多次口服补液盐，清淡饮食';
    case 'closing':
      return '可以说一句告别语；准备好后点『结束问诊』出报告';
    case 'inquiry':
    default:
      return '向家长提问... 例如：什么时候开始腹泻的？大便什么样？';
  }
}

function renderStageGuide(s: SessionState): string {
  const stages: InquiryDimension[] = ['inquiry', 'diagnosis', 'medication', 'lifestyle', 'closing'];
  const stageAction: Record<InquiryDimension, string> = {
    inquiry: '↓ 通过对话了解病情',
    diagnosis: '↓ 说出你的诊断结论',
    medication: '↓ 点『开处方』',
    lifestyle: '↓ 给出护理/复诊建议',
    closing: '↓ 点『结束问诊』出报告',
  };
  const items = stages.map((stage, idx) => {
    const isCurrent = s.currentStage === stage;
    const isDone = !isCurrent && s.coveredDimensions.has(stage);
    let cls = 'stage-item';
    let dot = `<span class="stage-dot"></span>`;
    if (isCurrent) {
      cls += ' stage-current';
      dot = `<span class="stage-dot stage-dot-current"><span class="stage-pulse"></span></span>`;
    } else if (isDone) {
      cls += ' stage-done';
      dot = `<span class="stage-dot stage-dot-done"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>`;
    }
    const connector = idx < stages.length - 1
      ? `<span class="stage-connector ${isDone || isCurrent ? 'stage-connector-active' : ''}"></span>`
      : '';
    let subHint = '';
    if (isCurrent) {
      subHint = `<span class="stage-sub stage-sub-current">${stageAction[stage]}</span>`;
    } else if (isDone) {
      subHint = `<span class="stage-sub stage-sub-done">✓ 已完成</span>`;
    }
    return `
      <div class="stage-node">
        <div class="${cls}">
          ${dot}
          <span class="stage-label">${DIMENSION_LABELS[stage]}</span>
        </div>
        ${subHint}
      </div>
      ${connector}
    `;
  }).join('');
  return `<div class="stage-guide" role="list" aria-label="诊疗流程指引">${items}</div>`;
}

function renderActionBar(s: SessionState): string {
  const items: Array<{ key: string; label: string; count: number; icon: string; variant?: 'danger' | 'warn'; tooltip: string; badge?: string }> = [
    {
      key: 'prescriptions',
      label: '开处方',
      count: s.prescriptions.length,
      icon: iconPill(),
      tooltip: '填写诊断 + 药品 + 用法用量，可多次开药',
    },
    {
      key: 'exams',
      label: '开检验单',
      count: s.labOrders.length,
      icon: iconFlask(),
      tooltip: '填写初步判断，勾选需要开的检查项目',
    },
    {
      key: 'products',
      label: '商品咨询',
      count: s.favoriteProducts.length,
      icon: iconStar(),
      variant: 'warn',
      tooltip: '搜索儿科常用药品 / 保健品 / 母婴护理，可收藏',
    },
    {
      key: 'end-consult',
      label: '结束问诊',
      count: 0,
      icon: iconStop(),
      variant: 'danger',
      tooltip: '完成本次接诊，进入评分报告',
      badge: '完成 →',
    },
  ];
  const btns = items
    .map((it) => {
      let cls = 'action-btn';
      if (it.variant === 'danger') cls = 'action-btn action-btn-danger';
      else if (it.variant === 'warn') cls = 'action-btn action-btn-warn';
      const dataAttr =
        it.key === 'end-consult'
          ? 'data-action="end-consult"'
          : it.key === 'products'
            ? 'data-action="open-products"'
            : `data-modal="${it.key}"`;
      const badgeHtml = it.badge ? `<span class="action-corner-badge">${escapeHtml(it.badge)}</span>` : '';
      return `
        <button class="${cls}" ${dataAttr} data-tip="${escapeHtml(it.tooltip)}">
          ${badgeHtml}
          <span class="action-icon">${it.icon}</span>
          <span class="action-label">${it.label}</span>
          ${it.count > 0 ? `<span class="action-count tabular">${it.count}</span>` : ''}
        </button>
      `;
    })
    .join('');
  return `<div class="flex flex-wrap gap-2">${btns}</div>`;
}

function quickQuestions(): string[] {
  return [
    '发病多久了？',
    '体温最高多少？',
    '有没有咳嗽？',
    '有没有呕吐腹泻？',
    '在家用过什么药？',
    '有没有过敏史？',
    '既往身体怎么样？',
    '家里人有类似情况吗？',
    '疫苗都打了吗？',
    '吃饭睡觉怎么样？',
  ];
}

function renderMessage(m: ChatMessage): string {
  const time = formatTime(m.timestamp);
  if (m.role === 'system') {
    if (m.hint) {
      return `
        <div class="flex flex-col items-center gap-1">
          <div class="bubble-hint">${escapeHtml(m.text)}</div>
        </div>
      `;
    }
    return `
      <div class="flex flex-col items-center gap-1">
        <div class="text-xs tabular" style="color:#94a3b8;">${time}</div>
        <div class="bubble system" style="max-width: 90%;">${escapeHtml(m.text)}</div>
      </div>
    `;
  }
  const justify = m.role === 'doctor' ? 'justify-end' : 'justify-start';
  const label = m.role === 'doctor' ? '医生' : '患儿家长';
  const align = m.role === 'doctor' ? 'items-end' : 'items-start';
  const header = m.role === 'doctor'
    ? `<span class="tabular">${time}</span><span>${label}</span>`
    : `<span>${label}</span><span class="tabular">${time}</span>`;
  let body: string;
  if (m.pending) {
    body = `<div class="bubble ${m.role} bubble-pending">
         <span class="typing-dot"></span>
         <span class="typing-dot"></span>
         <span class="typing-dot"></span>
         <span class="text-xs" style="color:#64748b;">家长思考中…</span>
       </div>`;
  } else if (m.action) {
    body = renderActionBubble(m.action);
  } else {
    body = `<div class="bubble ${m.role}">${escapeHtml(m.text)}</div>`;
  }
  return `
    <div class="flex ${justify}">
      <div class="flex flex-col ${align} gap-1" style="max-width: 82%;">
        <div class="flex items-center gap-2 text-xs" style="color:#94a3b8;">${header}</div>
        ${body}
      </div>
    </div>
  `;
}

function renderActionBubble(a: NonNullable<ChatMessage['action']>): string {
  if (a.kind === 'prescription') {
    return `
      <div class="bubble doctor bubble-action">
        <div class="action-tag">处方</div>
        <div class="action-row"><span class="action-key">诊断</span><span class="action-val">${escapeHtml(a.diagnosis)}</span></div>
        <div class="action-row"><span class="action-key">药品</span><span class="action-val">${escapeHtml(a.drugName)}</span></div>
        <div class="action-row"><span class="action-key">用法</span><span class="action-val">${escapeHtml(a.usage)}</span></div>
      </div>
    `;
  }
  if (a.kind === 'lab-order') {
    return `
      <div class="bubble doctor bubble-action">
        <div class="action-tag">检验单</div>
        <div class="action-row"><span class="action-key">诊断</span><span class="action-val">${escapeHtml(a.diagnosis)}</span></div>
        <div class="action-row"><span class="action-key">项目</span><span class="action-val">${a.items.map((i: string) => escapeHtml(i)).join('、')}</span></div>
      </div>
    `;
  }
  // product-favorite 不在这里渲染，由 renderMessage 单独处理
  return '';
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// ---------------- 弹窗 ----------------
function renderModal(s: SessionState): string {
  if (!s.activeModal) return '';
  const title = modalTitle(s.activeModal);
  const body = renderModalBody(s.activeModal, s);
  return `
    <div class="modal-mask" data-close="mask">
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="modal-head">
          <div class="section-title text-sm">${title}</div>
          <button class="btn btn-ghost modal-close" title="关闭">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-body scroll-y">${body}</div>
        <div class="modal-foot">
          <button class="btn btn-primary modal-close">完成</button>
        </div>
      </div>
    </div>
  `;
}

function modalTitle(m: NonNullable<ModalType>): string {
  switch (m) {
    case 'exams':
      return '开具检验/影像单';
    case 'prescriptions':
      return '开具处方';
  }
}

function renderModalBody(m: NonNullable<ModalType>, s: SessionState): string {
  const c = s.currentCase;
  if (m === 'exams') {
    const pool = buildExamPool(c);
    const submitted = s.labOrders.length;
    const already = new Set<string>(s.labOrders.flatMap((o) => o.items));
    const items = pool.map((e) => `
      <label class="check-item ${already.has(e) ? 'checked' : ''}">
        <input type="checkbox" class="exam-cb" data-name="${e}" ${already.has(e) ? 'disabled checked' : ''} />
        <span>${e}${already.has(e) ? '（已开）' : ''}</span>
      </label>
    `).join('');
    const historyTip = submitted > 0
      ? `<div class="text-xs mb-3" style="color:#0d9488;">已提交 ${submitted} 张检验单，共 ${already.size} 个项目；再次开单会追加到评分。</div>`
      : '';
    return `
      <p class="text-xs mb-1" style="color:#64748b;">按临床流程结构化开具：填写初步判断 + 勾选项目 → 提交后写入对话流。</p>
      ${historyTip}
      <form id="lab-form" class="space-y-3" novalidate>
        <div>
          <label class="form-label">初步判断</label>
          <input id="lab-diag" class="input" placeholder="例如：发热待查，需排除下呼吸道感染" autocomplete="off" />
        </div>
        <div>
          <label class="form-label">开具项目（可多选，含常见干扰项）</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-0.5">${items}</div>
        </div>
        <div class="pt-1">
          <button type="submit" id="lab-submit" class="btn btn-primary w-full" disabled>提交检验单</button>
        </div>
      </form>
    `;
  }
  if (m === 'prescriptions') {
    const listed = s.prescriptions.length;
    const listHtml = listed
      ? `<div class="prescription-history">
          <div class="text-xs mb-1" style="color:#0d9488;">已提交处方（${listed} 条）</div>
          <ul class="space-y-1">
            ${s.prescriptions
              .map(
                (p) => `
              <li class="text-xs" style="color:#334155;">
                <span class="tag-badge">处方</span>
                <span class="ml-1">${escapeHtml(p.drugName)}</span>
                <span class="ml-1" style="color:#94a3b8;">· ${escapeHtml(p.usage)}</span>
              </li>`,
              )
              .join('')}
          </ul>
        </div>`
      : '';
    return `
      <p class="text-xs mb-1" style="color:#64748b;">按临床流程结构化开药：一次填写一种药 → 提交后写入对话流；如需多种药请多次提交。</p>
      ${listHtml}
      <form id="presc-form" class="space-y-3 mt-3" novalidate>
        <div>
          <label class="form-label">诊断</label>
          <input id="presc-diag" class="input" placeholder="请填写针对该处方的诊断，例如：小儿急性腹泻病，轻度脱水" autocomplete="off" />
        </div>
        <div>
          <label class="form-label">药品名称</label>
          <input id="presc-drug" class="input" placeholder="例如：口服补液盐 III" autocomplete="off" />
        </div>
        <div>
          <label class="form-label">用法用量</label>
          <input id="presc-usage" class="input" placeholder="例如：口服，每日 3 次，每次 1 袋，温水冲服" autocomplete="off" />
        </div>
        <div class="pt-1">
          <button type="submit" id="presc-submit" class="btn btn-primary w-full" disabled>提交处方</button>
        </div>
      </form>
    `;
  }
  return '';
}

/** 检验单候选池：标准 + 干扰项 */
function buildExamPool(c: CaseRecord): string[] {
  const distractors = [
    '血常规',
    'C 反应蛋白',
    '尿常规',
    '大便常规',
    '胸部 X 线片',
    '心电图',
    '心脏彩超',
    '肺炎支原体抗体',
    '咽拭子培养',
    '腹部 B 超',
    '凝血功能',
    '便潜血',
    '过敏原筛查',
    '肺功能（可耐受时）',
    '血电解质',
    '大便轮状病毒抗原',
    '肠道病毒核酸（EV71 / CoxA16）',
    '血沉',
    '肝肾功能',
  ];
  const set = new Set<string>([...c.standardExams, ...distractors]);
  return Array.from(set);
}

/** 处方候选池：结构化表单已改为医生手动输入药品名，函数保留以备后续「常用药品建议下拉」使用。 */
export function buildPrescPool(c: CaseRecord): string[] {
  const distractors = [
    '对乙酰氨基酚口服液',
    '布洛芬混悬液',
    '小儿氨酚黄那敏颗粒',
    '生理盐水鼻喷雾',
    '阿莫西林克拉维酸钾',
    '头孢克洛干混悬剂',
    '阿奇霉素干混悬剂',
    '氨溴索口服液',
    '蒙脱石散',
    '口服补液盐 III',
    '双歧杆菌四联活菌片',
    '开喉剑喷雾剂（儿童型）',
    '康复新液（口腔含漱）',
    '炉甘石洗剂（外用）',
    '氯雷他定口服液',
    '维生素 C 片',
    '泼尼松（必要时）',
    '静脉注射用人免疫球蛋白（IVIG）',
    '阿司匹林（中等剂量）',
    '沙丁胺醇雾化吸入液',
    '布地奈德雾化吸入液',
    '孟鲁司特钠咀嚼片',
  ];
  const set = new Set<string>([...c.standardPrescription, ...distractors]);
  return Array.from(set);
}

// ---------------- 事件绑定：聊天页 ----------------
function bindChatEvents(root: HTMLElement): void {
  const sendBtn = root.querySelector<HTMLButtonElement>('#btn-send');
  const input = root.querySelector<HTMLTextAreaElement>('#chat-input');
  const backBtn = root.querySelector<HTMLButtonElement>('#btn-back');
  const submitBtn = root.querySelector<HTMLButtonElement>('#btn-submit');
  const helpBtn = root.querySelector<HTMLButtonElement>('#btn-help');

  helpBtn?.addEventListener('click', () => reopenOnboarding());

  sendBtn?.addEventListener('click', () => handleSend(root));
  input?.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(root);
    }
  });

  root.querySelectorAll<HTMLButtonElement>('.quick-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.q ?? '';
      if (input) {
        input.value = q;
        handleSend(root);
      }
    });
  });

  // 打开弹窗 / 结束问诊 / 商品咨询
  root.querySelectorAll<HTMLButtonElement>('.action-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      if (action === 'end-consult') {
        if (!confirm('本次接诊即将结束，AI 将根据你的问诊过程、处方、检验、诊断、生活建议给出评分和复盘报告，确认结束吗？')) return;
        triggerStage('closing');
        finalizeAndScore(root);
        return;
      }
      if (action === 'open-products') {
        openProductDrawer();
        return;
      }
      const key = btn.dataset.modal as ModalType;
      if (!key) return;
      session.activeModal = key;
      render(root);
    });
  });

  // 弹窗内交互
  bindModalEvents(root);

  backBtn?.addEventListener('click', () => {
    if (!confirm('返回病例选择页？当前问诊进度将清空。')) return;
    session = createInitialSession();
    render(root);
  });

  submitBtn?.addEventListener('click', () => {
    if (submitBtn.hasAttribute('disabled')) return;
    if (
      session.labOrders.length === 0 &&
      session.prescriptions.length === 0 &&
      !confirm('您尚未开具任何检验单和处方，确认交卷吗？')
    ) {
      return;
    }
    finalizeAndScore(root);
  });
}

function finalizeAndScore(root: HTMLElement): void {
  const result = evaluate({
    caseRecord: session.currentCase,
    coveredDimensions: session.coveredDimensions,
    // 处方评分：以结构化提交条目的药品名集合为准
    doctorPrescriptions: new Set(session.prescriptions.map((p) => p.drugName)),
    // 检验单评分：以结构化提交条目的项目并集为准
    doctorExams: new Set(session.labOrders.flatMap((o) => o.items)),
    // 诊断评分：从医生对话中自动识别到的诊断文本
    doctorDiagnosis: session.detectedDiagnosis,
    // 隐藏线索加分
    discoveredClues: session.discoveredClues,
  });
  session.submitted = true;
  session.result = result;
  session.activeModal = null;
  // 上报本次会话数据到管理后台（异步，不阻塞出报告）
  reportSessionToAdmin(session, result);
  render(root);
}

function serializeMessagesForReport(messages: ChatMessage[]): unknown[] {
  return messages
    .filter((m) => !m.pending)
    .map((m) => {
      if (m.hint) {
        return {
          role: 'system' as const,
          content: m.text,
          kind: 'notice' as const,
          timestamp: m.timestamp,
        };
      }
      if (m.action?.kind === 'prescription') {
        return {
          role: 'doctor' as const,
          content: m.text,
          kind: 'prescription' as const,
          timestamp: m.timestamp,
          meta: {
            diagnosis: m.action.diagnosis,
            drugName: m.action.drugName,
            usage: m.action.usage,
          },
        };
      }
      if (m.action?.kind === 'lab-order') {
        return {
          role: 'doctor' as const,
          content: m.text,
          kind: 'lab_order' as const,
          timestamp: m.timestamp,
          meta: {
            diagnosis: m.action.diagnosis,
            items: m.action.items,
          },
        };
      }
      if (m.action?.kind === 'product-favorite') {
        return {
          role: 'doctor' as const,
          content: m.text,
          kind: 'product_favorite' as const,
          timestamp: m.timestamp,
          meta: {
            productId: m.action.productId,
            productName: m.action.productName,
            category: m.action.category,
            spec: m.action.spec,
            brief: m.action.brief,
            action: m.action.action,
          },
        };
      }
      return {
        role: m.role,
        content: m.text,
        kind: 'text' as const,
        timestamp: m.timestamp,
      };
    });
}

function reportSessionToAdmin(s: SessionState, r: AssessmentResult): void {
  const c = s.currentCase;
  const endedAt = new Date();
  const startedAt = s.sessionStartAt ?? endedAt.getTime();
  const durationSec = Math.max(0, Math.round((endedAt.getTime() - startedAt) / 1000));
  const cluesTotal = (c.hiddenClues ?? []).length;
  const cluesHit = (c.hiddenClues ?? []).reduce(
    (n, clue) => (s.discoveredClues.has(clue.id) ? n + 1 : n),
    0,
  );
  const payload = {
    sessionId: s.sessionId ?? generateSessionId(),
    endedAt: endedAt.toISOString(),
    durationSec,
    caseId: c.id,
    caseName: `${c.name} · ${c.chiefComplaint}`,
    doctorTag: getDoctorTag(),
    finalScore: r.total,
    inquiryScore: r.inquiryScore,
    examScore: r.examScore,
    diagnosisScore: r.diagnosisScore,
    detectedDiagnosis: s.detectedDiagnosis || '',
    prescriptions: s.prescriptions.map((p) => ({
      diagnosis: p.diagnosis,
      drugName: p.drugName,
      usage: p.usage,
    })),
    labOrders: s.labOrders.map((o) => ({
      diagnosis: o.diagnosis,
      items: o.items,
    })),
    hiddenClueHits: cluesHit,
    hiddenClueTotal: cluesTotal,
    stagesCompleted: {
      inquiry: s.coveredDimensions.has('inquiry'),
      diagnosis: s.coveredDimensions.has('diagnosis'),
      medication: s.coveredDimensions.has('medication'),
      lifestyle: s.coveredDimensions.has('lifestyle'),
      closing: s.coveredDimensions.has('closing'),
    },
    messages: serializeMessagesForReport(s.messages),
  };

  fetch('/api/pediatrics/session/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
    .then((res) => {
      if (!res.ok) console.warn('[session/save] http', res.status);
    })
    .catch((err: unknown) => {
      console.warn('[session/save] failed:', err);
    });
}

function getDoctorTag(): string {
  const KEY = 'pediatric-inquiry-doctor-tag';
  try {
    const cached = localStorage.getItem(KEY);
    if (cached && /^[a-z0-9]{6}$/.test(cached)) return cached;
    const tag = Math.random().toString(36).slice(2, 8);
    localStorage.setItem(KEY, tag);
    return tag;
  } catch {
    return 'anon00';
  }
}

function openProductDrawer(): void {
  const favoriteMocks = session.favoriteProducts.map((p) => {
    const full = MOCK_PRODUCTS.find((x) => x.id === p.id);
    return full ?? {
      id: p.id,
      name: p.name,
      category: p.category,
      spec: p.spec,
      brief: p.brief,
    };
  });
  productDrawer.open({
    products: MOCK_PRODUCTS,
    favorites: favoriteMocks,
    onFavoriteChange: (product, action) => {
      if (action === 'add') {
        if (!session.favoriteProducts.some((p) => p.id === product.id)) {
          session.favoriteProducts.push({
            id: product.id,
            name: product.name,
            category: product.category,
            spec: product.spec,
            brief: product.brief,
          });
        }
      } else {
        session.favoriteProducts = session.favoriteProducts.filter(
          (p) => p.id !== product.id,
        );
      }
      const actionLabel = action === 'add' ? '已收藏商品' : '已取消收藏';
      session.messages.push({
        role: 'doctor',
        text: `${actionLabel}：${product.name}`,
        timestamp: Date.now(),
        action: {
          kind: 'product-favorite',
          productId: product.id,
          productName: product.name,
          category: product.category,
          spec: product.spec,
          brief: product.brief,
          action,
        },
      });
      updateActionBarFavoriteCount();
      scrollChatToBottom();
    },
  });
}

function updateActionBarFavoriteCount(): void {
  const btn = rootEl.querySelector<HTMLButtonElement>(
    'button[data-action="open-products"]',
  );
  if (!btn) return;
  let countEl = btn.querySelector<HTMLSpanElement>('.action-count');
  if (session.favoriteProducts.length > 0) {
    if (!countEl) {
      countEl = document.createElement('span');
      countEl.className = 'action-count tabular';
      btn.appendChild(countEl);
    }
    countEl.textContent = String(session.favoriteProducts.length);
  } else if (countEl) {
    countEl.remove();
  }
}

function bindModalEvents(root: HTMLElement): void {
  const mask = root.querySelector<HTMLDivElement>('.modal-mask');
  if (!mask) return;

  const closeModal = () => {
    session.activeModal = null;
    render(root);
  };

  mask.addEventListener('click', (e: MouseEvent) => {
    if ((e.target as HTMLElement).dataset.close === 'mask') closeModal();
  });
  root.querySelectorAll<HTMLButtonElement>('.modal-close').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });

  // 检验单：结构化表单
  const labForm = root.querySelector<HTMLFormElement>('#lab-form');
  if (labForm) {
    const diagInput = labForm.querySelector<HTMLInputElement>('#lab-diag');
    const submit = labForm.querySelector<HTMLButtonElement>('#lab-submit');
    const boxes = labForm.querySelectorAll<HTMLInputElement>('.exam-cb');
    const already = new Set<string>(session.labOrders.flatMap((o) => o.items));
    const pickedSelected = new Set<string>();
    const updateSubmit = () => {
      const diagOk = (diagInput?.value ?? '').trim().length > 0;
      if (submit) submit.disabled = !(diagOk && pickedSelected.size > 0);
    };
    diagInput?.addEventListener('input', updateSubmit);
    boxes.forEach((cb) => {
      const name = cb.dataset.name ?? '';
      if (already.has(name)) return; // 已提交项禁用
      cb.addEventListener('change', () => {
        if (cb.checked) pickedSelected.add(name);
        else pickedSelected.delete(name);
        // 保持 selectedExams 兼容旧字段
        if (cb.checked) session.selectedExams.add(name);
        cb.parentElement?.classList.toggle('checked', cb.checked);
        updateSubmit();
      });
    });
    labForm.addEventListener('submit', (e: SubmitEvent) => {
      e.preventDefault();
      const diagnosis = (diagInput?.value ?? '').trim();
      const items = Array.from(pickedSelected);
      if (!diagnosis || items.length === 0) return;
      submitLabOrder(diagnosis, items);
      closeModal();
    });
  }

  // 处方：结构化表单
  const prescForm = root.querySelector<HTMLFormElement>('#presc-form');
  if (prescForm) {
    const diagInput = prescForm.querySelector<HTMLInputElement>('#presc-diag');
    const drugInput = prescForm.querySelector<HTMLInputElement>('#presc-drug');
    const usageInput = prescForm.querySelector<HTMLInputElement>('#presc-usage');
    const submit = prescForm.querySelector<HTMLButtonElement>('#presc-submit');
    const updateSubmit = () => {
      const ok =
        (diagInput?.value ?? '').trim().length > 0 &&
        (drugInput?.value ?? '').trim().length > 0 &&
        (usageInput?.value ?? '').trim().length > 0;
      if (submit) submit.disabled = !ok;
    };
    [diagInput, drugInput, usageInput].forEach((el) => el?.addEventListener('input', updateSubmit));
    prescForm.addEventListener('submit', (e: SubmitEvent) => {
      e.preventDefault();
      const diagnosis = (diagInput?.value ?? '').trim();
      const drugName = (drugInput?.value ?? '').trim();
      const usage = (usageInput?.value ?? '').trim();
      if (!diagnosis || !drugName || !usage) return;
      submitPrescription(diagnosis, drugName, usage);
      closeModal();
    });
  }
}

function handleSend(root: HTMLElement): void {
  const input = root.querySelector<HTMLTextAreaElement>('#chat-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  const now = Date.now();
  // 医生首次发言后，移除起手提示（hint: true 的系统消息）
  session.messages = session.messages.filter((m) => !m.hint);
  const doctorMsg: ChatMessage = { role: 'doctor', text, timestamp: now };
  session.messages.push(doctorMsg);
  // 医生任意提问，都视为「问诊」阶段已进行
  triggerStage('inquiry');
  // 诊断关键词自动识别 → 推进到「诊断」阶段
  const diagHit = detectDiagnosis(text, session.currentCase);
  if (diagHit) {
    triggerStage('diagnosis');
    // 首次识别或已有的置换为更精确的表达
    if (!session.detectedDiagnosis || diagHit.precise) {
      session.detectedDiagnosis = diagHit.matched;
    }
  }
  // 生活建议 / 结束 关键词检测 —— 支持病例专属 adviceKeywords
  detectExtraStages(text, session.currentCase).forEach((d) => triggerStage(d));
  // 评分层继续依赖本地关键词匹配（离线兜底），同时作为 LLM 失败时的应答备份
  const fallback = matchDialogue(text, session.currentCase);
  fallback.dimensions.forEach((d) => triggerStage(d));
  // 隐藏线索命中记入 session.discoveredClues（用于结果页 checklist）
  detectHiddenClues(text, session.currentCase).forEach((id) => {
    session.discoveredClues.add(id);
  });

  // 家长气泡先展示"思考中…"占位，等 LLM 返回后原地替换
  const pendingParent: ChatMessage = {
    role: 'parent',
    text: '',
    timestamp: now + 1,
    pending: true,
  };
  session.messages.push(pendingParent);
  input.value = '';
  render(root);
  scrollChatToBottom();

  // 构造给 LLM 的历史：doctor/parent 序列，去掉刚刚追加的 pending 和当前医生问题（当前问题作为 question 传）
  const historyForLLM = session.messages.filter(
    (m) => m !== pendingParent && m !== doctorMsg && (m.role === 'doctor' || m.role === 'parent'),
  );

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  askParent(session.currentCase, historyForLLM, text, controller.signal)
    .then(({ reply }) => {
      pendingParent.text = reply;
      pendingParent.pending = false;
    })
    .catch((err: unknown) => {
      console.warn('[askParent] fallback to local dialogue:', err);
      pendingParent.text = fallback.reply;
      pendingParent.pending = false;
    })
    .finally(() => {
      clearTimeout(timer);
      render(root);
      scrollChatToBottom();
    });
}

function scrollChatToBottom(): void {
  const list = document.querySelector<HTMLDivElement>('#chat-list');
  if (list) list.scrollTop = list.scrollHeight;
}

/** 医生提交一份处方：写入 session，追加动作气泡，触发用药阶段，家长 LLM 应答 */
function submitPrescription(diagnosis: string, drugName: string, usage: string): void {
  const now = Date.now();
  const entry: PrescriptionEntry = {
    id: `presc-${now}-${Math.random().toString(36).slice(2, 6)}`,
    diagnosis,
    drugName,
    usage,
    timestamp: now,
  };
  session.prescriptions.push(entry);
  session.selectedPrescriptions.add(drugName); // 保持兼容旧字段
  triggerStage('medication');
  const actionMsg: ChatMessage = {
    role: 'doctor',
    text: `[处方] 诊断：${diagnosis}；药品：${drugName}；用法：${usage}`,
    timestamp: now,
    action: { kind: 'prescription', diagnosis, drugName, usage },
  };
  appendDoctorActionAndAskParent(actionMsg);
}

/** 医生提交一份检验单：写入 session，追加动作气泡，家长 LLM 应答（不强制推进阶段） */
function submitLabOrder(diagnosis: string, items: string[]): void {
  const now = Date.now();
  const entry: LabOrderEntry = {
    id: `lab-${now}-${Math.random().toString(36).slice(2, 6)}`,
    diagnosis,
    items: items.slice(),
    timestamp: now,
  };
  session.labOrders.push(entry);
  items.forEach((it) => session.selectedExams.add(it));
  const actionMsg: ChatMessage = {
    role: 'doctor',
    text: `[检验单] 诊断：${diagnosis}；开具项目：${items.join('、')}`,
    timestamp: now,
    action: { kind: 'lab-order', diagnosis, items: items.slice() },
  };
  appendDoctorActionAndAskParent(actionMsg);
}

/** 追加医生动作气泡 + 家长思考中占位 + 调 LLM */
function appendDoctorActionAndAskParent(actionMsg: ChatMessage): void {
  session.messages.push(actionMsg);
  const pendingParent: ChatMessage = {
    role: 'parent',
    text: '',
    timestamp: actionMsg.timestamp + 1,
    pending: true,
  };
  session.messages.push(pendingParent);
  render(rootEl);
  scrollChatToBottom();

  const historyForLLM = session.messages.filter(
    (m) => m !== pendingParent && m !== actionMsg && (m.role === 'doctor' || m.role === 'parent'),
  );
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  askParent(session.currentCase, historyForLLM, actionMsg.text, controller.signal)
    .then(({ reply }) => {
      pendingParent.text = reply;
      pendingParent.pending = false;
    })
    .catch((err: unknown) => {
      console.warn('[askParent action] fallback:', err);
      pendingParent.text =
        actionMsg.action?.kind === 'prescription'
          ? '好的医生，请问这个药是治啥的？该怎么给孩子吃？'
          : '好的医生，我们这就去化验室。这些检查大概多久能出结果？';
      pendingParent.pending = false;
    })
    .finally(() => {
      clearTimeout(timer);
      render(rootEl);
      scrollChatToBottom();
    });
}

// ---------------- 结果页 ----------------
function renderResultPage(r: AssessmentResult, c: CaseRecord): string {
  const totalClass = r.total >= 85 ? '' : r.total >= 60 ? 'warn' : 'danger';
  const inquiryDetails = r.dimensionScores
    .map(
      (d) => `<span class="dim-chip ${d.hit ? 'hit' : ''}">${d.hit ? '✓' : '×'} ${d.label}</span>`
    )
    .join('');

  return `
    <div class="min-h-screen flex flex-col">
      ${renderResultHeader(r)}
      <main class="flex-1 px-4 lg:px-6 py-6">
        <div class="max-w-5xl mx-auto space-y-5">
          ${renderTotalCard(r, totalClass)}

          ${renderCompletenessCard(r)}

          <div class="card p-5">
            <div class="section-title text-sm mb-3">诊疗流程覆盖（${r.inquiryScore} / ${SCORE_RUBRIC.inquiryFull}）</div>
            <div class="flex flex-wrap gap-1.5 mb-2">${inquiryDetails}</div>
            <div class="text-xs" style="color:#64748b;">共 5 个阶段：问诊 · 诊断 · 用药 · 生活建议 · 结束，每完成一个阶段获得相应分值。</div>
          </div>

          ${renderHiddenCluesCard(c, session.discoveredClues)}

          ${renderPrescriptionRecordCard(session.prescriptions, c)}
          ${renderDiffCard('检验单对比', `${r.examScore} / ${SCORE_RUBRIC.examFull}`, r.examDiff)}

          <div class="card p-5">
            <div class="section-title text-sm mb-3">诊断结论（${r.diagnosisScore} / ${SCORE_RUBRIC.diagnosisFull}）</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">系统识别到</div>
                <div class="px-3 py-2 rounded-md ${r.diagnosisMatchLevel === 'matched' ? 'badge-success' : r.diagnosisMatchLevel === 'partial' ? 'badge-warn' : 'badge-danger'}">${escapeHtml(r.doctorDiagnosis || '（未识别到明确诊断）')}</div>
              </div>
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">标准诊断</div>
                <div class="px-3 py-2 rounded-md badge-neutral">${escapeHtml(c.standardDiagnosis)}</div>
              </div>
            </div>
            <div class="text-xs mt-2" style="color:#94a3b8;">诊断由系统从您的问诊消息中自动识别（命中"考虑…""诊断为…"等动词或病例的诊断关键词表）。</div>
          </div>

          <div class="card p-5">
            <div class="section-title text-sm mb-3">改进建议</div>
            <ul class="space-y-2 text-sm" style="color:#334155;">
              ${r.suggestions.map((s) => `<li class="flex gap-2"><span style="color:#0d9488;">·</span><span>${escapeHtml(s)}</span></li>`).join('')}
            </ul>
          </div>

          <div class="card p-5">
            <div class="section-title text-sm mb-3">本次病例标准答案</div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm" style="color:#334155;">
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">现病史</div>
                <div class="leading-relaxed">${escapeHtml(c.presentIllness)}</div>
              </div>
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">既往史</div>
                <div class="leading-relaxed">${escapeHtml(c.pastHistory)}</div>
              </div>
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">标准处方</div>
                <ul class="list-disc list-inside leading-relaxed">${c.standardPrescription.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
              </div>
              <div>
                <div class="text-xs mb-1" style="color:#64748b;">标准检验/影像</div>
                <ul class="list-disc list-inside leading-relaxed">${c.standardExams.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-2 pb-6">
            <button id="btn-review" class="btn btn-secondary">查看本次对话</button>
            <button id="btn-back-select" class="btn btn-secondary">返回病例选择</button>
            <button id="btn-next-case" class="btn btn-primary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              随机下一题
            </button>
          </div>
        </div>
      </main>
    </div>
  `;
}

function renderResultHeader(r: AssessmentResult): string {
  const label = r.total >= 85 ? '优秀' : r.total >= 60 ? '及格' : '不及格';
  return `
    <header class="app-header px-4 lg:px-6 py-3">
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg flex items-center justify-center" style="background:#0d9488;">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div>
            <div class="font-semibold text-base" style="color:#0f172a;">考核结果</div>
            <div class="text-xs" style="color:#64748b;">本次评估等级：<span class="font-medium">${label}</span></div>
          </div>
        </div>
      </div>
    </header>
  `;
}

function renderTotalCard(r: AssessmentResult, cls: string): string {
  const percent = Math.min(100, Math.round(r.total));
  const pclass = r.total >= 85 ? '' : r.total >= 60 ? 'warn' : 'danger';
  const bonusLine = r.hiddenClueBonus > 0
    ? `<span style="color:#10b981;">+${r.hiddenClueBonus} 隐藏线索</span>`
    : '';
  const penaltyLine = r.completenessPenalty > 0
    ? `<span style="color:#f97316;">-${r.completenessPenalty} 流程遗漏</span>`
    : '';
  const parts = [bonusLine, penaltyLine].filter(Boolean).join(' · ');
  const breakdown = parts
    ? `<div class="text-xs mt-2 tabular" style="color:#64748b;">基础 ${r.baseScore} ${parts}</div>`
    : '';
  return `
    <div class="card p-6">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4 items-center">
        <div class="col-span-2 md:col-span-1">
          <div class="text-xs mb-1" style="color:#64748b;">总分</div>
          <div class="score-num ${cls} tabular">${r.total}<span class="text-sm" style="color:#94a3b8;"> / 100</span></div>
          <div class="progress mt-3"><div class="progress-fill ${pclass}" style="width:${percent}%"></div></div>
          ${breakdown}
        </div>
        ${scoreTile('流程覆盖', r.inquiryScore, SCORE_RUBRIC.inquiryFull)}
        ${scoreTile('检验对比', r.examScore, SCORE_RUBRIC.examFull)}
        ${scoreTile('诊断准确', r.diagnosisScore, SCORE_RUBRIC.diagnosisFull)}
      </div>
    </div>
  `;
}

function scoreTile(label: string, val: number, full: number): string {
  const ratio = val / full;
  const cls = ratio >= 0.85 ? '' : ratio >= 0.6 ? 'warn' : 'danger';
  return `
    <div class="score-tile">
      <div class="text-xs mb-1" style="color:#64748b;">${label}</div>
      <div class="score-num ${cls} tabular text-xl">${val}<span class="text-xs" style="color:#94a3b8;"> / ${full}</span></div>
    </div>
  `;
}

function renderCompletenessCard(r: AssessmentResult): string {
  const { items, missedCount, penalty } = r.completeness;
  const items_html = items
    .map((it) => {
      const ok = it.done;
      const icon = ok ? '✓' : '⚠';
      const cls = ok ? 'completeness-item done' : 'completeness-item missed';
      const hint = ok
        ? ''
        : `<div class="text-xs mt-1" style="color:#94a3b8;">建议：${escapeHtml(it.suggestion)}</div>`;
      return `
        <li class="${cls}">
          <div class="flex items-start gap-2">
            <span class="completeness-icon">${icon}</span>
            <div class="flex-1">
              <div class="text-sm" style="color:${ok ? '#0f172a' : '#475569'}; font-weight:${ok ? '500' : '400'};">
                ${escapeHtml(it.label)}
                <span class="text-xs ml-2" style="color:${ok ? '#10b981' : '#f97316'};">${ok ? '已完成' : '未完成'}</span>
              </div>
              ${hint}
            </div>
          </div>
        </li>`;
    })
    .join('');
  const summary =
    missedCount === 0
      ? '<span style="color:#10b981;">诊疗流程完整（诊断 / 用药 / 生活建议均已完成）。</span>'
      : `<span style="color:#f97316;">共 ${missedCount} 项未完成，从总分中扣除 ${penalty} 分。</span>`;
  return `
    <div class="card p-5">
      <div class="flex items-center justify-between mb-3">
        <div class="section-title text-sm">流程完整性检查</div>
        <div class="text-xs tabular" style="color:#64748b;">${penalty > 0 ? `-${penalty}` : '无扣分'}</div>
      </div>
      <ul class="completeness-list space-y-2">${items_html}</ul>
      <div class="text-xs mt-3">${summary}</div>
      <div class="text-xs mt-1" style="color:#94a3b8;">仅检查诊断 / 用药 / 生活建议三项；结束问诊按钮点击即完成，问诊为默认起点。每漏 1 项扣 3 分，最多扣 10 分。</div>
    </div>
  `;
}

function renderHiddenCluesCard(c: CaseRecord, discovered: Set<string>): string {
  const clues = c.hiddenClues ?? [];
  if (clues.length === 0) return '';
  const total = clues.length;
  const hitCount = clues.filter((cl) => discovered.has(cl.id)).length;
  const items = clues
    .map((cl) => {
      const ok = discovered.has(cl.id);
      const icon = ok ? '✓' : '×';
      const cls = ok ? 'clue-item hit' : 'clue-item miss';
      const triggerHint = ok
        ? ''
        : `<div class="text-xs mt-1" style="color:#94a3b8;">建议问：${cl.triggers.slice(0, 3).map((t) => `「${t}」`).join(' / ')}</div>`;
      return `
        <li class="${cls}">
          <div class="flex items-start gap-2">
            <span class="clue-icon">${icon}</span>
            <div class="flex-1">
              <div class="text-sm" style="color:${ok ? '#0f172a' : '#475569'}; font-weight:${ok ? '500' : '400'};">${escapeHtml(cl.label)}</div>
              ${triggerHint}
            </div>
          </div>
        </li>`;
    })
    .join('');
  return `
    <div class="card p-5">
      <div class="flex items-center justify-between mb-3">
        <div class="section-title text-sm">隐藏线索问出情况</div>
        <div class="text-xs tabular" style="color:#64748b;">${hitCount} / ${total} 已问出</div>
      </div>
      <ul class="clue-list space-y-2">${items}</ul>
      <div class="text-xs mt-3" style="color:#94a3b8;">隐藏线索模拟真实门诊中家长不主动透露的关键信息，只有当您问到相关关键词时家长才会说出。</div>
    </div>
  `;
}

function renderPrescriptionRecordCard(
  prescriptions: Array<{ diagnosis: string; drugName: string; usage: string; timestamp: number }>,
  c: CaseRecord,
): string {
  const rows = prescriptions.length
    ? prescriptions
        .map(
          (p, i) => `
        <li class="flex items-start gap-2 text-sm py-2 ${i > 0 ? 'border-t border-slate-100' : ''}">
          <span class="text-xs mt-0.5 tabular" style="color:#94a3b8; min-width:42px;">${new Date(p.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</span>
          <div class="flex-1">
            <div><span style="color:#64748b;">诊断：</span>${escapeHtml(p.diagnosis)}</div>
            <div><span style="color:#64748b;">药品：</span><strong style="color:#0f172a;">${escapeHtml(p.drugName)}</strong></div>
            <div><span style="color:#64748b;">用法：</span>${escapeHtml(p.usage)}</div>
          </div>
        </li>`,
        )
        .join('')
    : '<li class="text-sm py-2" style="color:#94a3b8;">本次未开具处方</li>';
  const refList = (c.standardPrescription ?? []).map((d) => escapeHtml(d)).join('、');
  return `
    <div class="card p-5">
      <div class="flex items-center justify-between mb-3">
        <div class="section-title text-sm">用药记录<span class="text-xs font-normal ml-2" style="color:#94a3b8;">（不参与评分）</span></div>
      </div>
      <ul class="space-y-0">${rows}</ul>
      <div class="text-xs mt-3 pt-2 border-t border-slate-100" style="color:#94a3b8;">
        参考方案：${refList || '无'}
      </div>
    </div>
  `;
}

function renderDiffCard(title: string, score: string, diff: { hits: string[]; missed: string[]; extra: string[] }): string {
  return `
    <div class="card p-5">
      <div class="section-title text-sm mb-3">${title}（${score}）</div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
        <div>
          <div class="text-xs mb-1" style="color:#64748b;">命中 <span class="badge badge-success tabular">${diff.hits.length}</span></div>
          <div class="space-y-1">${diff.hits.map((h) => `<div class="px-2 py-1 rounded badge-success">${escapeHtml(h)}</div>`).join('') || '<div class="text-xs" style="color:#94a3b8;">无</div>'}</div>
        </div>
        <div>
          <div class="text-xs mb-1" style="color:#64748b;">漏项 <span class="badge badge-danger tabular">${diff.missed.length}</span></div>
          <div class="space-y-1">${diff.missed.map((h) => `<div class="px-2 py-1 rounded badge-danger">${escapeHtml(h)}</div>`).join('') || '<div class="text-xs" style="color:#94a3b8;">无</div>'}</div>
        </div>
        <div>
          <div class="text-xs mb-1" style="color:#64748b;">多余 <span class="badge badge-warn tabular">${diff.extra.length}</span></div>
          <div class="space-y-1">${diff.extra.map((h) => `<div class="px-2 py-1 rounded badge-warn">${escapeHtml(h)}</div>`).join('') || '<div class="text-xs" style="color:#94a3b8;">无</div>'}</div>
        </div>
      </div>
    </div>
  `;
}

function bindResultEvents(root: HTMLElement): void {
  root.querySelector<HTMLButtonElement>('#btn-next-case')?.addEventListener('click', () => {
    const next = pickRandomCase(session.currentCase.id);
    session = startChatSession(next);
    render(root);
  });
  root.querySelector<HTMLButtonElement>('#btn-back-select')?.addEventListener('click', () => {
    session = createInitialSession();
    render(root);
  });
  root.querySelector<HTMLButtonElement>('#btn-review')?.addEventListener('click', () => {
    const lines = session.messages.map((m) => {
      const who = m.role === 'doctor' ? '医生' : m.role === 'parent' ? '家长' : '系统';
      return `[${formatTime(m.timestamp)}] ${who}：${m.text}`;
    });
    alert(lines.join('\n\n'));
  });
}

// ---------------- 图标（内联 SVG） ----------------
function iconFlask(): string {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/></svg>`;
}
function iconPill(): string {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="8" width="20" height="8" rx="4"/><path d="M12 8v8"/></svg>`;
}
function iconStop(): string {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`;
}
function iconStar(): string {
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
}

// ---------------- 工具 ----------------
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
