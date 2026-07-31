import type { PersonalCategory } from "@/types/menu";

export function PersonalMenuView({
  categories,
  emptyMessage,
}: {
  categories: PersonalCategory[];
  emptyMessage: string;
}) {
  const visibleCategories = categories.filter(
    (category) => category.items.length > 0,
  );

  if (visibleCategories.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--mei-border-strong)] bg-[var(--mei-bg-elevated)] py-12 text-center text-sm text-[var(--mei-text-secondary)]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {visibleCategories.map((category) => (
        <section key={category.id}>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--mei-text-primary)]">
                {category.name}
              </h2>
              <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
                {category.items.length} 个快捷入口
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {category.items.map((item) => (
              <a
                className="group flex min-h-36 flex-col rounded-xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-4 shadow-[var(--mei-shadow-sm)] transition hover:-translate-y-0.5 hover:border-[var(--mei-primary)] hover:shadow-[var(--mei-shadow-md)]"
                href={item.url}
                key={item.id}
                rel="noopener noreferrer"
                target="_blank"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--mei-primary)] text-lg font-semibold text-[var(--mei-text-inverse)]">
                    {item.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-semibold text-[var(--mei-text-primary)] group-hover:text-[var(--mei-primary)]">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--mei-text-tertiary)]">
                      {item.source === "catalog"
                        ? item.isCustomized
                          ? "默认工具 · 已个性化"
                          : "默认工具"
                        : "自定义网站"}
                    </p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-[var(--mei-text-secondary)]">
                  {item.description || "点击打开网站"}
                </p>
                <span className="mt-3 text-sm font-medium text-[var(--mei-primary)]">
                  打开网站 →
                </span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
