# Mei Tools Logo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 生成 B「工具格」正式 Logo，并用于页头、favicon 和 128×128 外部上传文件。

**Architecture:** 以单一 SVG 图形为视觉源，页面和 Next.js icon 使用矢量版本，PNG 从同一图形导出。页头只增加品牌图形，不改变导航逻辑。

**Tech Stack:** SVG、PNG、Next.js App Router、React、Tailwind CSS

## Global Constraints

- 使用 Mei UI System 的蓝紫色轴、几何造型、大圆角和安全留白。
- PNG 必须为 128×128 且低于 5MB。
- 不修改 Mei UI System。
- 不新增动画、业务功能或独立测试文件。

---

### Task 1: 生成正式 Logo 资产

**Files:**
- Create: `public/brand/mei-tools-mark.svg`
- Create: `public/brand/mei-tools-mark-128.png`
- Create: `src/app/icon.svg`

**Interfaces:**
- Produces: 可由页面直接引用的 `/brand/mei-tools-mark.svg`。

- [ ] **Step 1:** 创建 128×128 viewBox 的「工具格」SVG，包含渐变圆角容器、四个工具方块和中心汇聚点。
- [ ] **Step 2:** 将同一 SVG 复制为 Next.js `src/app/icon.svg`。
- [ ] **Step 3:** 从 SVG 导出 128×128 PNG。
- [ ] **Step 4:** 使用文件检查确认 PNG 尺寸和文件大小。
- [ ] **Step 5:** 提交 Logo 资产。

### Task 2: 接入页头并验证

**Files:**
- Modify: `src/components/site-header.tsx`

**Interfaces:**
- Consumes: `/brand/mei-tools-mark.svg`。

- [ ] **Step 1:** 在“梅工具”文字前加入 28px Logo，保持 56px 导航高度。
- [ ] **Step 2:** 运行 `npm run lint` 和 `npm run typecheck`。
- [ ] **Step 3:** 运行 `npm run build`。
- [ ] **Step 4:** 在桌面和 390px 窄屏检查页头、favicon 与横向溢出。
- [ ] **Step 5:** 提交页面接入。
