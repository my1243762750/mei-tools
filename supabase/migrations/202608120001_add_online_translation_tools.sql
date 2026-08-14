insert into public.categories (name, slug, description, sort_order)
values (
  '在线翻译',
  'online-translation',
  '文本、文档、图片与网页翻译工具',
  60
)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order;

update public.categories as categories
set sort_order = ordering.sort_order
from (
  values
    ('ai-chat', 10),
    ('image', 20),
    ('pdf-document', 30),
    ('conversion', 40),
    ('text', 50),
    ('online-translation', 60),
    ('productivity', 70),
    ('design', 80),
    ('developer', 90),
    ('deployment-hosting', 100),
    ('network', 110)
) as ordering(slug, sort_order)
where categories.slug = ordering.slug;

with seed(
  name,
  url,
  description,
  tags,
  pricing_type,
  requires_login,
  processing_type,
  sort_order
) as (
  values
    (
      'DeepL',
      'https://www.deepl.com/translator',
      '自然语言与文档翻译',
      array['翻译', '文档', '多语言'],
      'freemium',
      false,
      'server',
      10
    ),
    (
      'Google 翻译',
      'https://translate.google.com/',
      '文本、图片、文档与网页翻译',
      array['翻译', '图片', '网页'],
      'free',
      false,
      'server',
      20
    ),
    (
      '百度翻译',
      'https://fanyi.baidu.com/',
      '多语种文本与文档翻译',
      array['翻译', '中文', '文档'],
      'freemium',
      false,
      'server',
      30
    ),
    (
      '有道翻译',
      'https://fanyi.youdao.com/',
      '文本、文档与网页翻译',
      array['翻译', '中文', '网页'],
      'freemium',
      false,
      'server',
      40
    )
)
insert into public.tools (
  category_id,
  name,
  url,
  description,
  tags,
  pricing_type,
  requires_login,
  processing_type,
  sort_order
)
select
  categories.id,
  seed.name,
  seed.url,
  seed.description,
  seed.tags,
  seed.pricing_type,
  seed.requires_login,
  seed.processing_type,
  seed.sort_order
from seed
join public.categories as categories
  on categories.slug = 'online-translation'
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

with icons(url, icon_url) as (
  values
    ('https://chatgpt.com/', 'https://www.google.com/s2/favicons?domain=chatgpt.com&sz=128'),
    ('https://gemini.google.com/', 'https://www.gstatic.com/images/branding/product/1x/gemini_48dp.png'),
    ('https://www.doubao.com/chat/', 'https://www.google.com/s2/favicons?domain=doubao.com&sz=128'),
    ('https://chat.deepseek.com/', 'https://cdn.deepseek.com/chat/icon.png'),
    ('https://wenxin.baidu.com/', 'https://www.google.com/s2/favicons?domain=yiyan.baidu.com&sz=128'),
    ('https://www.qianwen.com/qianwen/', 'https://www.google.com/s2/favicons?domain=tongyi.aliyun.com&sz=128'),
    ('https://www.iloveimg.com/crop-image', 'https://www.google.com/s2/favicons?domain=iloveimg.com&sz=128'),
    ('https://squoosh.app/', 'https://www.google.com/s2/favicons?domain=squoosh.app&sz=128'),
    ('https://www.remove.bg/', 'https://www.google.com/s2/favicons?domain=remove.bg&sz=128'),
    ('https://tools.pdf24.org/', 'https://www.google.com/s2/favicons?domain=tools.pdf24.org&sz=128'),
    ('https://www.ilovepdf.com/', 'https://www.google.com/s2/favicons?domain=ilovepdf.com&sz=128'),
    ('https://cloudconvert.com/', 'https://www.google.com/s2/favicons?domain=cloudconvert.com&sz=128'),
    ('https://convertio.co/', 'https://www.google.com/s2/favicons?domain=convertio.co&sz=128'),
    ('https://www.diffchecker.com/', 'https://www.google.com/s2/favicons?domain=diffchecker.com&sz=128'),
    ('https://markdownlivepreview.com/', 'https://www.google.com/s2/favicons?domain=markdownlivepreview.com&sz=128'),
    ('https://www.deepl.com/translator', 'https://www.google.com/s2/favicons?domain=deepl.com&sz=128'),
    ('https://translate.google.com/', 'https://www.google.com/s2/favicons?domain=translate.google.com&sz=128'),
    ('https://fanyi.baidu.com/', 'https://www.google.com/s2/favicons?domain=fanyi.baidu.com&sz=128'),
    ('https://fanyi.youdao.com/', 'https://www.google.com/s2/favicons?domain=fanyi.youdao.com&sz=128'),
    ('https://www.qrcode-monkey.com/', 'https://www.google.com/s2/favicons?domain=qrcode-monkey.com&sz=128'),
    ('https://time.is/', 'https://www.google.com/s2/favicons?domain=time.is&sz=128'),
    ('https://www.calculator.net/', 'https://www.google.com/s2/favicons?domain=calculator.net&sz=128'),
    ('https://www.photopea.com/', 'https://www.google.com/s2/favicons?domain=photopea.com&sz=128'),
    ('https://excalidraw.com/', 'https://www.google.com/s2/favicons?domain=excalidraw.com&sz=128'),
    ('https://jsonlint.com/', 'https://www.google.com/s2/favicons?domain=jsonlint.com&sz=128'),
    ('https://regex101.com/', 'https://www.google.com/s2/favicons?domain=regex101.com&sz=128'),
    ('https://gchq.github.io/CyberChef/', 'https://www.google.com/s2/favicons?domain=gchq.github.io&sz=128'),
    ('https://vercel.com/', 'https://www.google.com/s2/favicons?domain=vercel.com&sz=128'),
    ('https://www.netlify.com/', 'https://www.google.com/s2/favicons?domain=netlify.com&sz=128'),
    ('https://pages.cloudflare.com/', 'https://www.google.com/s2/favicons?domain=pages.cloudflare.com&sz=128'),
    ('https://render.com/', 'https://www.google.com/s2/favicons?domain=render.com&sz=128'),
    ('https://railway.com/', 'https://www.google.com/s2/favicons?domain=railway.app&sz=128'),
    ('https://fly.io/', 'https://www.google.com/s2/favicons?domain=fly.io&sz=128'),
    ('https://supabase.com/', 'https://www.google.com/s2/favicons?domain=supabase.com&sz=128'),
    ('https://neon.com/', 'https://www.google.com/s2/favicons?domain=neon.tech&sz=128'),
    ('https://www.mongodb.com/products/platform/atlas-database', 'https://www.google.com/s2/favicons?domain=mongodb.com&sz=128'),
    ('https://dnschecker.org/', 'https://www.google.com/s2/favicons?domain=dnschecker.org&sz=128'),
    ('https://fast.com/', 'https://www.google.com/s2/favicons?domain=fast.com&sz=128'),
    ('https://www.ipaddress.com/', 'https://www.google.com/s2/favicons?domain=ipaddress.com&sz=128')
)
update public.tools as tools
set icon_url = icons.icon_url,
    updated_at = now()
from icons
where tools.url = icons.url;
