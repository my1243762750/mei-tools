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
    <div className="bg-[var(--mei-bg-surface)]">
      <div className="sticky top-0 z-10 border-y border-[var(--mei-border-default)] bg-[var(--mei-bg-surface)] py-4">
        <div className="mx-auto grid w-full max-w-7xl gap-3 px-6 lg:grid-cols-[1fr_auto]">
          <label className="sr-only" htmlFor="catalog-search">
            搜索工具
          </label>
          <input
            className="w-full rounded-xl border border-[var(--mei-border-strong)] bg-[var(--mei-bg-elevated)] px-4 py-2.5 text-[var(--mei-text-primary)] outline-none transition placeholder:text-[var(--mei-text-tertiary)] focus:border-[var(--mei-primary)] focus:ring-2 focus:ring-[var(--mei-primary-subtle)]"
            id="catalog-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索名称、功能或标签"
            type="search"
            value={query}
          />
          <p className="self-center text-sm text-[var(--mei-text-tertiary)]">
            找到 {resultCount} 个工具
          </p>
        </div>
        <div className="mx-auto mt-3 flex w-full max-w-7xl gap-2 overflow-x-auto px-6 pb-1">
          <button
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${
              activeCategory === "all"
                ? "bg-[var(--mei-primary)] text-[var(--mei-text-inverse)]"
                : "bg-[var(--mei-bg-elevated)] text-[var(--mei-text-secondary)] hover:text-[var(--mei-primary)]"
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
                  ? "bg-[var(--mei-primary)] text-[var(--mei-text-inverse)]"
                  : "bg-[var(--mei-bg-elevated)] text-[var(--mei-text-secondary)] hover:text-[var(--mei-primary)]"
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

      <div className="mx-auto w-full max-w-7xl space-y-10 px-6 py-8">
        {visibleCategories.map((category) => (
          <section key={category.id}>
            <div className="mb-4">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--mei-text-primary)]">
                {category.name}
              </h2>
              <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
                {category.description}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
          <div className="rounded-xl border border-dashed border-[var(--mei-border-strong)] bg-[var(--mei-bg-elevated)] py-12 text-center text-[var(--mei-text-secondary)]">
            没有找到匹配的工具。
          </div>
        )}
      </div>
    </div>
  );
}
