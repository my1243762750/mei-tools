"use client";

import { useActionState } from "react";
import {
  deleteCategory,
  deleteMenuItem,
  moveCategory,
  moveMenuItem,
  renameCategory,
  resetMenuItemOverrides,
  updateMenuItem,
} from "@/app/my/actions";
import type { ActionResult } from "@/types/actions";
import type { PersonalCategory, PersonalMenuItem } from "@/types/menu";
import { ActionButtonForm } from "./action-button-form";

const initialState: ActionResult = { ok: false, error: "" };

type CategorySectionProps = {
  allCategories: PersonalCategory[];
  category: PersonalCategory;
};

function RenameCategoryForm({ category }: { category: PersonalCategory }) {
  const [state, formAction, pending] = useActionState(
    renameCategory,
    initialState,
  );

  return (
    <form action={formAction} className="mt-3 flex flex-wrap gap-2">
      <input name="categoryId" type="hidden" value={category.id} />
      <input
        className="min-w-0 flex-1 rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2 text-sm text-[var(--mei-text-primary)] outline-none focus:border-[var(--mei-primary)]"
        defaultValue={category.name}
        maxLength={50}
        name="name"
        required
      />
      <button
        className="rounded-lg border border-[var(--mei-border-strong)] px-3 py-2 text-xs font-medium text-[var(--mei-text-secondary)] hover:border-[var(--mei-primary)] hover:text-[var(--mei-primary)] disabled:opacity-50"
        disabled={pending}
        type="submit"
      >
        保存
      </button>
      {!state.ok && state.error && (
        <p
          className="basis-full text-xs text-[var(--mei-error-text)]"
          role="alert"
        >
          {state.error}
        </p>
      )}
    </form>
  );
}

function EditMenuItemForm({
  allCategories,
  categoryId,
  item,
}: {
  allCategories: PersonalCategory[];
  categoryId: string;
  item: PersonalMenuItem;
}) {
  const [state, formAction, pending] = useActionState(
    updateMenuItem,
    initialState,
  );

  return (
    <details className="mt-4 border-t border-[var(--mei-border-default)] pt-3">
      <summary className="cursor-pointer text-xs text-[var(--mei-text-secondary)] hover:text-[var(--mei-primary)]">
        编辑工具
      </summary>
      <form action={formAction} className="mt-3 grid gap-3">
        <input name="itemId" type="hidden" value={item.id} />
        <input
          className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2 text-sm text-[var(--mei-text-primary)] focus:border-[var(--mei-primary)] focus:outline-none"
          defaultValue={item.name}
          maxLength={80}
          name="name"
          placeholder="名称"
          required
        />
        <input
          className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2 text-sm text-[var(--mei-text-primary)] focus:border-[var(--mei-primary)] focus:outline-none"
          defaultValue={item.url}
          maxLength={2048}
          name="url"
          placeholder="https://example.com"
          required
          type="url"
        />
        <input
          className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2 text-sm text-[var(--mei-text-primary)] focus:border-[var(--mei-primary)] focus:outline-none"
          defaultValue={item.description}
          maxLength={200}
          name="description"
          placeholder="简介"
        />
        <input
          className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2 text-sm text-[var(--mei-text-primary)] focus:border-[var(--mei-primary)] focus:outline-none"
          defaultValue={item.iconUrl ?? ""}
          maxLength={2048}
          name="iconUrl"
          placeholder="图标网址（可选）"
          type="url"
        />
        <select
          className="rounded-lg border border-[var(--mei-border-strong)] bg-[var(--mei-bg-page)] px-3 py-2 text-sm text-[var(--mei-text-primary)] focus:border-[var(--mei-primary)] focus:outline-none"
          defaultValue={categoryId}
          name="categoryId"
        >
          {allCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {!state.ok && state.error && (
          <p className="text-xs text-[var(--mei-error-text)]" role="alert">
            {state.error}
          </p>
        )}
        <button
          className="rounded-lg bg-[var(--mei-primary)] px-3 py-2 text-sm font-medium text-[var(--mei-text-inverse)] hover:bg-[var(--mei-primary-hover)] disabled:opacity-50"
          disabled={pending}
          type="submit"
        >
          {pending ? "保存中…" : "保存修改"}
        </button>
      </form>
    </details>
  );
}

export function CategorySection({
  allCategories,
  category,
}: CategorySectionProps) {
  return (
    <section className="rounded-xl border border-[var(--mei-border-default)] bg-[var(--mei-bg-elevated)] p-4 shadow-[var(--mei-shadow-sm)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-[var(--mei-text-primary)]">
              {category.name}
            </h2>
            {category.isSystem && (
              <span className="rounded-full bg-[var(--mei-primary-subtle)] px-2 py-0.5 text-xs text-[var(--mei-primary)]">
                系统分类
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[var(--mei-text-secondary)]">
            {category.items.length} 个工具
          </p>
        </div>
        {!category.isSystem && (
          <div className="flex gap-3">
            <ActionButtonForm
              action={moveCategory}
              fields={{ categoryId: category.id, direction: "up" }}
              label="上移"
            />
            <ActionButtonForm
              action={moveCategory}
              fields={{ categoryId: category.id, direction: "down" }}
              label="下移"
            />
            <ActionButtonForm
              action={deleteCategory}
              confirmMessage={`删除“${category.name}”？其中工具会移到“未分类”。`}
              fields={{ categoryId: category.id }}
              label="删除"
              tone="danger"
            />
          </div>
        )}
      </div>

      {!category.isSystem && <RenameCategoryForm category={category} />}

      <div className="mt-5 grid gap-3">
        {category.items.map((item) => (
          <article
            className="rounded-xl bg-[var(--mei-bg-surface)] p-4"
            key={item.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <a
                  className="font-medium text-[var(--mei-text-primary)] hover:text-[var(--mei-primary)]"
                  href={item.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {item.name}
                </a>
                {item.description && (
                  <p className="mt-1 text-sm leading-5 text-[var(--mei-text-secondary)]">
                    {item.description}
                  </p>
                )}
              </div>
              <span className="shrink-0 rounded-full bg-[var(--mei-bg-elevated)] px-2 py-1 text-xs text-[var(--mei-text-tertiary)]">
                {item.source === "catalog"
                  ? item.isCustomized
                    ? "默认工具 · 已修改"
                    : "默认工具"
                  : "自定义"}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-3 border-t border-[var(--mei-border-default)] pt-3">
              <ActionButtonForm
                action={moveMenuItem}
                fields={{
                  categoryId: category.id,
                  direction: "up",
                  itemId: item.id,
                }}
                label="上移"
              />
              <ActionButtonForm
                action={moveMenuItem}
                fields={{
                  categoryId: category.id,
                  direction: "down",
                  itemId: item.id,
                }}
                label="下移"
              />
              <ActionButtonForm
                action={deleteMenuItem}
                confirmMessage={`从个人菜单删除“${item.name}”？`}
                fields={{ itemId: item.id }}
                label="删除"
                tone="danger"
              />
              {item.source === "catalog" && item.isCustomized && (
                <ActionButtonForm
                  action={resetMenuItemOverrides}
                  fields={{ itemId: item.id }}
                  label="恢复默认"
                />
              )}
            </div>

            <EditMenuItemForm
              allCategories={allCategories}
              categoryId={category.id}
              item={item}
            />
          </article>
        ))}
        {category.items.length === 0 && (
          <p className="rounded-xl border border-dashed border-[var(--mei-border-strong)] py-8 text-center text-sm text-[var(--mei-text-secondary)]">
            暂无工具
          </p>
        )}
      </div>
    </section>
  );
}
