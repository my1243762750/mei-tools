"use client";

import Link from "next/link";
import { useActionState } from "react";
import { favoriteTool } from "@/app/actions/favorites";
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
    <article className="flex min-h-64 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-lg font-semibold text-white">
          {tool.name.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-slate-950">
            {tool.name}
          </h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">
              {pricingLabels[tool.pricingType]}
            </span>
            <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs text-sky-700">
              {processingLabels[tool.processingType]}
            </span>
            {tool.requiresLogin && (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700">
                需要登录
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-4 flex-1 text-sm leading-6 text-slate-600">
        {tool.description}
      </p>

      <div className="mt-5 flex items-center gap-3">
        <a
          className="flex-1 rounded-xl bg-slate-950 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-slate-800"
          href={tool.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          打开工具
        </a>
        {authenticated ? (
          <form action={favoriteAction}>
            <input name="toolId" type="hidden" value={tool.id} />
            <button
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-slate-950 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={favoritePending || favoriteState.ok}
              type="submit"
            >
              {favoriteState.ok ? "已收藏" : favoritePending ? "收藏中" : "收藏"}
            </button>
          </form>
        ) : (
          <Link
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-slate-950 hover:text-slate-950"
            href="/login?next=/"
          >
            收藏
          </Link>
        )}
      </div>

      {!favoriteState.ok && favoriteState.error && (
        <p className="mt-3 text-xs text-red-700" role="alert">
          {favoriteState.error}
        </p>
      )}
    </article>
  );
}
