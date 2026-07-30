"use client";

import { useActionState } from "react";
import {
  deleteCategory,
  deleteMenuItem,
  moveCategory,
  moveMenuItem,
  renameCategory,
  updateCustomItem,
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
        className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-950"
        defaultValue={category.name}
        maxLength={50}
        name="name"
        required
      />
      <button
        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium hover:border-slate-950 disabled:opacity-50"
        disabled={pending}
        type="submit"
      >
        保存
      </button>
      {!state.ok && state.error && (
        <p className="basis-full text-xs text-red-700" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}

function EditCustomItemForm({
  allCategories,
  categoryId,
  item,
}: {
  allCategories: PersonalCategory[];
  categoryId: string;
  item: PersonalMenuItem;
}) {
  const [state, formAction, pending] = useActionState(
    updateCustomItem,
    initialState,
  );

  return (
    <details className="mt-4 border-t border-slate-100 pt-3">
      <summary className="cursor-pointer text-xs text-slate-500 hover:text-slate-950">
        编辑工具
      </summary>
      <form action={formAction} className="mt-3 grid gap-3">
        <input name="itemId" type="hidden" value={item.id} />
        <input
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          defaultValue={item.name}
          maxLength={80}
          name="name"
          placeholder="名称"
          required
        />
        <input
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          defaultValue={item.url}
          maxLength={2048}
          name="url"
          placeholder="https://example.com"
          required
          type="url"
        />
        <input
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          defaultValue={item.description}
          maxLength={200}
          name="description"
          placeholder="简介"
        />
        <input
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          defaultValue={item.iconUrl ?? ""}
          maxLength={2048}
          name="iconUrl"
          placeholder="图标网址（可选）"
          type="url"
        />
        <select
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
          <p className="text-xs text-red-700" role="alert">
            {state.error}
          </p>
        )}
        <button
          className="rounded-lg bg-slate-950 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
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
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-950">
              {category.name}
            </h2>
            {category.isSystem && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                系统分类
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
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
            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            key={item.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <a
                  className="font-medium text-slate-950 hover:underline"
                  href={item.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {item.name}
                </a>
                {item.description && (
                  <p className="mt-1 text-sm leading-5 text-slate-600">
                    {item.description}
                  </p>
                )}
              </div>
              <span className="shrink-0 rounded-full bg-white px-2 py-1 text-xs text-slate-500">
                {item.source === "catalog" ? "默认工具" : "自定义"}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-3 border-t border-slate-200 pt-3">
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
            </div>

            {item.source === "custom" && (
              <EditCustomItemForm
                allCategories={allCategories}
                categoryId={category.id}
                item={item}
              />
            )}
          </article>
        ))}
        {category.items.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500">
            暂无工具
          </p>
        )}
      </div>
    </section>
  );
}
