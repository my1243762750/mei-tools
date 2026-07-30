# 紧凑首页与通用导航规范设计

## 目标

将梅工具首页从营销落地页密度调整为紧凑工具工作台，并补全 `mei-ui-system` 的通用导航密度规则。

## Mei UI System 变更

只修改通用规范，不加入项目名称或业务规则：

- `components.md`：将 `NavBar` 拆分为 `brand` 与 `workspace compact` 两种通用变体。
- `brand` 保留主色背景、反色文字和展示型字号。
- `workspace compact` 使用页面或高层背景、弱底边框、`base/lg` 字号、`md` 垂直内边距和 Tertiary 导航操作。
- `patterns.md`：Workspace / Analytics 明确优先使用紧凑导航；Marketing / Landing 使用品牌型导航。
- 不新增颜色、间距、字号、圆角或阴影值，全部复用现有 Token。

## 梅工具首页变更

- 页面按 Workspace / Content 混合模式实现，主密度为紧凑。
- 顶栏使用 `workspace compact` 导航。
- Hero 标题改为单行 `常用在线工具，一站找到`，使用 `typography.size.4xl`；副标题使用 `typography.size.base`。
- Hero 上下间距使用 `spacing.scale.10`，移除强制换行和大面积空白。
- 搜索框、分类切换、分类区块和工具卡映射 Mei UI Token。
- 工具卡使用 `border-radius.scale.lg`、`shadow.scale.sm`、`spacing.semantic.inset.lg`，移除固定最小高度。
- 首屏应能看到搜索、分类和第一行 AI 工具卡。

## 主题与兼容

- 在项目全局样式中集中映射 Mei UI light/dark Token。
- 保持现有搜索、筛选、登录、收藏和外链行为不变。
- 移动端不产生横向页面滚动；分类栏可横向滚动。

## 验证

- 以桌面和窄屏截图检查 Hero 高度、首屏内容和视觉层级。
- 验证首页搜索、分类筛选和工具外链。
- 运行类型检查、Lint 和生产构建。
