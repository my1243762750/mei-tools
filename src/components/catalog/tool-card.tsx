"use client";

import Link from "next/link";
import { useActionState } from "react";
import { favoriteTool } from "@/app/actions/favorites";
import { ToolCardFrame } from "@/components/tool-card-frame";
import type { ActionResult } from "@/types/actions";
import type { CatalogTool } from "@/types/catalog";

const pricingLabels: Record<CatalogTool["pricingType"], string> = {
  free: "免费",
  freemium: "部分免费",
  paid: "付费",
};

const processingLabels: Record<CatalogTool["processingType"], string> = {
  local: "本地处理",
  server: "上传处理",
  unknown: "处理方式未知",
};

type ToolCardProps = {
  authenticated: boolean;
  tool: CatalogTool;
};

export function ToolCard({ authenticated, tool }: ToolCardProps) {
  const [favoriteState, favoriteAction, favoritePending] = useActionState(
    favoriteTool,
    { ok: false, error: "" } as ActionResult,
  );

  return (
    <ToolCardFrame
      actions={
        <>
          <a
            className="flex-1 rounded-xl bg-[var(--mei-primary)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--mei-text-inverse)] transition-colors hover:bg-[var(--mei-primary-hover)]"
            href={tool.url}
            rel="noopener noreferrer"
            target="_blank"
          >
            打开工具
          </a>
          {authenticated ? (
            <form action={favoriteAction} className="flex-1">
              <input name="toolId" type="hidden" value={tool.id} />
              <button
                className="w-full rounded-xl border border-[var(--mei-border-strong)] px-4 py-2.5 text-sm font-medium text-[var(--mei-text-secondary)] transition-colors hover:border-[var(--mei-primary)] hover:text-[var(--mei-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={favoritePending || favoriteState.ok}
                type="submit"
              >
                {favoriteState.ok
                  ? "已加入"
                  : favoritePending
                    ? "加入中"
                    : "加入菜单"}
              </button>
            </form>
          ) : (
            <Link
              className="flex-1 rounded-xl border border-[var(--mei-border-strong)] px-4 py-2.5 text-center text-sm font-medium text-[var(--mei-text-secondary)] transition-colors hover:border-[var(--mei-primary)] hover:text-[var(--mei-primary)]"
              href="/login?next=/"
            >
              加入菜单
            </Link>
          )}
        </>
      }
      badges={
        <>
          <span className="rounded-full bg-[var(--mei-success-subtle)] px-2.5 py-1 text-xs text-[var(--mei-success-text)]">
            {pricingLabels[tool.pricingType]}
          </span>
            <span className="rounded-full bg-[var(--mei-info-subtle)] px-2.5 py-1 text-xs text-[var(--mei-info-text)]">
              {processingLabels[tool.processingType]}
            </span>
            {tool.requiresLogin && (
              <span className="rounded-full bg-[var(--mei-warning-subtle)] px-2.5 py-1 text-xs text-[var(--mei-warning-text)]">
                需要登录
              </span>
            )}
        </>
      }
      description={tool.description}
      iconUrl={tool.iconUrl}
      name={tool.name}
    >
      {!favoriteState.ok && favoriteState.error && (
        <p className="mt-3 text-xs text-[var(--mei-error-text)]" role="alert">
          {favoriteState.error}
        </p>
      )}
    </ToolCardFrame>
  );
}
