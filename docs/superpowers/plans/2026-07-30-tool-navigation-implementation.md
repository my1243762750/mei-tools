# Tool Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a public tool directory with Supabase-backed authentication and per-user custom menus.

**Architecture:** Next.js App Router renders the public catalog and authenticated personal menu. Supabase provides hosted Postgres, email magic-link authentication, Row Level Security, and transactional database functions; Vercel hosts Preview and Production deployments with separate environment variables.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind CSS, Supabase Postgres/Auth/JavaScript SDK, Vercel, npm.

## Global Constraints

- Classify tools only by function, never by user identity.
- Visitors can browse the public catalog without authentication.
- Personal menus require authentication and synchronize across devices.
- Local and Vercel Preview use the Supabase development project; Vercel Production uses a separate production project.
- Do not install local PostgreSQL or run a local Supabase Docker stack.
- Do not expose or commit Supabase secret keys.
- Do not create standalone test files unless the user explicitly requests them.
- Validate every task with the listed lint, type, build, SQL, or manual checks.

---

## Planned File Structure

```text
.
├── .env.example                         # Non-secret environment variable names
├── .gitignore                           # Excludes local secrets and build output
├── package.json                         # Scripts and runtime dependencies
├── src
│   ├── app
│   │   ├── actions/favorites.ts          # Save a catalog tool
│   │   ├── auth/callback/route.ts        # Magic-link PKCE callback
│   │   ├── login/actions.ts             # Login server action
│   │   ├── login/page.tsx                # Login form and result message
│   │   ├── my/actions.ts                 # Personal-menu mutations
│   │   ├── my/loading.tsx                # Personal-menu loading state
│   │   ├── my/page.tsx                   # Protected personal-menu page
│   │   ├── error.tsx                     # Recoverable application error UI
│   │   ├── globals.css                   # Global theme and utility styles
│   │   ├── layout.tsx                    # Root metadata and shared shell
│   │   ├── page.tsx                      # Public catalog page
│   │   ├── robots.ts                     # robots.txt
│   │   └── sitemap.ts                    # sitemap.xml
│   ├── components
│   │   ├── catalog/catalog-explorer.tsx  # Client search and category filter
│   │   ├── catalog/tool-card.tsx         # Public tool card and favorite action
│   │   ├── menu/menu-editor.tsx           # Personal menu search and controls
│   │   ├── site-footer.tsx                # Third-party affiliation disclaimer
│   │   └── site-header.tsx                # Navigation and auth state
│   ├── lib
│   │   ├── auth.ts                        # Shared authenticated-user guard
│   │   ├── catalog.ts                     # Public catalog query
│   │   ├── menu.ts                        # Personal-menu query
│   │   ├── supabase/client.ts             # Browser Supabase client
│   │   ├── supabase/proxy.ts              # Auth cookie refresh
│   │   ├── supabase/server.ts             # Server Supabase client
│   │   └── validation.ts                  # Text and URL validation
│   ├── proxy.ts                           # Next.js auth proxy entry point
│   └── types
│       ├── actions.ts                     # Shared server-action result
│       ├── catalog.ts                     # Catalog view models
│       ├── database.ts                    # Generated Supabase database types
│       └── menu.ts                        # Personal-menu view models
└── supabase
    ├── config.toml                        # Remote project linkage metadata
    └── migrations
        ├── 202607300001_initial_schema.sql
        └── 202607300002_catalog.sql
```

---

### Task 1: Scaffold the Next.js Application

**Files:**
- Create: `.gitignore`
- Create: `.env.example`
- Create: `package.json`
- Create: `package-lock.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `eslint.config.mjs`
- Create: `postcss.config.mjs`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `start`, `lint`, and `typecheck`.
- Produces: environment variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL`.

- [x] **Step 1: Generate a clean Next.js scaffold without touching the existing Git history**

```bash
SCAFFOLD_DIR=$(mktemp -d /private/tmp/mei-tools-next.XXXXXX)
npx create-next-app@latest "$SCAFFOLD_DIR" \
  --ts --tailwind --eslint --app --src-dir \
  --import-alias "@/*" --use-npm --disable-git --yes
cp "$SCAFFOLD_DIR/package.json" "$SCAFFOLD_DIR/package-lock.json" .
cp "$SCAFFOLD_DIR/tsconfig.json" "$SCAFFOLD_DIR/next.config.ts" .
cp "$SCAFFOLD_DIR/eslint.config.mjs" "$SCAFFOLD_DIR/postcss.config.mjs" .
cp "$SCAFFOLD_DIR/.gitignore" .
cp -R "$SCAFFOLD_DIR/src" .
cp -R "$SCAFFOLD_DIR/public" .
```

Expected: the existing `docs/` directory and Git history remain unchanged.

- [x] **Step 2: Install Supabase dependencies**

```bash
npm install @supabase/supabase-js @supabase/ssr
npm install --save-dev supabase
```

- [x] **Step 3: Add a type-check script to `package.json`**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit"
  }
}
```

- [x] **Step 4: Create `.env.example`**

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=replace-with-publishable-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- [x] **Step 5: Ensure `.gitignore` excludes local secrets**

```gitignore
.env
.env.local
.env.*.local
!.env.example
```

- [x] **Step 6: Replace scaffold content with the minimum Chinese application shell**

`src/app/layout.tsx` must export metadata with title `梅工具` and description `常用在线工具导航与个人工具菜单`.

`src/app/page.tsx` must initially render:

```tsx
export default function HomePage() {
  return <main>工具目录正在初始化</main>
}
```

- [x] **Step 7: Verify the scaffold**

```bash
npm run lint
npm run typecheck
npm run build
```

Expected: all three commands exit with code 0.

- [x] **Step 8: Commit**

```bash
git add .gitignore .env.example package.json package-lock.json tsconfig.json \
  next.config.ts eslint.config.mjs postcss.config.mjs public src
git commit -m "chore: scaffold Next.js application"
```

---

### Task 2: Create the Supabase Schema, Security Policies, and Catalog

**Files:**
- Create: `supabase/config.toml`
- Create: `supabase/migrations/202607300001_initial_schema.sql`
- Create: `supabase/migrations/202607300002_catalog.sql`
- Create: `src/types/database.ts`

**Interfaces:**
- Produces tables: `categories`, `tools`, `user_categories`, `user_menu_items`.
- Produces function: `public.delete_user_category(category_id uuid) returns void`.
- Produces trigger: `public.handle_new_user()` creates the system category `未分类`.
- Produces public read access for catalog tables and owner-only access for personal tables.

- [x] **Step 1: Initialize Supabase project metadata without starting Docker**

```bash
npx supabase init
```

Expected: `supabase/config.toml` exists; do not run `supabase start`.

- [x] **Step 2: Create the schema migration**

`supabase/migrations/202607300001_initial_schema.sql` must contain:

```sql
create extension if not exists pgcrypto;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 50),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.tools (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null check (char_length(trim(name)) between 1 and 80),
  url text not null unique check (
    char_length(url) <= 2048 and url ~* '^https?://'
  ),
  description text not null default '' check (char_length(description) <= 200),
  icon_url text check (
    icon_url is null or
    (char_length(icon_url) <= 2048 and icon_url ~* '^https?://')
  ),
  tags text[] not null default '{}',
  pricing_type text not null check (
    pricing_type in ('free', 'freemium', 'paid')
  ),
  requires_login boolean not null default false,
  processing_type text not null check (
    processing_type in ('local', 'server', 'unknown')
  ),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 50),
  is_system boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create unique index user_categories_name_unique
  on public.user_categories (user_id, lower(trim(name)));

create unique index user_categories_system_unique
  on public.user_categories (user_id)
  where is_system;

create table public.user_menu_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_category_id uuid not null,
  tool_id uuid references public.tools(id) on delete cascade,
  custom_name text check (
    custom_name is null or char_length(trim(custom_name)) between 1 and 80
  ),
  custom_url text check (
    custom_url is null or
    (char_length(custom_url) <= 2048 and custom_url ~* '^https?://')
  ),
  custom_description text check (
    custom_description is null or char_length(custom_description) <= 200
  ),
  custom_icon_url text check (
    custom_icon_url is null or
    (char_length(custom_icon_url) <= 2048 and custom_icon_url ~* '^https?://')
  ),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (user_category_id, user_id)
    references public.user_categories(id, user_id) on delete restrict,
  check (
    (
      tool_id is not null
      and custom_name is null
      and custom_url is null
      and custom_description is null
      and custom_icon_url is null
    )
    or
    (tool_id is null and custom_name is not null and custom_url is not null)
  )
);

create unique index user_menu_items_tool_unique
  on public.user_menu_items (user_id, tool_id)
  where tool_id is not null;

create index tools_category_order_idx
  on public.tools (category_id, sort_order);
create index user_categories_order_idx
  on public.user_categories (user_id, sort_order);
create index user_menu_items_order_idx
  on public.user_menu_items (user_id, user_category_id, sort_order);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_categories (user_id, name, is_system, sort_order)
  values (new.id, '未分类', true, 0)
  on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.user_categories (user_id, name, is_system, sort_order)
select id, '未分类', true, 0
from auth.users
on conflict do nothing;

create or replace function public.delete_user_category(category_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  target_user uuid := auth.uid();
  fallback_id uuid;
begin
  if not exists (
    select 1 from public.user_categories
    where id = category_id
      and user_id = target_user
      and is_system = false
  ) then
    raise exception 'CATEGORY_NOT_DELETABLE';
  end if;

  select id into fallback_id
  from public.user_categories
  where user_id = target_user and is_system = true;

  update public.user_menu_items
  set user_category_id = fallback_id, updated_at = now()
  where user_id = target_user and user_category_id = category_id;

  delete from public.user_categories
  where id = category_id and user_id = target_user and is_system = false;
end;
$$;

alter table public.categories enable row level security;
alter table public.tools enable row level security;
alter table public.user_categories enable row level security;
alter table public.user_menu_items enable row level security;

create policy "catalog categories are public"
  on public.categories for select to anon, authenticated using (true);
create policy "catalog tools are public"
  on public.tools for select to anon, authenticated using (true);

create policy "users read own categories"
  on public.user_categories for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "users insert own categories"
  on public.user_categories for insert to authenticated
  with check ((select auth.uid()) = user_id and is_system = false);
create policy "users update own non-system categories"
  on public.user_categories for update to authenticated
  using ((select auth.uid()) = user_id and is_system = false)
  with check ((select auth.uid()) = user_id and is_system = false);
create policy "users delete own non-system categories"
  on public.user_categories for delete to authenticated
  using ((select auth.uid()) = user_id and is_system = false);

create policy "users read own menu items"
  on public.user_menu_items for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "users insert own menu items"
  on public.user_menu_items for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "users update own menu items"
  on public.user_menu_items for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "users delete own menu items"
  on public.user_menu_items for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.categories, public.tools to anon, authenticated;
grant select, insert, update, delete
  on public.user_categories, public.user_menu_items to authenticated;
revoke execute on function public.delete_user_category(uuid) from public;
grant execute on function public.delete_user_category(uuid) to authenticated;
```

- [x] **Step 3: Create the catalog migration**

`supabase/migrations/202607300002_catalog.sql` must insert the eight categories and twenty tools from the approved design. Use one `values` CTE for categories and one `values` CTE for tools, then `on conflict` updates so the migration data remains deterministic.

The category insert is:

```sql
insert into public.categories (name, slug, description, sort_order)
values
  ('图片工具', 'image', '图片裁剪、压缩、编辑与背景处理', 10),
  ('PDF 与文档', 'pdf-document', 'PDF 与常用文档处理', 20),
  ('格式转换', 'conversion', '常用文件格式转换', 30),
  ('文本处理', 'text', '文本比较、编辑与预览', 40),
  ('开发工具', 'developer', '开发、调试与数据处理', 50),
  ('设计工具', 'design', '图片设计、白板与图表', 60),
  ('网络工具', 'network', '网络测速、DNS 与 IP 查询', 70),
  ('效率工具', 'productivity', '二维码、时间与计算', 80)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order;
```

The tool CTE must use this exact shape:

```sql
with seed(
  category_slug, name, url, description, tags,
  pricing_type, requires_login, processing_type, sort_order
) as (
  values
    ('image', 'iLoveIMG', 'https://www.iloveimg.com/crop-image',
     '图片裁剪、缩放、压缩', array['图片','裁剪'], 'freemium', false, 'server', 10),
    ('image', 'Squoosh', 'https://squoosh.app/',
     '浏览器本地图片压缩与格式转换', array['图片','压缩'], 'free', false, 'local', 20),
    ('image', 'remove.bg', 'https://www.remove.bg/',
     '自动移除图片背景', array['图片','抠图'], 'freemium', false, 'server', 30),
    ('pdf-document', 'PDF24 Tools', 'https://tools.pdf24.org/',
     'PDF 合并、拆分、压缩、转换', array['PDF','文档'], 'free', false, 'server', 10),
    ('pdf-document', 'iLovePDF', 'https://www.ilovepdf.com/',
     'PDF 编辑、转换、整理', array['PDF','文档'], 'freemium', false, 'server', 20),
    ('conversion', 'CloudConvert', 'https://cloudconvert.com/',
     '文档、图片、音视频和压缩包转换', array['转换','文件'], 'freemium', false, 'server', 10),
    ('conversion', 'Convertio', 'https://convertio.co/',
     '多格式文件转换', array['转换','文件'], 'freemium', false, 'server', 20),
    ('text', 'Diffchecker', 'https://www.diffchecker.com/',
     '文本差异比较', array['文本','Diff'], 'freemium', false, 'server', 10),
    ('text', 'Markdown Live Preview', 'https://markdownlivepreview.com/',
     'Markdown 实时预览', array['Markdown','预览'], 'free', false, 'local', 20),
    ('developer', 'JSONLint', 'https://jsonlint.com/',
     'JSON 校验与格式化', array['JSON','校验'], 'free', false, 'local', 10),
    ('developer', 'regex101', 'https://regex101.com/',
     '正则表达式编写和调试', array['正则','调试'], 'free', false, 'server', 20),
    ('developer', 'CyberChef', 'https://gchq.github.io/CyberChef/',
     '编码、解码和数据转换', array['编码','解码'], 'free', false, 'local', 30),
    ('design', 'Photopea', 'https://www.photopea.com/',
     '浏览器在线图片编辑', array['设计','图片'], 'freemium', false, 'local', 10),
    ('design', 'Excalidraw', 'https://excalidraw.com/',
     '在线白板和手绘风格图表', array['白板','图表'], 'free', false, 'local', 20),
    ('network', 'DNSChecker', 'https://dnschecker.org/',
     'DNS 传播检查', array['DNS','网络'], 'free', false, 'server', 10),
    ('network', 'Fast.com', 'https://fast.com/',
     '网络测速', array['测速','网络'], 'free', false, 'server', 20),
    ('network', 'IPAddress.com', 'https://www.ipaddress.com/',
     'IP、域名和网络查询', array['IP','域名'], 'free', false, 'server', 30),
    ('productivity', 'QRCode Monkey', 'https://www.qrcode-monkey.com/',
     '二维码生成', array['二维码','生成'], 'free', false, 'server', 10),
    ('productivity', 'Time.is', 'https://time.is/',
     '时间和时区查询', array['时间','时区'], 'free', false, 'server', 20),
    ('productivity', 'Calculator.net', 'https://www.calculator.net/',
     '常用在线计算器', array['计算器','计算'], 'free', false, 'server', 30)
)
insert into public.tools (
  category_id, name, url, description, tags,
  pricing_type, requires_login, processing_type, sort_order
)
select
  categories.id, seed.name, seed.url, seed.description, seed.tags,
  seed.pricing_type, seed.requires_login, seed.processing_type, seed.sort_order
from seed
join public.categories on categories.slug = seed.category_slug
on conflict (url) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  tags = excluded.tags,
  pricing_type = excluded.pricing_type,
  requires_login = excluded.requires_login,
  processing_type = excluded.processing_type,
  sort_order = excluded.sort_order,
  updated_at = now();
```

- [ ] **Step 4: Generate TypeScript database types after linking the development project**

```bash
read -r "MEI_DEV_PROJECT_REF?Development Supabase project ref: "
npx supabase link --project-ref "$MEI_DEV_PROJECT_REF"
npx supabase db push --dry-run
npx supabase db push
npx supabase gen types typescript --linked > src/types/database.ts
```

Expected: dry-run lists two migrations; push succeeds; generated types contain all four tables.

- [ ] **Step 5: Verify RLS manually with two Supabase test accounts**

Run SQL as each authenticated account through the application:

```sql
select * from public.user_categories;
select * from public.user_menu_items;
```

Expected: each account sees only its own rows and exactly one system category named `未分类`.

- [x] **Step 6: Commit**

```bash
git add supabase src/types/database.ts
git commit -m "feat: add Supabase schema and tool catalog"
```

---

### Task 3: Add Supabase SSR Clients and Magic-Link Authentication

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/proxy.ts`
- Create: `src/lib/auth.ts`
- Create: `src/proxy.ts`
- Create: `src/app/auth/callback/route.ts`
- Create: `src/app/login/actions.ts`
- Create: `src/app/login/page.tsx`
- Create: `src/components/site-header.tsx`
- Create: `src/types/actions.ts`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Produces: `createClient()` browser and server factories.
- Produces: `requestMagicLink(formData: FormData): Promise<void>`.
- Produces: `/auth/callback?code=...&next=/my`.
- Produces: authenticated navigation state in `SiteHeader`.
- Produces: `requireUser(next?: string)` and shared `ActionResult`.

- [x] **Step 1: Create browser and server Supabase clients**

`src/lib/supabase/client.ts`:

```ts
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
```

`src/lib/supabase/server.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components cannot write cookies; the proxy refreshes them.
          }
        },
      },
    },
  );
}
```

- [x] **Step 2: Add the auth cookie proxy**

`src/proxy.ts`:

```ts
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

`src/lib/supabase/proxy.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  await supabase.auth.getClaims();
  return response;
}
```

- [x] **Step 3: Implement the magic-link server action**

`src/app/login/actions.ts` must:

```ts
"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requestMagicLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const next = String(formData.get("next") ?? "/my");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(`/login?error=invalid-email&next=${encodeURIComponent(next)}`);
  }

  const origin = (await headers()).get("origin")!;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    redirect(`/login?error=send-failed&next=${encodeURIComponent(next)}`);
  }
  redirect(`/login?sent=1&next=${encodeURIComponent(next)}`);
}
```

- [x] **Step 4: Add the shared action result and authentication guard**

`src/types/actions.ts`:

```ts
export type ActionResult = { ok: true } | { ok: false; error: string };
```

`src/lib/auth.ts`:

```ts
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireUser(next = "/my") {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { supabase, userId };
}
```

- [x] **Step 5: Implement the PKCE callback**

`src/app/auth/callback/route.ts` must validate `next` as a same-site path beginning with `/`, exchange the `code` with `exchangeCodeForSession(code)`, and redirect to `/login?error=callback-failed` on failure.

```ts
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const requestedNext = request.nextUrl.searchParams.get("next") ?? "/my";
  const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//")
    ? requestedNext
    : "/my";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }

  return NextResponse.redirect(
    new URL("/login?error=callback-failed", request.url),
  );
}
```

- [x] **Step 6: Build the login page and shared header**

The login page must provide an email field, preserve `next`, display deterministic Chinese messages for `sent`, `invalid-email`, `send-failed`, and `callback-failed`, and never reveal whether an email already exists.

The header must show `登录` for visitors and `我的菜单` plus `退出` for authenticated users. The logout action calls `supabase.auth.signOut()` and redirects to `/`.

- [ ] **Step 7: Verify authentication**

```bash
npm run lint
npm run typecheck
npm run build
```

Manual checks:

1. Request a magic link on localhost.
2. Complete login and confirm redirect to `/my`.
3. Refresh and confirm the session persists.
4. Log out and confirm the public catalog remains accessible.

- [x] **Step 8: Commit**

```bash
git add src/lib/supabase src/proxy.ts src/app/auth src/app/login \
  src/lib/auth.ts src/types/actions.ts src/components/site-header.tsx \
  src/app/layout.tsx
git commit -m "feat: add Supabase magic-link authentication"
```

---

### Task 4: Implement the Public Tool Catalog

**Files:**
- Create: `src/types/catalog.ts`
- Create: `src/lib/catalog.ts`
- Create: `src/components/catalog/catalog-explorer.tsx`
- Create: `src/components/catalog/tool-card.tsx`
- Create: `src/app/actions/favorites.ts`
- Create: `src/lib/validation.ts`
- Modify: `src/app/page.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Produces: `getCatalog(): Promise<CategoryWithTools[]>`.
- Produces: `CategoryWithTools` and `CatalogTool` view models.
- Produces: client-side category filtering and normalized text search.
- Produces: `favoriteTool(previousState, formData): Promise<ActionResult>`.
- Consumes: Supabase `categories` and `tools` public SELECT policies.

- [x] **Step 1: Define catalog view models**

```ts
export type CatalogTool = {
  id: string;
  name: string;
  url: string;
  description: string;
  iconUrl: string | null;
  tags: string[];
  pricingType: "free" | "freemium" | "paid";
  requiresLogin: boolean;
  processingType: "local" | "server" | "unknown";
};

export type CategoryWithTools = {
  id: string;
  name: string;
  slug: string;
  description: string;
  tools: CatalogTool[];
};
```

- [x] **Step 2: Implement the public catalog query**

`getCatalog()` must query categories ordered by `sort_order`, nested tools ordered by `sort_order`, map snake_case database fields into the view models, and throw `CATALOG_LOAD_FAILED` when Supabase returns an error.

```ts
import { createClient } from "@/lib/supabase/server";
import type { CategoryWithTools } from "@/types/catalog";

export async function getCatalog(): Promise<CategoryWithTools[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select(`
      id, name, slug, description, sort_order,
      tools (
        id, name, url, description, icon_url, tags,
        pricing_type, requires_login, processing_type, sort_order
      )
    `)
    .order("sort_order")
    .order("sort_order", { referencedTable: "tools" });

  if (error) throw new Error("CATALOG_LOAD_FAILED");

  return data.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    tools: category.tools.map((tool) => ({
      id: tool.id,
      name: tool.name,
      url: tool.url,
      description: tool.description,
      iconUrl: tool.icon_url,
      tags: tool.tags,
      pricingType: tool.pricing_type,
      requiresLogin: tool.requires_login,
      processingType: tool.processing_type,
    })),
  }));
}
```

- [x] **Step 3: Implement deterministic search normalization**

`src/lib/validation.ts`:

```ts
export function normalizeSearch(value: string) {
  return value.trim().toLocaleLowerCase("zh-CN");
}

export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
```

- [x] **Step 4: Implement catalog favorite action**

`src/app/actions/favorites.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import type { ActionResult } from "@/types/actions";

export async function favoriteTool(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const toolId = String(formData.get("toolId") ?? "");
  const { supabase, userId } = await requireUser("/");
  const { data: category, error: categoryError } = await supabase
    .from("user_categories")
    .select("id")
    .eq("user_id", userId)
    .eq("is_system", true)
    .single();

  if (categoryError) return { ok: false, error: "操作失败，请重试" };

  const { error } = await supabase.from("user_menu_items").insert({
    user_id: userId,
    user_category_id: category.id,
    tool_id: toolId,
  });

  if (error?.code === "23505") {
    return { ok: false, error: "该工具已收藏" };
  }
  if (error) return { ok: false, error: "操作失败，请重试" };

  revalidatePath("/");
  revalidatePath("/my");
  return { ok: true };
}
```

- [x] **Step 5: Build `ToolCard`**

Each card must render:

- name, description, first-letter fallback icon;
- price label: `免费`, `部分免费`, or `付费`;
- login label only when required;
- processing label: `本地处理`, `上传处理`, or `未知`;
- third-party anchor with `target="_blank"` and `rel="noopener noreferrer"`;
- favorite form for authenticated users and a `/login?next=/` link for visitors.

Authenticated cards must bind the server action with:

```tsx
const [favoriteState, favoriteAction, favoritePending] = useActionState(
  favoriteTool,
  { ok: true } as ActionResult,
);

<form action={favoriteAction}>
  <input type="hidden" name="toolId" value={tool.id} />
  <button type="submit" disabled={favoritePending}>收藏</button>
  {!favoriteState.ok && <p role="alert">{favoriteState.error}</p>}
</form>
```

- [x] **Step 6: Build `CatalogExplorer`**

The client component accepts:

```ts
type Props = {
  categories: CategoryWithTools[];
  authenticated: boolean;
};
```

It must support:

- `全部` plus eight category buttons;
- search over tool name, description, and tags;
- combined category and search filtering;
- a no-results state;
- visible result count.

- [x] **Step 7: Render the catalog from `src/app/page.tsx`**

The Server Component must call `getCatalog()`, call `getClaims()` only to determine whether to show favorite controls, and render the catalog without requiring login.

- [ ] **Step 8: Verify public behavior**

```bash
npm run lint
npm run typecheck
npm run build
```

Manual checks:

1. All eight categories and twenty tools render.
2. Searching `PDF`, `图片`, and `JSON` returns the expected cards.
3. Category and search filters combine correctly.
4. Third-party links open in a new tab.
5. Visitors are sent to login when they try to save a tool.

- [x] **Step 9: Commit**

```bash
git add src/types/catalog.ts src/lib/catalog.ts src/lib/validation.ts \
  src/app/actions/favorites.ts src/components/catalog src/app/page.tsx \
  src/app/globals.css
git commit -m "feat: add searchable public tool catalog"
```

---

### Task 5: Implement Personal Menu Queries and Mutations

**Files:**
- Create: `src/types/menu.ts`
- Create: `src/lib/menu.ts`
- Create: `src/app/my/actions.ts`
- Create: `src/app/my/page.tsx`
- Create: `src/app/my/loading.tsx`

**Interfaces:**
- Produces: `getPersonalMenu(userId: string): Promise<PersonalCategory[]>`.
- Produces actions: `createCategory`, `renameCategory`, `deleteCategory`, `createCustomItem`, `updateCustomItem`, `deleteMenuItem`, `moveCategory`, `moveMenuItem`.
- Consumes: shared `requireUser()` and `ActionResult` from Task 3.
- Consumes: `favoriteTool()` from Task 4.
- Consumes: `delete_user_category` Supabase RPC and owner-only RLS policies.

- Mutation signatures:

```ts
type MenuAction = (
  previousState: ActionResult,
  formData: FormData,
) => Promise<ActionResult>;

export declare const createCategory: MenuAction;
export declare const renameCategory: MenuAction;
export declare const deleteCategory: MenuAction;
export declare const createCustomItem: MenuAction;
export declare const updateCustomItem: MenuAction;
export declare const deleteMenuItem: MenuAction;
export declare const moveCategory: MenuAction;
export declare const moveMenuItem: MenuAction;
```

- [x] **Step 1: Define personal-menu view models**

```ts
export type PersonalMenuItem = {
  id: string;
  source: "catalog" | "custom";
  name: string;
  url: string;
  description: string;
  iconUrl: string | null;
  sortOrder: number;
};

export type PersonalCategory = {
  id: string;
  name: string;
  isSystem: boolean;
  sortOrder: number;
  items: PersonalMenuItem[];
};
```

- [x] **Step 2: Implement `getPersonalMenu`**

Query `user_categories` filtered by `user_id`, ordered by `sort_order`, and include `user_menu_items` with the referenced `tools`. Map catalog-backed and custom rows into one `PersonalMenuItem` shape. Throw `MENU_LOAD_FAILED` on query errors.

```ts
import { createClient } from "@/lib/supabase/server";
import type { PersonalCategory } from "@/types/menu";

export async function getPersonalMenu(
  userId: string,
): Promise<PersonalCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_categories")
    .select(`
      id, name, is_system, sort_order,
      user_menu_items (
        id, tool_id, custom_name, custom_url, custom_description,
        custom_icon_url, sort_order,
        tools (name, url, description, icon_url)
      )
    `)
    .eq("user_id", userId)
    .order("sort_order")
    .order("sort_order", { referencedTable: "user_menu_items" });

  if (error) throw new Error("MENU_LOAD_FAILED");

  return data.map((category) => ({
    id: category.id,
    name: category.name,
    isSystem: category.is_system,
    sortOrder: category.sort_order,
    items: category.user_menu_items.map((item) => ({
      id: item.id,
      source: item.tool_id ? "catalog" : "custom",
      name: item.tools?.name ?? item.custom_name!,
      url: item.tools?.url ?? item.custom_url!,
      description: item.tools?.description ?? item.custom_description ?? "",
      iconUrl: item.tools?.icon_url ?? item.custom_icon_url,
      sortOrder: item.sort_order,
    })),
  }));
}
```

- [x] **Step 3: Use the shared authentication guard**

Import `requireUser` from `@/lib/auth` and `ActionResult` from `@/types/actions`. Every mutation must call `requireUser("/my")` and `revalidatePath("/my")`.

- [x] **Step 4: Implement category mutations**

- `createCategory`: trim the name, require 1–50 characters, insert with `sort_order = current maximum + 10`.
- `renameCategory`: reject system categories and enforce the same name limit.
- `deleteCategory`: call `rpc("delete_user_category", { category_id })`.
- `moveCategory`: load non-system category IDs in order, swap with the adjacent ID for direction `up` or `down`, then update their two `sort_order` values.

Database unique violations must return `分类名称已存在`; all other failures return `操作失败，请重试`.

- [x] **Step 5: Implement item mutations**

- `createCustomItem`: require name 1–80, description at most 200, and an `http` or `https` URL at most 2048.
- `createCustomItem`: when an icon URL is provided, require `http` or `https` and at most 2048 characters.
- `updateCustomItem`: only update rows whose `tool_id` is null and apply the same field validation as creation.
- `deleteMenuItem`: delete by `id` and `user_id`.
- `moveMenuItem`: swap adjacent `sort_order` values within the same category.

- [x] **Step 6: Protect and render `/my`**

`src/app/my/page.tsx` must call `getClaims()`, redirect visitors to `/login?next=/my`, then load the current user's categories. `loading.tsx` must display `正在加载个人菜单…`.

- [ ] **Step 7: Verify data behavior before building the editor UI**

Use temporary HTML forms in `/my` to call each action once, then verify in Supabase:

1. A catalog tool is saved under `未分类`.
2. Duplicate favorite is rejected.
3. A custom category and custom tool can be created.
4. Deleting the category moves its tool to `未分类`.
5. A second user cannot see or mutate the first user's rows.

- [x] **Step 8: Commit**

```bash
git add src/types/menu.ts src/lib/menu.ts src/app/my
git commit -m "feat: add personal menu data operations"
```

---

### Task 6: Build the Personal Menu Editor

**Files:**
- Create: `src/components/menu/menu-editor.tsx`
- Modify: `src/app/my/page.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `PersonalCategory[]` and all Task 5 server actions.
- Produces: searchable personal menu with create, edit, delete, and ordering controls.

- [x] **Step 1: Build category controls**

`MenuEditor` must:

- show all categories in `sortOrder`;
- visually mark `未分类`;
- disable rename/delete for the system category;
- create and rename categories with inline forms;
- require confirmation before category deletion;
- provide accessible `上移` and `下移` buttons.

Start the component with this stable interface:

```tsx
"use client";

import { useMemo, useState } from "react";
import type { PersonalCategory } from "@/types/menu";

type Props = {
  initialCategories: PersonalCategory[];
};

export function MenuEditor({ initialCategories }: Props) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase("zh-CN");
  const categories = useMemo(
    () => initialCategories.map((category) => ({
      ...category,
      items: category.items.filter((item) =>
        `${item.name} ${item.description}`
          .toLocaleLowerCase("zh-CN")
          .includes(normalizedQuery),
      ),
    })),
    [initialCategories, normalizedQuery],
  );

  return (
    <section aria-labelledby="personal-menu-title">
      <h1 id="personal-menu-title">我的菜单</h1>
      <label>
        搜索个人工具
        <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div>
        {categories.map((category) => (
          <section key={category.id} aria-labelledby={`category-${category.id}`}>
            <h2 id={`category-${category.id}`}>{category.name}</h2>
            {category.items.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.name}
              </a>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}
```

Add the category controls to each rendered section using the server actions defined in Task 5.

- [x] **Step 2: Build custom tool forms**

The add/edit form must expose:

```text
名称（必填）
网址（必填）
简介（可选）
图标网址（可选）
所属分类（必填）
```

It must preserve entered values when a server action returns a validation error and show the returned Chinese error beside the form.

- [x] **Step 3: Build personal search and tool controls**

Search must match personal tool name and description. Each tool must provide:

- third-party link with `noopener noreferrer`;
- edit only for custom tools;
- delete with confirmation;
- accessible `上移` and `下移` buttons.

- [x] **Step 4: Add responsive and keyboard-visible styling**

Use Tailwind classes and minimal `globals.css` variables. Verify:

- one-column cards on narrow screens;
- two or three columns on wider screens;
- visible focus rings;
- no horizontal overflow at 320 px width;
- controls remain usable without drag-and-drop.

- [ ] **Step 5: Verify the complete personal-menu flow**

```bash
npm run lint
npm run typecheck
npm run build
```

Manual checks:

1. Create, rename, reorder, and delete a category.
2. Add, edit, reorder, and delete a custom tool.
3. Search personal tools.
4. Refresh and confirm persistence.
5. Log into another browser profile and confirm cross-device synchronization.

- [x] **Step 6: Commit**

```bash
git add src/components/menu src/app/my src/app/globals.css
git commit -m "feat: add personal menu editor"
```

---

### Task 7: Add Error States, SEO, and Third-Party Disclaimer

**Files:**
- Create: `src/app/error.tsx`
- Create: `src/app/robots.ts`
- Create: `src/app/sitemap.ts`
- Create: `src/components/site-footer.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Produces: retryable error UI, `/robots.txt`, `/sitemap.xml`, canonical site metadata, and legal disclaimer.
- Consumes: `NEXT_PUBLIC_SITE_URL`.

- [x] **Step 1: Add recoverable error UI**

`error.tsx` must be a Client Component showing `加载失败，请重试` and a button calling `reset()`.

```tsx
"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main>
      <h1>加载失败，请重试</h1>
      <button type="button" onClick={reset}>重试</button>
    </main>
  );
}
```

- [x] **Step 2: Add robots and sitemap routes**

```ts
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
```

`robots.ts` allows `/`, disallows `/my`, and references `${siteUrl}/sitemap.xml`. `sitemap.ts` returns only the public home URL.

```ts
import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function buildRobots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/my" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

export function buildSitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, lastModified: new Date() }];
}
```

Export `buildRobots` as the default from `robots.ts` and `buildSitemap` as the default from `sitemap.ts`; keep each file focused on one route.

- [x] **Step 3: Finalize root metadata**

The root layout must set:

- title template `%s | 梅工具`;
- default title `梅工具`;
- description `常用在线工具导航与个人工具菜单`;
- metadata base from `NEXT_PUBLIC_SITE_URL`;
- Chinese document language;
- responsive viewport.

- [x] **Step 4: Add the footer disclaimer**

Render:

```text
本站仅提供第三方工具索引，与所收录服务不存在隶属关系。
```

No third-party logo may imply endorsement; missing icons use the tool name initial.

- [ ] **Step 5: Verify metadata and failure behavior**

```bash
npm run lint
npm run typecheck
npm run build
```

Manual checks:

1. Open `/robots.txt` and `/sitemap.xml`.
2. Confirm `/my` is disallowed from indexing.
3. Temporarily use an invalid development Supabase URL and confirm the retry UI.
4. Restore the correct environment variables before committing.

- [x] **Step 6: Commit**

```bash
git add src/app/error.tsx src/app/robots.ts src/app/sitemap.ts \
  src/components/site-footer.tsx src/app/layout.tsx src/app/globals.css
git commit -m "feat: add SEO and application error states"
```

---

### Task 8: Configure Development and Production Supabase Projects

**Files:**
- Create locally only: `.env.local`
- Modify: Supabase Auth redirect URL configuration in both hosted projects
- Modify: Vercel Preview and Production environment variables

**Interfaces:**
- Produces: local/Preview development environment and isolated Production environment.
- Consumes: the same two SQL migrations from Task 2.

- [ ] **Step 1: Create two hosted Supabase projects**

Create:

```text
mei-tools-development
mei-tools-production
```

Choose regions close to the target users and record each project reference, URL, publishable key, and database password in a password manager.

- [ ] **Step 2: Configure development environment variables**

Create `.env.local` with the exact development Project URL and publishable key copied from the Supabase Connect dialog. Set `NEXT_PUBLIC_SITE_URL` to `http://localhost:3000`. Enter secrets locally; do not place their values in the plan, shell history, or chat.

- [ ] **Step 3: Apply migrations to development**

```bash
read -r "MEI_DEV_PROJECT_REF?Development Supabase project ref: "
npx supabase link --project-ref "$MEI_DEV_PROJECT_REF"
npx supabase db push --dry-run
npx supabase db push
```

Expected: both migrations are applied and the catalog contains 8 categories and 20 tools.

- [ ] **Step 4: Apply the same migrations to production**

```bash
read -r "MEI_PROD_PROJECT_REF?Production Supabase project ref: "
npx supabase link --project-ref "$MEI_PROD_PROJECT_REF"
npx supabase db push --dry-run
npx supabase db push
```

Expected: production schema matches development; no development user rows are copied.

- [ ] **Step 5: Configure Auth redirect allow lists**

Development Supabase:

```text
http://localhost:3000/**
https://*.vercel.app/**
```

Production Supabase:

```text
the final HTTPS production domain followed by /**
```

- [ ] **Step 6: Re-link the repository to development**

```bash
npx supabase link --project-ref "$MEI_DEV_PROJECT_REF"
npx supabase migration list
```

Expected: local and development remote migration histories match.

- [ ] **Step 7: Verify environment isolation**

Create one development user and one production user. Confirm that neither account nor personal menu appears in the other Supabase project.

- [ ] **Step 8: Commit only non-secret project metadata if changed**

```bash
git status --short
git add supabase/config.toml
git commit -m "chore: configure Supabase project metadata"
```

Do not add `.env.local`.

---

### Task 9: Deploy to Vercel and Run Final Acceptance

**Files:**
- No application files expected unless verification finds a defect.
- Configure: Vercel project, domain, Preview environment, Production environment.

**Interfaces:**
- Produces: public Vercel Production deployment.
- Consumes: Git repository, production Supabase project, and all acceptance criteria.

- [ ] **Step 1: Import the Git repository into Vercel**

Use framework preset `Next.js`, package manager `npm`, build command `npm run build`, and output defaults.

- [ ] **Step 2: Configure Vercel environment variables**

In the Vercel dashboard, add the development Supabase URL/key to the Preview scope and the production Supabase URL/key to the Production scope. Set `NEXT_PUBLIC_SITE_URL` to the assigned Preview URL in Preview and the final custom or Vercel domain in Production. Paste values only into Vercel's secret input fields.

- [ ] **Step 3: Run local verification immediately before deployment**

```bash
npm run lint
npm run typecheck
npm run build
git status --short
```

Expected: all commands succeed and the worktree is clean.

- [ ] **Step 4: Deploy Preview and run smoke checks**

Verify:

1. Public catalog loads without login.
2. Eight categories and twenty tools appear.
3. Search and category filters work.
4. Magic-link login returns to the Preview domain.
5. Favorite, custom category, custom tool, edit, delete, and ordering work.
6. A second user cannot access the first user's personal data.
7. `/robots.txt` and `/sitemap.xml` respond successfully.

- [ ] **Step 5: Deploy Production and repeat critical checks**

Verify public catalog, login callback, personal-menu persistence, RLS isolation, third-party links, mobile width, and error handling against the production Supabase project.

- [ ] **Step 6: Record deployment details**

Add the production URL and deployment date to the execution status section at the end of this plan. Do not create a separate README.

- [ ] **Step 7: Final commit if verification required changes**

```bash
git add -p
git commit -m "fix: resolve deployment verification issues"
```

If no files changed, do not create an empty commit.

---

## Execution Status

- Current phase: Application code complete through Task 7; cloud setup and end-to-end verification pending.
- Completed tasks: 1 / 9 fully verified; Tasks 2–7 implemented with cloud-dependent checks pending.
- Current task: Task 8 — Configure Development and Production Supabase Projects.
- Production URL: Not deployed.
- Last updated: 2026-07-30.
