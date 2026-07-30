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
      'image',
      'iLoveIMG',
      'https://www.iloveimg.com/crop-image',
      '图片裁剪、缩放、压缩',
      array['图片', '裁剪'],
      'freemium',
      false,
      'server',
      10
    ),
    (
      'image',
      'Squoosh',
      'https://squoosh.app/',
      '浏览器本地图片压缩与格式转换',
      array['图片', '压缩'],
      'free',
      false,
      'local',
      20
    ),
    (
      'image',
      'remove.bg',
      'https://www.remove.bg/',
      '自动移除图片背景',
      array['图片', '抠图'],
      'freemium',
      false,
      'server',
      30
    ),
    (
      'pdf-document',
      'PDF24 Tools',
      'https://tools.pdf24.org/',
      'PDF 合并、拆分、压缩、转换',
      array['PDF', '文档'],
      'free',
      false,
      'server',
      10
    ),
    (
      'pdf-document',
      'iLovePDF',
      'https://www.ilovepdf.com/',
      'PDF 编辑、转换、整理',
      array['PDF', '文档'],
      'freemium',
      false,
      'server',
      20
    ),
    (
      'conversion',
      'CloudConvert',
      'https://cloudconvert.com/',
      '文档、图片、音视频和压缩包转换',
      array['转换', '文件'],
      'freemium',
      false,
      'server',
      10
    ),
    (
      'conversion',
      'Convertio',
      'https://convertio.co/',
      '多格式文件转换',
      array['转换', '文件'],
      'freemium',
      false,
      'server',
      20
    ),
    (
      'text',
      'Diffchecker',
      'https://www.diffchecker.com/',
      '文本差异比较',
      array['文本', 'Diff'],
      'freemium',
      false,
      'server',
      10
    ),
    (
      'text',
      'Markdown Live Preview',
      'https://markdownlivepreview.com/',
      'Markdown 实时预览',
      array['Markdown', '预览'],
      'free',
      false,
      'local',
      20
    ),
    (
      'developer',
      'JSONLint',
      'https://jsonlint.com/',
      'JSON 校验与格式化',
      array['JSON', '校验'],
      'free',
      false,
      'local',
      10
    ),
    (
      'developer',
      'regex101',
      'https://regex101.com/',
      '正则表达式编写和调试',
      array['正则', '调试'],
      'free',
      false,
      'server',
      20
    ),
    (
      'developer',
      'CyberChef',
      'https://gchq.github.io/CyberChef/',
      '编码、解码和数据转换',
      array['编码', '解码'],
      'free',
      false,
      'local',
      30
    ),
    (
      'design',
      'Photopea',
      'https://www.photopea.com/',
      '浏览器在线图片编辑',
      array['设计', '图片'],
      'freemium',
      false,
      'local',
      10
    ),
    (
      'design',
      'Excalidraw',
      'https://excalidraw.com/',
      '在线白板和手绘风格图表',
      array['白板', '图表'],
      'free',
      false,
      'local',
      20
    ),
    (
      'network',
      'DNSChecker',
      'https://dnschecker.org/',
      'DNS 传播检查',
      array['DNS', '网络'],
      'free',
      false,
      'server',
      10
    ),
    (
      'network',
      'Fast.com',
      'https://fast.com/',
      '网络测速',
      array['测速', '网络'],
      'free',
      false,
      'server',
      20
    ),
    (
      'network',
      'IPAddress.com',
      'https://www.ipaddress.com/',
      'IP、域名和网络查询',
      array['IP', '域名'],
      'free',
      false,
      'server',
      30
    ),
    (
      'productivity',
      'QRCode Monkey',
      'https://www.qrcode-monkey.com/',
      '二维码生成',
      array['二维码', '生成'],
      'free',
      false,
      'server',
      10
    ),
    (
      'productivity',
      'Time.is',
      'https://time.is/',
      '时间和时区查询',
      array['时间', '时区'],
      'free',
      false,
      'server',
      20
    ),
    (
      'productivity',
      'Calculator.net',
      'https://www.calculator.net/',
      '常用在线计算器',
      array['计算器', '计算'],
      'free',
      false,
      'server',
      30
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
