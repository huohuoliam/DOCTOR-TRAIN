# AGENTS.md - 京东医生成长平台

## 项目概览
京东医生成长平台是面向在线问诊平台医生的成长工具，采用**顶部导航 + 单页纵向滚动**的布局，提供 AI 模拟训练、成长路径、快速入门规则学习、联系我们四大功能模块。

## 技术栈
- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **包管理器**: pnpm

## 构建与运行
```bash
# 开发
pnpm dev

# 构建
pnpm build

# 生产
pnpm start
```

## 目录结构
```
src/
├── app/
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 主页面（顶部导航+单页滚动+训练仓子页面）
│   └── api/
│       └── training/chat/route.ts  # 训练仓流式 API
├── components/
│   ├── top-nav.tsx            # 顶部导航栏（4大板块锚点跳转）
│   ├── training-page.tsx      # AI模拟训练仓模块（8科室卡片网格）
│   ├── growth-path-page.tsx   # 接单成长路径模块（三步流程+快速入门入口）
│   ├── quickstart-page.tsx    # 快速入门模块（5个纵向编号模块）
│   ├── contact-page.tsx       # 联系我们模块（6卡片+邮件反馈）
│   ├── case-select-panel.tsx  # 病例选择子页面
│   └── training-chat-panel.tsx # 训练聊天子页面
├── lib/
│   └── utils.ts           # 通用工具函数
└── ...
```

## 页面架构（核心）

### 主页面（单页纵向滚动）
所有模块在同一个长页面上从上到下依次排列，顶部导航为**锚点跳转**（平滑滚动到对应区域）：

| 序号 | 区域 | 内容 |
|------|------|------|
| 0 | Banner | 绿色渐变 + 平台标语 + 主标题 |
| 1 | AI模拟训练仓 | 8个科室卡片网格（2行4列） |
| 2 | 接单成长路径 | 三步流程 + 快速入门5个入口卡片 |
| 3 | 快速入门 | 5个纵向编号模块（服务规范/质检规则/智能问答/排班要求/激励结算） |
| 4 | 联系我们 | 6种联系方式卡片 + 邮件反馈 |

### 顶部导航栏
- 左侧：绿色方形 JD Logo + 平台名称
- 右侧：4个导航项（AI模拟训练仓、接单成长路径、快速入门、联系我们）
- 滚动时自动高亮当前所在区域
- 训练仓子页面时显示返回按钮

### 训练仓三级导航（子页面）
点击妇科等站内科室后进入独立子页面：
1. **科室列表** → 主页面中的训练仓模块
2. **病例选择** → `CaseSelectPanel`（按科室展示病例列表，带"继续训练"角标）
3. **聊天界面** → `TrainingChatPanel`（流式SSE对话 + 快捷按钮）

## 核心模块

### AI模拟训练仓 (training-page.tsx)
- 白色卡片容器，标题+说明+科室网格
- 8个科室卡片（2行4列），马卡龙色圆形图标
- 科室类型：external（外链新标签）、internal（站内病例选择）、todo（待开发）
- 已配置：皮肤科（外链）、妇科（站内3病例）、儿科（外链）

### 训练聊天 (training-chat-panel.tsx)
- 流式输出（SSE），打字机效果
- 快捷按钮：开始、继续问诊、结束问诊
- 心跳看门狗（8秒超时）+ AbortController 取消
- 聊天记录持久化（父组件 chatHistory map）
- 重新开始、手动重置功能

### 快速入门 (quickstart-page.tsx)
**5 个纵向编号模块**（不是 Tab！）：
1. **极速问诊服务规范**：基础服务要求（绿）+ 服务管控规则（红），关键词红绿高亮
2. **平台质检规则**：3列网格，15个粉色违规卡片，带编号和后果
3. **智能问答**：施工中占位
4. **排班值班要求**：提报班次（蓝）、按时打卡（橙）、开诊时长（绿），带粉色警告提示框
5. **激励结算规则**：服务激励规则 + 加分/扣分并列卡片 + 时薪表格 + 扣费规则

### 接单成长路径 (growth-path-page.tsx)
- 三步流程卡片（学习→模拟→上岗），箭头连接
- 快速入门 5 个入口卡片

### 联系我们 (contact-page.tsx)
- 6张联系卡片：科室运营、技术支持、质检申诉、财务结算、医疗事务、反馈建议
- 底部邮件反馈模块

## 设计规范
参见 `DESIGN.md` - 医疗绿主色、顶部导航、卡片模块化、红绿高亮关键词。

## 代码风格指南
- 严格 TypeScript，禁止 `any`
- 客户端组件使用 `"use client"` 指令
- 使用 Tailwind CSS 内联样式，遵循 DESIGN.md 中的 Design Tokens
- 组件使用函数式 React + Hooks
- 所有交互按钮统一 8px 圆角、150ms 过渡动画

## 后端 API

### 数据持久化（Supabase）
所有科室训练数据统一持久化到 Supabase Postgres，**换浏览器/跨设备共享**。

三张核心表：
1. **training_records** — 通用训练记录（妇科、呼吸内科、耳鼻喉、眼科、感染科、男科）
2. **pedia_training_sessions** — 儿科院训练会话
3. **dept_sessions** — 通用科室会话表（皮肤科2、消化内科等），用 `department` 字段区分科室，扩展数据存 `data` JSONB

### 通用训练记录 API

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/training-records` | 保存训练记录 |
| GET | `/api/training-records?id=xxx` | 单条记录详情 |
| DELETE | `/api/training-records/:id` | 删除记录 |
| PUT | `/api/training-records/:id/evaluate` | 评估记录 |
| POST | `/api/training-records/admin/login` | 管理后台登录 |
| GET | `/api/training-records/admin/list` | 管理列表（X-Admin-Token 鉴权） |
| GET | `/api/training-records/admin/stats` | 管理统计 |
| GET | `/api/training-records/admin/export` | 导出 CSV |

### 皮肤科2 API (`/api/dermatology2/data/*`)
- `POST sessions` — 创建会话
- `GET sessions` — 会话列表（分页）
- `GET session-detail?id=xxx` — 会话详情（含消息）
- `GET/POST messages` — 消息列表/添加
- `POST evaluations` — 保存评估
- `GET stats` — 统计数据

### 消化内科 API (`/api/gastroenterology/`)
- `POST records` — 保存训练记录
- `GET records` — 管理列表（需 admin cookie 鉴权）
- `PUT records/evaluate` — 评估记录
- `GET records/export` — 导出 CSV/JSON
- `POST consult` — 问诊对话引擎（流式不流式都有）
- `admin/login` / `admin/logout` / `admin/session` — 管理后台鉴权

### POST /api/training/chat
- **功能**：训练仓流式对话（代理扣子 Bot OpenAPI）
- **参数**：`messages`, `userId`, `dept`(科室key), `caseIndex`(病例索引)
- **返回**：SSE 流式响应，`data: {content: "..."}` 格式
- **环境变量**：`COZE_WORKLOAD_API_TOKEN`
