# Category Order Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorder public catalog categories by expected usage frequency with AI chat first.

**Architecture:** Add one idempotent Supabase migration that updates only category `sort_order` values by slug. Apply it to the linked development project and verify the API and homepage order.

**Tech Stack:** PostgreSQL, Supabase CLI, Next.js.

## Global Constraints

- Do not modify existing migrations.
- Do not modify tools, personal menus, or favorites.
- Do not add standalone test files.

---

### Task 1: Reorder Categories

**Files:**
- Create: `supabase/migrations/202607300004_reorder_categories.sql`

**Interfaces:**
- Consumes: existing `public.categories(slug, sort_order)`.
- Produces: the approved ten-category display order.

- [ ] **Step 1: Verify the current order**

Expected: `image` is first and `ai-chat` is last.

- [ ] **Step 2: Create the migration**

```sql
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
```

- [ ] **Step 3: Dry-run and apply**

```bash
npx supabase db push --dry-run
npx supabase db push
```

Expected: only `202607300004_reorder_categories.sql` is applied.

- [ ] **Step 4: Verify**

Expected API and homepage order:

```text
ai-chat, image, pdf-document, conversion, text, productivity,
design, developer, deployment-hosting, network
```

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/202607300004_reorder_categories.sql \
  docs/superpowers/plans/2026-07-30-category-order.md
git commit -m "feat: prioritize high-frequency tool categories"
```
