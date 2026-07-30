# 紧凑型工具首页执行计划

> 目标：让 Mei Tools 首页遵循通用 Mei UI System，并在首屏展示搜索、分类和 AI 工具。

## 任务 1：补充通用 Mei UI System 规范

文件：

- 修改 `/Users/apple/IdeaProjects/mei-projects/mei-ui-system/components.md`
- 修改 `/Users/apple/IdeaProjects/mei-projects/mei-ui-system/patterns.md`

步骤：

1. 为 NavBar 补充 `brand` 与 `workspace compact` 两种通用变体。
2. 明确 Workspace 默认使用紧凑导航，Marketing 使用品牌导航。
3. 复查内容不包含 Mei Tools 业务名称、页面文案或专属规则。
4. 提交 Mei UI System 修改。

## 任务 2：重做 Mei Tools 首页视觉

文件：

- 修改 `src/app/globals.css`
- 修改 `src/components/site-header.tsx`
- 修改 `src/app/page.tsx`
- 修改 `src/components/catalog/catalog-explorer.tsx`
- 修改 `src/components/catalog/tool-card.tsx`
- 必要时修改 `src/components/site-footer.tsx`

步骤：

1. 在全局样式中映射 Mei UI System 的语义颜色、阴影和深色模式。
2. 将站点头部改为紧凑 Workspace 导航。
3. 缩短 Hero，标题改为单行，减少纵向留白。
4. 将搜索、分类按钮和工具卡片统一到 Mei UI token。
5. 保持搜索、筛选、登录和收藏行为不变。
6. 运行 `npm run lint`、`npm run typecheck`、`npm run build`。
7. 在桌面与窄屏尺寸检查首页布局，确认首屏能看到 AI 工具卡片。
8. 提交 Mei Tools 修改。
