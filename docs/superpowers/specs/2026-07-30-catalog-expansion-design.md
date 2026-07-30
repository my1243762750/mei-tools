# 工具目录扩展设计

## 目标

在公共工具目录中新增两个功能分类，保留现有数据、用户菜单和收藏。

## 分类与工具

### 部署托管

| 工具 | 地址 | 功能标签 |
| --- | --- | --- |
| Vercel | https://vercel.com/ | 前端、全栈 |
| Netlify | https://www.netlify.com/ | 前端、静态站点 |
| Cloudflare Pages | https://pages.cloudflare.com/ | 前端、静态站点 |
| Render | https://render.com/ | 后端、全栈 |
| Railway | https://railway.com/ | 后端、数据库 |
| Fly.io | https://fly.io/ | 后端、容器 |
| Supabase | https://supabase.com/ | 数据库、后端 |
| Neon | https://neon.com/ | PostgreSQL、数据库 |
| MongoDB Atlas | https://www.mongodb.com/products/platform/atlas-database | MongoDB、数据库 |

### AI 对话

| 工具 | 地址 |
| --- | --- |
| ChatGPT | https://chatgpt.com/ |
| Gemini | https://gemini.google.com/ |
| 豆包 | https://www.doubao.com/chat/ |
| DeepSeek | https://chat.deepseek.com/ |
| 文心一言 | https://wenxin.baidu.com/ |
| 通义千问 | https://www.qianwen.com/qianwen/ |

## 实现

- 新增一份幂等 Supabase 迁移，不修改已应用的历史迁移。
- 分类按功能命名为 `部署托管` 和 `AI 对话`。
- 工具使用官网地址，定价标记为 `freemium`，登录标记为需要登录，处理方式标记为服务端。
- 使用 URL 唯一约束保证重复执行不会产生重复工具。

## 验证

- 迁移预检只包含新增迁移。
- 迁移后目录包含 10 个分类、35 个工具。
- 首页能搜索新增工具，生产构建通过。
