alter table public.user_categories
  add column is_pinned boolean not null default false,
  add column archived_at timestamptz,
  add column source_kind text not null default 'manual',
  add column external_id text;

alter table public.user_categories
  add constraint user_categories_source_kind_check
  check (source_kind in ('manual', 'browser_bookmark'));

create unique index user_categories_external_source_unique
  on public.user_categories (user_id, source_kind, external_id)
  where external_id is not null;

alter table public.user_menu_items
  add column source_kind text not null default 'manual',
  add column external_id text;

update public.user_menu_items
set source_kind = 'catalog'
where tool_id is not null;

alter table public.user_menu_items
  add constraint user_menu_items_source_kind_check
  check (
    (tool_id is not null and source_kind = 'catalog')
    or
    (tool_id is null and source_kind in ('manual', 'browser_bookmark'))
  );

drop index if exists public.user_menu_items_tool_unique;

create unique index user_menu_items_workspace_tool_unique
  on public.user_menu_items (user_id, user_category_id, tool_id)
  where tool_id is not null;

create unique index user_menu_items_external_source_unique
  on public.user_menu_items (user_id, source_kind, external_id)
  where external_id is not null;

create or replace function public.reorder_user_categories(category_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  update public.user_categories as category
  set sort_order = ordered.position * 10,
      updated_at = now()
  from unnest(category_ids) with ordinality as ordered(id, position)
  where category.id = ordered.id
    and category.user_id = auth.uid()
    and category.is_system = false
    and category.archived_at is null;
end;
$$;

create or replace function public.place_user_menu_item(
  item_id uuid,
  target_category_id uuid,
  ordered_item_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.user_categories
    where id = target_category_id
      and user_id = auth.uid()
      and archived_at is null
  ) then
    raise exception 'TARGET_WORKSPACE_NOT_FOUND';
  end if;

  update public.user_menu_items
  set user_category_id = target_category_id,
      updated_at = now()
  where id = item_id
    and user_id = auth.uid();

  update public.user_menu_items as item
  set sort_order = ordered.position * 10,
      updated_at = now()
  from unnest(ordered_item_ids) with ordinality as ordered(id, position)
  where item.id = ordered.id
    and item.user_id = auth.uid()
    and item.user_category_id = target_category_id;
end;
$$;
