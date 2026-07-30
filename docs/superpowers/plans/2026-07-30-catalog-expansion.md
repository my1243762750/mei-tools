# Catalog Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add deployment-hosting and AI-chat resources to the public catalog without changing existing rows or user data.

**Architecture:** Add one idempotent Supabase migration that upserts two functional categories and fifteen official tool links. Apply it to the linked development project and verify counts through the public REST API and application.

**Tech Stack:** PostgreSQL, Supabase CLI, Next.js, TypeScript.

## Global Constraints

- Classify tools only by function.
- Do not modify migrations that have already been applied.
- Do not add standalone test files.
- Use official service URLs.
- Preserve existing tools, personal menus, and favorites.

---

### Task 1: Add and Deploy Catalog Entries

**Files:**
- Create: `supabase/migrations/202607300003_expand_catalog.sql`

**Interfaces:**
- Consumes: existing `categories` and `tools` tables and their URL uniqueness constraint.
- Produces: categories `deployment-hosting` and `ai-chat`, plus fifteen catalog tools.

- [ ] **Step 1: Verify the new entries are absent**

Query the linked project through its public API.

Expected before migration: `8` categories and `20` tools.

- [ ] **Step 2: Create the migration**

The migration must upsert:

```text
deployment-hosting:
Vercel, Netlify, Cloudflare Pages, Render, Railway, Fly.io,
Supabase, Neon, MongoDB Atlas

ai-chat:
ChatGPT, Gemini, 豆包, DeepSeek, 文心一言, 通义千问
```

Use category sort orders `90` and `100`. Use tool sort orders in increments of `10`. Set `processing_type` to `server`; use each official URL from the approved design. Upsert categories by `slug` and tools by `url`.

- [ ] **Step 3: Validate the migration locally**

```bash
npx supabase db push --dry-run
```

Expected: only `202607300003_expand_catalog.sql` is listed.

- [ ] **Step 4: Apply the migration**

```bash
npx supabase db push
```

Expected: migration completes without SQL errors.

- [ ] **Step 5: Verify the deployed catalog**

Verify through the public API and application:

```text
categories = 10
tools = 35
HTTP GET / = 200
Searchable names include Vercel, Supabase, ChatGPT, Gemini, 豆包, DeepSeek,
文心一言, 通义千问.
```

- [ ] **Step 6: Run code checks**

```bash
npm run typecheck
npm run lint
npm run build
```

Expected: all commands exit with code `0`.

- [ ] **Step 7: Commit**

```bash
git add supabase/migrations/202607300003_expand_catalog.sql \
  docs/superpowers/plans/2026-07-30-catalog-expansion.md
git commit -m "feat: expand deployment and AI tool catalog"
```
