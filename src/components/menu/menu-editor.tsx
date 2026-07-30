"use client";

import { useActionState, useMemo, useState } from "react";
import { createCategory, createCustomItem } from "@/app/my/actions";
import type { ActionResult } from "@/types/actions";
import type { PersonalCategory } from "@/types/menu";
import { CategorySection } from "./category-section";

const initialState: ActionResult = { ok: false, error: "" };

type MenuEditorProps = {
  initialCategories: PersonalCategory[];
};

export function MenuEditor({ initialCategories }: MenuEditorProps) {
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
      <div className="grid gap-5 lg:grid-cols-2">
        <form
          action={categoryAction}
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h2 className="font-semibold text-slate-950">新增分类</h2>
          <div className="mt-4 flex gap-2">
            <input
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-950"
              maxLength={50}
              name="name"
              placeholder="例如：每天使用"
              required
            />
            <button
              className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
              disabled={categoryPending}
              type="submit"
            >
              新增
            </button>
          </div>
          {!categoryState.ok && categoryState.error && (
            <p className="mt-2 text-xs text-red-700" role="alert">
              {categoryState.error}
            </p>
          )}
        </form>

        <form
          action={toolAction}
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <h2 className="font-semibold text-slate-950">添加自定义工具</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm"
              maxLength={80}
              name="name"
              placeholder="工具名称"
              required
            />
            <input
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm"
              maxLength={2048}
              name="url"
              placeholder="https://example.com"
              required
              type="url"
            />
            <input
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm"
              maxLength={200}
              name="description"
              placeholder="简介（可选）"
            />
            <input
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm"
              maxLength={2048}
              name="iconUrl"
              placeholder="图标网址（可选）"
              type="url"
            />
            <select
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm"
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
              className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
              disabled={toolPending}
              type="submit"
            >
              {toolPending ? "添加中…" : "添加工具"}
            </button>
          </div>
          {!toolState.ok && toolState.error && (
            <p className="mt-2 text-xs text-red-700" role="alert">
              {toolState.error}
            </p>
          )}
        </form>
      </div>

      <div className="mt-8">
        <label className="sr-only" htmlFor="personal-search">
          搜索个人工具
        </label>
        <input
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-slate-950 focus:ring-2 focus:ring-slate-200"
          id="personal-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索个人工具"
          type="search"
          value={query}
        />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {categories.map((category) => (
          <CategorySection
            allCategories={initialCategories}
            category={category}
            key={category.id}
          />
        ))}
      </div>
      {normalizedQuery && categories.length === 0 && (
        <p className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
          没有找到匹配的个人工具
        </p>
      )}
    </div>
  );
}
