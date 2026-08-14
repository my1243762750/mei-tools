import type { PersonalCategory } from "@/types/menu";
import { ToolCardFrame } from "@/components/tool-card-frame";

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
              <ToolCardFrame
                actions={
                  <a
                    className="flex-1 rounded-xl bg-[var(--mei-primary)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--mei-text-inverse)] transition-colors hover:bg-[var(--mei-primary-hover)]"
                    href={item.url}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    打开工具
                  </a>
                }
                badges={
                  <span className="rounded-full bg-[var(--mei-primary-subtle)] px-2.5 py-1 text-xs text-[var(--mei-primary)]">
                    {item.source === "catalog"
                      ? item.isCustomized
                        ? "默认工具 · 已个性化"
                        : "默认工具"
                      : "自定义网站"}
                  </span>
                }
                description={item.description || "点击打开网站"}
                iconUrl={item.iconUrl}
                key={item.id}
                name={item.name}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
