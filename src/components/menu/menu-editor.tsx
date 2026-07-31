"use client";

import { useActionState, useMemo, useState } from "react";
import { createCategory, createCustomItem } from "@/app/my/actions";
import type { ActionResult } from "@/types/actions";
import type { PersonalCategory } from "@/types/menu";
import { CategorySection } from "./category-section";
import { PersonalMenuView } from "./personal-menu-view";

const initialState: ActionResult = { ok: false, error: "" };

type MenuEditorProps = {
  initialCategories: PersonalCategory[];
};

export function MenuEditor({ initialCategories }: MenuEditorProps) {
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState("");
  const [categoryState, categoryAction, categoryPending] = useActionState(
    createCategory,
    initialState,
  );
  const [toolState, toolAction, toolPending] = useActionState(
    createCustomItem,
    initialState,
  );
  const normalizedQuery = query.trim().toLocaleLowerCase("zh-CN");

  const categories = useMemo(() => {
    if (!normalizedQuery) {
      return initialCategories;
    }

    return initialCategories
      .map((category) => ({
        ...category,
        items: category.items.filter((item) =>
          `${item.name} ${item.description}`
            .toLocaleLowerCase("zh-CN")
            .includes(normalizedQuery),
        ),
      }))
      .filter((category) => category.items.length > 0);
  }, [initialCategories, normalizedQuery]);

  return (
    <div>
      {editing && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form
            action={categoryAction}
            className="rounded-xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-4 shadow-[var(--mei-shadow-sm)]"
          >
            <h2 className="font-semibold text-[var(--mei-text-primary)]">
              新增分类
            </h2>
            <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
              按使用场景整理你的常用网站。
            </p>
            <div className="mt-3 flex gap-2">
              <input
                className="min-w-0 flex-1 rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2.5 text-sm text-[var(--mei-text-primary)] outline-none placeholder:text-[var(--mei-text-tertiary)] focus:border-[var(--mei-primary)] focus:ring-2 focus:ring-[var(--mei-primary-subtle)]"
                maxLength={50}
                name="name"
                placeholder="例如：每天使用"
                required
              />
              <button
                className="rounded-lg bg-[var(--mei-primary)] px-4 py-2.5 text-sm font-medium text-[var(--mei-text-inverse)] hover:bg-[var(--mei-primary-hover)] disabled:opacity-50"
                disabled={categoryPending}
                type="submit"
              >
                新增
              </button>
            </div>
            {!categoryState.ok && categoryState.error && (
              <p
                className="mt-2 text-xs text-[var(--mei-error-text)]"
                role="alert"
              >
                {categoryState.error}
              </p>
            )}
          </form>

          <form
            action={toolAction}
            className="rounded-xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-4 shadow-[var(--mei-shadow-sm)]"
          >
            <h2 className="font-semibold text-[var(--mei-text-primary)]">
              添加网站
            </h2>
            <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
              保存未收录到默认工具库的网站。
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2.5 text-sm text-[var(--mei-text-primary)] placeholder:text-[var(--mei-text-tertiary)] focus:border-[var(--mei-primary)] focus:outline-none"
                maxLength={80}
                name="name"
                placeholder="工具名称"
                required
              />
              <input
                className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2.5 text-sm text-[var(--mei-text-primary)] placeholder:text-[var(--mei-text-tertiary)] focus:border-[var(--mei-primary)] focus:outline-none"
                maxLength={2048}
                name="url"
                placeholder="https://example.com"
                required
                type="url"
              />
              <input
                className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2.5 text-sm text-[var(--mei-text-primary)] placeholder:text-[var(--mei-text-tertiary)] focus:border-[var(--mei-primary)] focus:outline-none"
                maxLength={200}
                name="description"
                placeholder="简介（可选）"
              />
              <input
                className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2.5 text-sm text-[var(--mei-text-primary)] placeholder:text-[var(--mei-text-tertiary)] focus:border-[var(--mei-primary)] focus:outline-none"
                maxLength={2048}
                name="iconUrl"
                placeholder="图标网址（可选）"
                type="url"
              />
              <select
                className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2.5 text-sm text-[var(--mei-text-primary)] focus:border-[var(--mei-primary)] focus:outline-none"
                name="categoryId"
                required
              >
                {initialCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <button
                className="rounded-lg bg-[var(--mei-primary)] px-4 py-2.5 text-sm font-medium text-[var(--mei-text-inverse)] hover:bg-[var(--mei-primary-hover)] disabled:opacity-50"
                disabled={toolPending}
                type="submit"
              >
                {toolPending ? "添加中…" : "添加网站"}
              </button>
            </div>
            {!toolState.ok && toolState.error && (
              <p
                className="mt-2 text-xs text-[var(--mei-error-text)]"
                role="alert"
              >
                {toolState.error}
              </p>
            )}
          </form>
        </div>
      )}

      <div className={editing ? "mt-6" : ""}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="min-w-0 flex-1">
            <label className="sr-only" htmlFor="personal-search">
              搜索个人工具
            </label>
            <input
              className="w-full rounded-xl border border-[var(--mei-border-strong)] bg-[var(--mei-bg-elevated)] px-4 py-2.5 text-[var(--mei-text-primary)] outline-none placeholder:text-[var(--mei-text-tertiary)] focus:border-[var(--mei-primary)] focus:ring-2 focus:ring-[var(--mei-primary-subtle)]"
              id="personal-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索个人工具"
              type="search"
              value={query}
            />
          </div>
          <button
            className={
              editing
                ? "rounded-xl border border-[var(--mei-border-strong)] bg-[var(--mei-bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--mei-text-secondary)] hover:border-[var(--mei-primary)] hover:text-[var(--mei-primary)]"
                : "rounded-xl bg-[var(--mei-primary)] px-5 py-2.5 text-sm font-medium text-[var(--mei-text-inverse)] hover:bg-[var(--mei-primary-hover)]"
            }
            onClick={() => setEditing((current) => !current)}
            type="button"
          >
            {editing ? "完成编辑" : "编辑菜单"}
          </button>
        </div>
      </div>

      {editing ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {categories.map((category) => (
            <CategorySection
              allCategories={initialCategories}
              category={category}
              key={category.id}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <PersonalMenuView
            categories={categories}
            emptyMessage={
              normalizedQuery
                ? "没有找到匹配的个人工具"
                : "还没有个人工具，点击“编辑菜单”开始添加。"
            }
          />
        </div>
      )}
      {editing && normalizedQuery && categories.length === 0 && (
        <p className="mt-6 rounded-xl border border-dashed border-[var(--mei-border-strong)] bg-[var(--mei-bg-elevated)] py-10 text-center text-sm text-[var(--mei-text-secondary)]">
          没有找到匹配的个人工具
        </p>
      )}
    </div>
  );
}
