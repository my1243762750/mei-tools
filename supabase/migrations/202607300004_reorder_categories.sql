update public.categories as categories
set sort_order = ordering.sort_order
from (
  values
    ('ai-chat', 10),
    ('image', 20),
    ('pdf-document', 30),
    ('conversion', 40),
    ('text', 50),
    ('productivity', 60),
    ('design', 70),
    ('developer', 80),
    ('deployment-hosting', 90),
    ('network', 100)
) as ordering(slug, sort_order)
where categories.slug = ordering.slug;
