import type { ReactNode } from "react";
import { ToolIcon } from "@/components/tool-icon";

export function ToolCardFrame({
  name,
  iconUrl,
  badges,
  description,
  actions,
  children,
}: {
  name: string;
  iconUrl?: string | null;
  badges: ReactNode;
  description: string;
  actions: ReactNode;
  children?: ReactNode;
}) {
  return (
    <article className="flex min-h-48 flex-col rounded-2xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-5 shadow-[var(--mei-shadow-sm)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--mei-primary)] hover:shadow-[var(--mei-shadow-md)]">
      <div className="flex items-start gap-4">
        <ToolIcon iconUrl={iconUrl} name={name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold leading-6 text-[var(--mei-text-primary)]">
            {name}
          </h3>
          <div className="mt-2 flex min-h-6 flex-wrap items-center gap-2">
            {badges}
          </div>
        </div>
      </div>
      <p className="mt-4 line-clamp-2 min-h-12 flex-1 text-sm leading-6 text-[var(--mei-text-secondary)]">
        {description}
      </p>
      <div className="mt-5 flex items-center gap-3">{actions}</div>
      {children}
    </article>
  );
}
