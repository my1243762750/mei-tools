insert into public.categories (name, slug, description, sort_order)
values
  ('部署托管', 'deployment-hosting', '前端、后端与数据库部署托管平台', 90),
  ('AI 对话', 'ai-chat', '常用人工智能对话助手', 100)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order;

with seed(
  category_slug,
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
      'deployment-hosting',
      'Vercel',
      'https://vercel.com/',
      '前端与全栈应用部署平台',
      array['前端', '全栈', '部署'],
      'freemium',
      true,
      'server',
      10
    ),
    (
      'deployment-hosting',
      'Netlify',
      'https://www.netlify.com/',
      '前端与静态网站部署平台',
      array['前端', '静态网站', '部署'],
      'freemium',
      true,
      'server',
      20
    ),
    (
      'deployment-hosting',
      'Cloudflare Pages',
      'https://pages.cloudflare.com/',
      '静态网站与前端应用部署',
      array['前端', '静态网站', 'CDN'],
      'freemium',
      true,
      'server',
      30
    ),
    (
      'deployment-hosting',
      'Render',
      'https://render.com/',
      '后端、网站和数据库托管',
      array['后端', '全栈', '部署'],
      'freemium',
      true,
      'server',
      40
    ),
    (
      'deployment-hosting',
      'Railway',
      'https://railway.com/',
      '后端服务与数据库部署平台',
      array['后端', '数据库', '部署'],
      'paid',
      true,
      'server',
      50
    ),
    (
      'deployment-hosting',
      'Fly.io',
      'https://fly.io/',
      '容器与后端应用全球部署',
      array['后端', '容器', '部署'],
      'paid',
      true,
      'server',
      60
    ),
    (
      'deployment-hosting',
      'Supabase',
      'https://supabase.com/',
      'PostgreSQL 数据库与后端服务',
      array['数据库', 'PostgreSQL', '后端'],
      'freemium',
      true,
      'server',
      70
    ),
    (
      'deployment-hosting',
      'Neon',
      'https://neon.com/',
      '无服务器 PostgreSQL 数据库',
      array['数据库', 'PostgreSQL'],
      'freemium',
      true,
      'server',
      80
    ),
    (
      'deployment-hosting',
      'MongoDB Atlas',
      'https://www.mongodb.com/products/platform/atlas-database',
      'MongoDB 云数据库托管',
      array['数据库', 'MongoDB'],
      'freemium',
      true,
      'server',
      90
    ),
    (
      'ai-chat',
      'ChatGPT',
      'https://chatgpt.com/',
      'OpenAI 人工智能对话助手',
      array['AI', '对话', 'OpenAI'],
      'freemium',
      false,
      'server',
      10
    ),
    (
      'ai-chat',
      'Gemini',
      'https://gemini.google.com/',
      'Google 人工智能对话助手',
      array['AI', '对话', 'Google'],
      'freemium',
      false,
      'server',
      20
    ),
    (
      'ai-chat',
      '豆包',
      'https://www.doubao.com/chat/',
      '字节跳动人工智能对话助手',
      array['AI', '对话', '中文'],
      'freemium',
      true,
      'server',
      30
    ),
    (
      'ai-chat',
      'DeepSeek',
      'https://chat.deepseek.com/',
      '深度求索人工智能对话助手',
      array['AI', '对话', '推理'],
      'free',
      true,
      'server',
      40
    ),
    (
      'ai-chat',
      '文心一言',
      'https://wenxin.baidu.com/',
      '百度人工智能对话助手',
      array['AI', '对话', '百度'],
      'freemium',
      true,
      'server',
      50
    ),
    (
      'ai-chat',
      '通义千问',
      'https://www.qianwen.com/qianwen/',
      '阿里人工智能对话助手',
      array['AI', '对话', '阿里'],
      'freemium',
      true,
      'server',
      60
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
join public.categories
  on categories.slug = seed.category_slug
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
