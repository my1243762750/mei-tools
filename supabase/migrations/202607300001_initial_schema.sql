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
    select 1
    from public.user_categories
    where id = category_id
      and user_id = target_user
      and is_system = false
  ) then
    raise exception 'CATEGORY_NOT_DELETABLE';
  end if;

  select id
  into fallback_id
  from public.user_categories
  where user_id = target_user and is_system = true;

  update public.user_menu_items
  set user_category_id = fallback_id, updated_at = now()
  where user_id = target_user and user_category_id = category_id;

  delete from public.user_categories
  where id = category_id
    and user_id = target_user
    and is_system = false;
end;
$$;

alter table public.categories enable row level security;
alter table public.tools enable row level security;
alter table public.user_categories enable row level security;
alter table public.user_menu_items enable row level security;

create policy "catalog categories are public"
  on public.categories
  for select
  to anon, authenticated
  using (true);

create policy "catalog tools are public"
  on public.tools
  for select
  to anon, authenticated
  using (true);

create policy "users read own categories"
  on public.user_categories
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "users insert own categories"
  on public.user_categories
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id and is_system = false);

create policy "users update own non-system categories"
  on public.user_categories
  for update
  to authenticated
  using ((select auth.uid()) = user_id and is_system = false)
  with check ((select auth.uid()) = user_id and is_system = false);

create policy "users delete own non-system categories"
  on public.user_categories
  for delete
  to authenticated
  using ((select auth.uid()) = user_id and is_system = false);

create policy "users read own menu items"
  on public.user_menu_items
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "users insert own menu items"
  on public.user_menu_items
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "users update own menu items"
  on public.user_menu_items
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "users delete own menu items"
  on public.user_menu_items
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.categories, public.tools to anon, authenticated;

grant select, insert, update, delete
  on public.user_categories, public.user_menu_items
  to authenticated;

revoke execute on function public.delete_user_category(uuid) from public;
grant execute on function public.delete_user_category(uuid) to authenticated;
