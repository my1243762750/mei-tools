create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.user_roles (user_id)
select id from auth.users
on conflict do nothing;

update public.user_roles
set role = 'admin', updated_at = now()
where user_id = (select id from auth.users order by created_at limit 1)
  and not exists (
    select 1 from public.user_roles where role = 'admin'
  );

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

  insert into public.user_roles (user_id)
  values (new.id)
  on conflict do nothing;

  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

alter table public.user_roles enable row level security;

create policy "users read own role"
  on public.user_roles
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "admins insert catalog categories"
  on public.categories
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "admins update catalog categories"
  on public.categories
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "admins insert catalog tools"
  on public.tools
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "admins update catalog tools"
  on public.tools
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.user_roles to authenticated;
grant insert, update on public.categories, public.tools to authenticated;

create or replace function public.reorder_catalog_categories(category_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  update public.categories as category
  set sort_order = ordered.position * 10
  from unnest(category_ids) with ordinality as ordered(id, position)
  where category.id = ordered.id;
end;
$$;

create or replace function public.place_catalog_tool(
  tool_id uuid,
  target_category_id uuid,
  ordered_tool_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  update public.tools
  set category_id = target_category_id,
      updated_at = now()
  where id = tool_id;

  update public.tools as tool
  set sort_order = ordered.position * 10,
      updated_at = now()
  from unnest(ordered_tool_ids) with ordinality as ordered(id, position)
  where tool.id = ordered.id
    and tool.category_id = target_category_id;
end;
$$;

revoke execute on function public.is_admin() from public;
revoke execute on function public.reorder_catalog_categories(uuid[]) from public;
revoke execute on function public.place_catalog_tool(uuid, uuid, uuid[]) from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.reorder_catalog_categories(uuid[]) to authenticated;
grant execute on function public.place_catalog_tool(uuid, uuid, uuid[]) to authenticated;
