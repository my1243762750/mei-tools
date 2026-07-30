"use client";

import { useMemo, useState } from "react";
import { normalizeSearch } from "@/lib/validation";
import type { CategoryWithTools } from "@/types/catalog";
import { ToolCard } from "./tool-card";

type CatalogExplorerProps = {
  authenticated: boolean;
  categories: CategoryWithTools[];
};

export function CatalogExplorer({
  authenticated,
  categories,
}: CatalogExplorerProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const normalizedQuery = normalizeSearch(query);

  const visibleCategories = useMemo(() => {
    return categories
      .filter(
        (category) =>
          activeCategory === "all" || category.slug === activeCategory,
      )
      .map((category) => ({
        ...category,
        tools: category.tools.filter((tool) => {
          if (!normalizedQuery) {
            return true;
          }

          return normalizeSearch(
            `${tool.name} ${tool.description} ${tool.tags.join(" ")}`,
          ).includes(normalizedQuery);
        }),
      }))
      .filter((category) => category.tools.length > 0);
  }, [activeCategory, categories, normalizedQuery]);

  const resultCount = visibleCategories.reduce(
    (count, category) => count + category.tools.length,
    0,
  );

  return (
    <div>
      <div className="sticky top-0 z-10 border-y border-slate-200 bg-slate-50/95 py-5 backdrop-blur">
        <div className="mx-auto grid w-full max-w-7xl gap-4 px-6 lg:grid-cols-[1fr_auto]">
          <label className="sr-only" htmlFor="catalog-search">
            搜索工具
          </label>
          <input
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-slate-950 focus:ring-2 focus:ring-slate-200"
            id="catalog-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索名称、功能或标签"
            type="search"
            value={query}
          />
          <p className="self-center text-sm text-slate-500">
            找到 {resultCount} 个工具
          </p>
        </div>
        <div className="mx-auto mt-4 flex w-full max-w-7xl gap-2 overflow-x-auto px-6 pb-1">
          <button
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${
              activeCategory === "all"
                ? "bg-slate-950 text-white"
                : "bg-white text-slate-600 hover:text-slate-950"
            }`}
            onClick={() => setActiveCategory("all")}
            type="button"
          >
            全部
          </button>
          {categories.map((category) => (
            <button
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${
                activeCategory === category.slug
                  ? "bg-slate-950 text-white"
                  : "bg-white text-slate-600 hover:text-slate-950"
              }`}
              key={category.id}
              onClick={() => setActiveCategory(category.slug)}
              type="button"
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl space-y-12 px-6 py-10">
        {visibleCategories.map((category) => (
          <section key={category.id}>
            <div className="mb-5">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                {category.name}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {category.description}
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {category.tools.map((tool) => (
                <ToolCard
                  authenticated={authenticated}
                  key={tool.id}
                  tool={tool}
                />
              ))}
            </div>
          </section>
        ))}

        {resultCount === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-500">
            没有找到匹配的工具。
          </div>
        )}
      </div>
    </div>
  );
}
