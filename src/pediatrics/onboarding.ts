/**
 * 首次使用引导（Onboarding Tour）
 * - 半透明遮罩 + 分步高亮气泡
 * - localStorage 记忆是否已经看过；右上角「?」按钮可随时唤起
 */

interface TourStep {
  /** 目标元素的 data-tour 属性值，为空则显示为中心弹窗 */
  target?: string;
  title: string;
  text: string;
  /** 气泡相对目标的方向；auto 时优先在目标下方，空间不足时切到上方 */
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto' | 'center';
}

const STORAGE_KEY = 'pediatric-inquiry-onboarding-v1';

const STEPS: TourStep[] = [
  {
    target: 'case-info',
    title: '① 患儿基本信息',
    text: '这里是接诊病例的基本信息，包括姓名、年龄、主诉。您可以随时下拉查看现病史、体格所见等详情。',
    placement: 'bottom',
  },
  {
    target: 'stages',
    title: '② 诊疗流程指引',
    text: '5 个阶段提示您当前应该做什么。系统会根据您的对话与操作自动推进阶段——它只是提示，不会阻挡您跳阶操作。',
    placement: 'bottom',
  },
  {
    target: 'chat',
    title: '③ 与家长对话',
    text: '直接向家长提问病史。输入问题后回车发送，AI 会扮演家长自然回复。也可以点下方快捷问句一键填入。',
    placement: 'auto',
  },
  {
    target: 'toolbar',
    title: '④ 处方 / 检验 / 结束',
    text: '想开药 → 开处方；想做检查 → 开检验单；问完准备好后点『结束问诊』出评分报告。三个按钮随时可用，无需完成前一步。',
    placement: 'top',
  },
  {
    title: '⑤ 准备好了？',
    text: '整个流程都是自由的，可以跳阶、可以随时结束。评分报告会告诉您哪一步遗漏、如何改进。祝接诊顺利 👨‍⚕️',
    placement: 'center',
  },
];

export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    /* ignore */
  }
}

let activeIndex = 0;
let overlayEl: HTMLDivElement | null = null;
let bubbleEl: HTMLDivElement | null = null;
let highlightedEl: Element | null = null;

function cleanup(): void {
  overlayEl?.remove();
  bubbleEl?.remove();
  overlayEl = null;
  bubbleEl = null;
  if (highlightedEl) {
    highlightedEl.classList.remove('onboarding-highlight');
    highlightedEl = null;
  }
  window.removeEventListener('resize', reposition);
  window.removeEventListener('scroll', reposition, true);
  document.removeEventListener('keydown', onKey);
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') finish();
  else if (e.key === 'ArrowRight' || e.key === 'Enter') next();
  else if (e.key === 'ArrowLeft') prev();
}

function finish(): void {
  markSeen();
  cleanup();
}

function next(): void {
  if (activeIndex >= STEPS.length - 1) {
    finish();
    return;
  }
  activeIndex += 1;
  renderStep();
}

function prev(): void {
  if (activeIndex <= 0) return;
  activeIndex -= 1;
  renderStep();
}

function reposition(): void {
  if (!bubbleEl) return;
  const step = STEPS[activeIndex];
  if (!step.target) {
    bubbleEl.style.left = '50%';
    bubbleEl.style.top = '50%';
    bubbleEl.style.transform = 'translate(-50%, -50%)';
    return;
  }
  const target = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
  if (!target) {
    bubbleEl.style.left = '50%';
    bubbleEl.style.top = '50%';
    bubbleEl.style.transform = 'translate(-50%, -50%)';
    return;
  }
  const rect = target.getBoundingClientRect();
  const bubbleRect = bubbleEl.getBoundingClientRect();
  const gap = 16;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let placement = step.placement ?? 'auto';
  if (placement === 'auto') {
    placement = rect.bottom + bubbleRect.height + gap < vh ? 'bottom' : 'top';
  }
  let top = 0;
  let left = 0;
  if (placement === 'bottom') {
    top = rect.bottom + gap;
    left = rect.left + rect.width / 2 - bubbleRect.width / 2;
  } else if (placement === 'top') {
    top = rect.top - bubbleRect.height - gap;
    left = rect.left + rect.width / 2 - bubbleRect.width / 2;
  } else if (placement === 'left') {
    top = rect.top + rect.height / 2 - bubbleRect.height / 2;
    left = rect.left - bubbleRect.width - gap;
  } else if (placement === 'right') {
    top = rect.top + rect.height / 2 - bubbleRect.height / 2;
    left = rect.right + gap;
  } else {
    top = vh / 2 - bubbleRect.height / 2;
    left = vw / 2 - bubbleRect.width / 2;
  }
  top = Math.max(12, Math.min(top, vh - bubbleRect.height - 12));
  left = Math.max(12, Math.min(left, vw - bubbleRect.width - 12));
  bubbleEl.style.left = `${left}px`;
  bubbleEl.style.top = `${top}px`;
  bubbleEl.style.transform = 'none';
}

function renderStep(): void {
  if (!overlayEl || !bubbleEl) return;
  const step = STEPS[activeIndex];
  if (highlightedEl) {
    highlightedEl.classList.remove('onboarding-highlight');
    highlightedEl = null;
  }
  if (step.target) {
    const target = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    if (target) {
      target.classList.add('onboarding-highlight');
      highlightedEl = target;
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  const isLast = activeIndex === STEPS.length - 1;
  const isFirst = activeIndex === 0;
  bubbleEl.innerHTML = `
    <button class="tour-close" data-tour-action="skip" aria-label="跳过引导">×</button>
    <div class="tour-title">${step.title}</div>
    <div class="tour-text">${step.text}</div>
    <div class="tour-footer">
      <div class="tour-progress">
        ${STEPS.map((_, i) => `<span class="${i === activeIndex ? 'tour-dot active' : 'tour-dot'}"></span>`).join('')}
      </div>
      <div class="tour-actions">
        <button class="tour-btn tour-btn-ghost" data-tour-action="skip">跳过引导</button>
        ${isFirst ? '' : '<button class="tour-btn tour-btn-ghost" data-tour-action="prev">上一步</button>'}
        <button class="tour-btn tour-btn-primary" data-tour-action="${isLast ? 'finish' : 'next'}">
          ${isLast ? '我知道了' : '下一步 →'}
        </button>
      </div>
    </div>
  `;
  bubbleEl.querySelectorAll<HTMLButtonElement>('[data-tour-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.tourAction;
      if (act === 'skip' || act === 'finish') finish();
      else if (act === 'prev') prev();
      else if (act === 'next') next();
    });
  });
  requestAnimationFrame(reposition);
}

export function startOnboarding(): void {
  cleanup();
  activeIndex = 0;
  overlayEl = document.createElement('div');
  overlayEl.className = 'onboarding-overlay';
  overlayEl.addEventListener('click', (e) => {
    if (e.target === overlayEl) return; // 遮罩点击不关闭，避免误触
  });
  bubbleEl = document.createElement('div');
  bubbleEl.className = 'onboarding-bubble';
  document.body.appendChild(overlayEl);
  document.body.appendChild(bubbleEl);
  window.addEventListener('resize', reposition);
  window.addEventListener('scroll', reposition, true);
  document.addEventListener('keydown', onKey);
  renderStep();
}

/** 供右上角「?」帮助按钮调用 */
export function reopenOnboarding(): void {
  startOnboarding();
}
