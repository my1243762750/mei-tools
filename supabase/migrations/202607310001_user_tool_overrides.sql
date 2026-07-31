alter table public.user_menu_items
  add column override_name text,
  add column override_url text,
  add column override_description text,
  add column override_icon_url text;

alter table public.user_menu_items
  add constraint user_menu_items_override_name_check
    check (
      override_name is null or
      char_length(trim(override_name)) between 1 and 80
    ),
  add constraint user_menu_items_override_url_check
    check (
      override_url is null or
      (char_length(override_url) <= 2048 and override_url ~* '^https?://')
    ),
  add constraint user_menu_items_override_description_check
    check (
      override_description is null or
      char_length(override_description) <= 200
    ),
  add constraint user_menu_items_override_icon_url_check
    check (
      override_icon_url is null or
      (
        char_length(override_icon_url) <= 2048 and
        override_icon_url ~* '^https?://'
      )
    ),
  add constraint user_menu_items_override_scope_check
    check (
      tool_id is not null or
      (
        override_name is null and
        override_url is null and
        override_description is null and
        override_icon_url is null
      )
    );
