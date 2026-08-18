create or replace function public.initialize_user_menu(target_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_categories (
    user_id,
    name,
    is_system,
    sort_order,
    source_kind,
    external_id
  )
  select
    target_user,
    category.name,
    false,
    category.sort_order,
    'manual',
    category.id::text
  from public.categories as category
  on conflict do nothing;

  insert into public.user_menu_items (
    user_id,
    user_category_id,
    tool_id,
    source_kind,
    sort_order
  )
  select
    target_user,
    user_category.id,
    tool.id,
    'catalog',
    tool.sort_order
  from public.tools as tool
  join public.categories as category on category.id = tool.category_id
  join public.user_categories as user_category
    on user_category.user_id = target_user
    and (
      user_category.external_id = category.id::text
      or lower(user_category.name) = lower(category.name)
    )
  where not exists (
    select 1
    from public.user_menu_items as existing
    where existing.user_id = target_user
      and existing.user_category_id = user_category.id
      and existing.tool_id = tool.id
  );
end;
$$;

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

  perform public.initialize_user_menu(new.id);
  return new;
end;
$$;

do $$
declare
  target record;
begin
  for target in
    select auth_user.id
    from auth.users as auth_user
    where not exists (
      select 1
      from public.user_menu_items as menu_item
      where menu_item.user_id = auth_user.id
    )
  loop
    perform public.initialize_user_menu(target.id);
  end loop;
end;
$$;

revoke execute on function public.initialize_user_menu(uuid) from public;
