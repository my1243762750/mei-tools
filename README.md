<p align="center">
  <img src="public/brand/mei-tools-mark.svg" alt="Mei Tools" width="88" />
</p>

<h1 align="center">Mei Tools</h1>

<p align="center">
  一个用于发现、收藏和管理常用在线工具的个人工具箱。
</p>

## 项目简介

Mei Tools 按分很好, 不是?类整理常用在线工具，支持用户登录、收藏工具、自定义分类，并维护专属个人菜单。

## 技术栈

- Next.js 16、React 19、TypeScript、Tailwind CSS
- Supabase Postgres、Auth、Row Level Security
- Vercel

## 项目结构

```text
mei-tools/
├── public/brand/              # 品牌图标
├── src/
│   ├── app/                   # 页面、路由与 Server Actions
│   ├── components/
│   │   ├── catalog/           # 工具目录组件
│   │   └── menu/              # 个人菜单组件
│   ├── lib/                   # 业务逻辑与 Supabase 客户端
│   └── types/                 # TypeScript 类型定义
├── supabase/
│   ├── migrations/            # 数据库迁移
│   └── config.toml            # Supabase 配置
├── .env.example               # 环境变量示例
└── package.json               # 依赖与脚本
```

## 本地启动

```bash
npm install
npm run dev
```

访问 `http://localhost:3100`。数据库使用云端 Supabase，本地无需安装 PostgreSQL 或 Supabase。还有其他的, 这是随便写的;

## 环境变量

首次执行 `npm run dev` 会根据 `.env.example` 自动创建 `.env.local`。填写以下配置：

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3100
```

## 部署

1. 创建 Supabase 项目并执行 `npx supabase link --project-ref <项目 ID>`。
2. 执行 `npx supabase db push`，应用 `supabase/migrations/` 中的迁移。
3. 将 GitHub 仓库导入 Vercel，并配置上述环境变量。
4. 将 `NEXT_PUBLIC_SITE_URL` 设置为正式域名，并在 Supabase Auth 中添加对应回调地址。
5. 在每个 Supabase 项目的 Auth 邮件设置中分别配置 Resend SMTP：主机 `smtp.resend.com`、端口 `465`、用户 `resend`、密码使用 Resend API Key；API Key 不写入仓库或 `NEXT_PUBLIC_*` 环境变量。
