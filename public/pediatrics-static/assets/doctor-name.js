// 儿科医生姓名输入页 - 注入脚本
// 在主应用渲染病例选择页之前，先显示医生姓名输入表单
(function() {
  const NAME_KEY = 'pediatric-doctor-name';

  function getDoctorName() {
    try {
      return localStorage.getItem(NAME_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function setDoctorName(name) {
    try {
      localStorage.setItem(NAME_KEY, name.trim());
    } catch (e) { /* ignore */ }
  }

  // 注入样式
  const style = document.createElement('style');
  style.textContent = `
    .pedia-name-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f7fa;
      padding: 24px;
      font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
    }
    .pedia-name-card {
      background: #fff;
      border-radius: 12px;
      padding: 40px 32px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
    }
    .pedia-name-title {
      font-size: 20px;
      font-weight: 700;
      color: #1a1a1a;
      text-align: center;
      margin-bottom: 8px;
    }
    .pedia-name-desc {
      font-size: 14px;
      color: #666;
      text-align: center;
      margin-bottom: 32px;
    }
    .pedia-name-label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
    }
    .pedia-name-label .req {
      color: #dc2626;
      margin-left: 2px;
    }
    .pedia-name-input {
      width: 100%;
      height: 44px;
      padding: 0 14px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      font-size: 14px;
      color: #333;
      box-sizing: border-box;
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .pedia-name-input:focus {
      border-color: #37B092;
      box-shadow: 0 0 0 2px rgba(55, 176, 146, 0.15);
    }
    .pedia-name-input::placeholder {
      color: #999;
    }
    .pedia-name-error {
      color: #dc2626;
      font-size: 12px;
      margin-top: 6px;
      min-height: 16px;
    }
    .pedia-name-submit {
      width: 100%;
      height: 44px;
      margin-top: 24px;
      background: #37B092;
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s;
    }
    .pedia-name-submit:hover {
      background: #2D9A7E;
    }
    .pedia-name-submit:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    .pedia-logo-wrap {
      text-align: center;
      margin-bottom: 20px;
    }
    .pedia-logo-icon {
      display: inline-flex;
      width: 56px;
      height: 56px;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #37B092, #2D9A7E);
      border-radius: 12px;
      color: #fff;
      font-size: 24px;
      font-weight: 700;
    }
  `;
  document.head.appendChild(style);

  function renderNamePage() {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `
      <div class="pedia-name-page">
        <div class="pedia-name-card">
          <div class="pedia-logo-wrap">
            <div class="pedia-logo-icon">JD</div>
          </div>
          <div class="pedia-name-title">小儿内科问诊培训模拟</div>
          <div class="pedia-name-desc">请输入您的姓名后开始训练</div>
          <form id="pedia-name-form">
            <label class="pedia-name-label" for="pedia-name-input">
              医生姓名<span class="req">*</span>
            </label>
            <input
              type="text"
              id="pedia-name-input"
              class="pedia-name-input"
              placeholder="请输入您的姓名"
              autocomplete="name"
              maxlength="20"
            />
            <div class="pedia-name-error" id="pedia-name-error"></div>
            <button type="submit" class="pedia-name-submit" id="pedia-name-submit">
              进入训练
            </button>
          </form>
        </div>
      </div>
    `;

    const form = document.getElementById('pedia-name-form');
    const input = document.getElementById('pedia-name-input');
    const errorEl = document.getElementById('pedia-name-error');
    const submitBtn = document.getElementById('pedia-name-submit');

    input.value = getDoctorName();
    setTimeout(() => input.focus(), 50);

    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const name = input.value.trim();
      if (!name) {
        errorEl.textContent = '请输入医生姓名';
        return;
      }
      if (name.length < 2) {
        errorEl.textContent = '姓名至少 2 个字符';
        return;
      }
      setDoctorName(name);
      errorEl.textContent = '';
      submitBtn.disabled = true;
      submitBtn.textContent = '进入中...';

      // 标记已填写，触发重新渲染
      window.__pediaNameSubmitted = true;

      // 触发应用重新渲染病例选择页
      if (typeof window.__pediaTriggerAppRender === 'function') {
        window.__pediaTriggerAppRender();
      }
    });

    input.addEventListener('input', function() {
      if (errorEl.textContent) {
        errorEl.textContent = '';
      }
    });
  }

  // 拦截 session/save 请求，注入医生姓名并修正字段映射
  const originalFetch = window.fetch;
  window.fetch = function(url, options) {
    if (typeof url === 'string' && url.includes('/api/pediatrics/session/save')) {
      try {
        const body = JSON.parse(options.body);
        const name = getDoctorName();
        if (name) {
          body.doctorName = name;
        }
        // 字段映射：前端字段名 → 后端字段名
        if (body.durationSec !== undefined && body.totalTime === undefined) {
          body.totalTime = body.durationSec;
        }
        if (body.doctorTag !== undefined) {
          body.doctorTag = body.doctorTag;
        }
        options.body = JSON.stringify(body);
      } catch (e) { /* ignore */ }
    }
    return originalFetch.apply(this, arguments);
  };

  // 在 DOM 准备好后检查
  function checkAndIntercept() {
    const app = document.getElementById('app');
    if (!app) return;

    // 如果已经有姓名，不拦截
    if (getDoctorName() && !window.__pediaForceNamePage) {
      return;
    }

    // 使用 MutationObserver 监听 #app 的内容变化
    const observer = new MutationObserver(function() {
      // 检查是否渲染了病例选择页（包含"选择本次培训病例"文字）
      const text = app.innerText || '';
      if (text.includes('选择本次培训病例') || text.includes('本次培训病例')) {
        if (!getDoctorName() || window.__pediaForceNamePage) {
          observer.disconnect();
          renderNamePage();
        }
      }
    });

    observer.observe(app, { childList: true, subtree: true, characterData: true });

    // 如果初始已经渲染了内容
    setTimeout(function() {
      const text = app.innerText || '';
      if (text.includes('选择本次培训病例') || text.includes('本次培训病例')) {
        if (!getDoctorName() || window.__pediaForceNamePage) {
          observer.disconnect();
          renderNamePage();
        }
      }
    }, 100);
  }

  // 暴露重新触发渲染的方法
  window.__pediaTriggerAppRender = function() {
    // 直接重新加载页面来触发主应用渲染
    window.location.reload();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAndIntercept);
  } else {
    checkAndIntercept();
  }
})();
