# 梅工具

按功能整理常用在线工具，并支持登录用户创建分类、收藏工具和维护个人菜单。

## 技术栈

- Next.js、React、TypeScript、Tailwind CSS
- Supabase Postgres、Auth、Row Level Security
- Vercel

## 本地启动

```bash
npm run dev
```

访问 `http://localhost:3000`。数据库使用云端 Supabase，本地无需安装 PostgreSQL 或 Supabase。

## 首次配置

先执行 `npm install`。首次运行 `npm run dev` 会自动创建 `.env.local`，然后填写：

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## 部署

1. 创建 Supabase 项目并执行 `npx supabase link --project-ref <项目 ID>`。
2. 执行 `npx supabase db push`，应用 `supabase/migrations/` 中的迁移。
3. 将仓库导入 Vercel，配置上述环境变量。
4. 将 `NEXT_PUBLIC_SITE_URL` 设置为正式域名，并在 Supabase Auth 中添加对应回调地址。
