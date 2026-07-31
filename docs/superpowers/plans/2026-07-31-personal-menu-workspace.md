# Personal Menu Launcher Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 `/my` 改为默认可点击跳转的个人快捷导航，并在同一页面提供编辑模式和默认工具个人覆盖。

**Architecture:** 系统工具总库保持只读，`user_menu_items` 继续记录用户选择的默认工具和自定义网站。默认工具的个人修改存入独立覆盖字段，读取时优先覆盖值；页面默认渲染查看模式，用户点击“编辑菜单”后显示现有管理功能。

**Tech Stack:** Next.js App Router、React、TypeScript、Tailwind CSS、Supabase Postgres/RLS

## Global Constraints

- 系统总库不可由普通用户修改。
- 默认工具的修改只影响当前用户。
- 不新增依赖或测试文件。
- 保持现有 RLS 和登录流程。

---

### Task 1: 增加默认工具个人覆盖数据

**Files:**
- Create: `supabase/migrations/202607310001_user_tool_overrides.sql`
- Modify: `src/types/database.ts`
- Modify: `src/types/menu.ts`
- Modify: `src/lib/menu.ts`
- Modify: `src/app/my/actions.ts`

- [ ] **Step 1:** 为 `user_menu_items` 增加 `override_name`、`override_url`、`override_description`、`override_icon_url` 字段及长度、URL、作用域约束。
- [ ] **Step 2:** 更新数据库类型和 `PersonalMenuItem.isCustomized`。
- [ ] **Step 3:** 读取菜单时优先返回个人覆盖值。
- [ ] **Step 4:** 将工具更新操作扩展到默认工具，并在服务端与系统值比较，仅保存真正不同的覆盖值。
- [ ] **Step 5:** 增加恢复默认操作，清空当前用户菜单项的覆盖字段。

### Task 2: 增加查看模式

**Files:**
- Create: `src/components/menu/personal-menu-view.tsx`
- Modify: `src/components/menu/menu-editor.tsx`
- Modify: `src/components/menu/category-section.tsx`

- [ ] **Step 1:** 新建按分类展示的三列快捷工具卡片，整张卡片可在新窗口打开网站。
- [ ] **Step 2:** `MenuEditor` 默认显示查看模式、搜索框和“编辑菜单”按钮。
- [ ] **Step 3:** 编辑模式显示新增分类、添加网站和现有管理卡片，并支持返回查看模式。
- [ ] **Step 4:** 所有默认工具和自定义网站都显示编辑入口；已覆盖的默认工具显示“恢复默认”。

### Task 3: 明确系统库到个人菜单的操作

**Files:**
- Modify: `src/components/catalog/tool-card.tsx`

- [ ] **Step 1:** 将“收藏”文案改为“加入菜单”，成功状态改为“已加入”。
- [ ] **Step 2:** 保持未登录跳转登录、重复添加和 Server Action 行为不变。

### Task 4: 验证和部署迁移

- [ ] **Step 1:** 运行 `npm run lint`、`npm run typecheck` 和 `npm run build`。
- [ ] **Step 2:** 执行 `npx supabase db push` 应用迁移。
- [ ] **Step 3:** 重新生成 Supabase 数据库类型并再次运行类型检查。
- [ ] **Step 4:** 检查公开首页和 `/my` 的查看、编辑模式及 390px 窄屏。
- [ ] **Step 5:** 提交实现。
