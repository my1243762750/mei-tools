alter table public.tools
  drop constraint if exists tools_icon_url_check;

alter table public.tools
  add constraint tools_icon_url_check
  check (
    icon_url is null or
    (
      char_length(icon_url) <= 2048 and
      (icon_url ~* '^https?://' or icon_url ~ '^/')
    )
  );

update public.tools
set icon_url = '/tool-icons/wenxin.png', updated_at = now()
where url = 'https://wenxin.baidu.com/';

update public.tools
set icon_url = '/tool-icons/iloveimg.svg', updated_at = now()
where url = 'https://www.iloveimg.com/crop-image';
