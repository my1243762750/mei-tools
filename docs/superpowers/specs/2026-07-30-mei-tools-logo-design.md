# Mei Tools Logo 设计

## 目标

为 Mei Tools 补充符合 Mei UI System 的子项目 Logo，并用于页头、favicon 和外部上传。

## 视觉方案

采用已确认的 B「工具格」：

- 蓝紫渐变大圆角方形容器。
- 四个圆角方块代表不同工具入口。
- 中心圆点代表工具汇聚与统一导航。
- 图形不依赖文字，保证 16–128px 小尺寸清晰。

## 资产

- `public/brand/mei-tools-mark.svg`：页面使用的矢量源文件。
- `public/brand/mei-tools-mark-128.png`：128×128、透明背景、低于 5MB，供第三方平台上传。
- `src/app/icon.svg`：Next.js 浏览器图标。

## 页面接入

- 页头品牌入口使用 28px Logo，并保留“梅工具”文字。
- 保持当前 56px 紧凑导航高度。
- Logo 与文字间距使用现有 4px 间距体系。
- 不改变登录、菜单和导航行为。

## 范围

- Logo 仅属于 Mei Tools 子项目。
- 不修改 Mei UI System 的母品牌资产或通用规则。
- 不新增动画或额外品牌页面。

## 验证

- 检查 SVG、PNG 和 favicon 可正常显示。
- 确认 PNG 为 128×128 且小于 5MB。
- 运行 lint、typecheck 和生产构建。
- 桌面及窄屏检查页头尺寸与对齐。
