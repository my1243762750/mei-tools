# Personal Menu Workspace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让个人菜单编辑入口清晰，并将现有编辑页面统一为 Mei UI 紧凑工作台。

**Architecture:** 沿用现有 Supabase、RLS、Server Actions 和菜单数据结构，只调整页头入口和个人菜单组件视觉。公开首页继续负责工具发现，`/my` 负责个人编辑。

**Tech Stack:** Next.js App Router、React、TypeScript、Tailwind CSS、Supabase

## Global Constraints

- 不修改数据库、RLS 和 Server Actions。
- 不新增功能、依赖或测试文件。
- 使用现有 Mei 语义 Token。
- 桌面双栏，390px 窄屏单栏且无横向溢出。

---

### Task 1: 强化个人菜单入口和页面层级

**Files:**
- Modify: `src/components/site-header.tsx`
- Modify: `src/app/my/page.tsx`

- [ ] **Step 1:** 将登录后的“我的菜单”改为紧凑的品牌色入口。
- [ ] **Step 2:** 将 `/my` 标题、说明和页面背景映射到 Mei 语义 Token。
- [ ] **Step 3:** 检查登录与退出行为未改变。

### Task 2: 统一个人菜单编辑组件

**Files:**
- Modify: `src/components/menu/menu-editor.tsx`
- Modify: `src/components/menu/category-section.tsx`
- Modify: `src/components/menu/action-button-form.tsx`

- [ ] **Step 1:** 将新增分类、添加网站和搜索区域改为紧凑工作台样式。
- [ ] **Step 2:** 将分类卡片、网站卡片、编辑表单和空状态映射到 Mei 语义 Token。
- [ ] **Step 3:** 保留所有现有表单字段、Server Actions 和确认流程。

### Task 3: 验证

- [ ] **Step 1:** 运行 `npm run lint`。
- [ ] **Step 2:** 运行 `npm run typecheck`。
- [ ] **Step 3:** 运行 `npm run build`。
- [ ] **Step 4:** 检查桌面和 390px 窄屏的 `/my` 页面。
- [ ] **Step 5:** 提交实现。
