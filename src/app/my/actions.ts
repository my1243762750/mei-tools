"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { readSiteMetadata, UnsafeSiteUrlError } from "@/lib/site-metadata";
import { isHttpUrl } from "@/lib/validation";
import type { ActionResult } from "@/types/actions";

type Direction = "up" | "down";

function value(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function failure(error = "操作失败，请重试"): ActionResult {
  return { ok: false, error };
}

function validDirection(direction: string): direction is Direction {
  return direction === "up" || direction === "down";
}

function validateCustomTool(formData: FormData) {
  const name = value(formData, "name");
  const url = value(formData, "url");
  const description = value(formData, "description");
  const iconUrl = value(formData, "iconUrl");

  if (name.length < 1 || name.length > 80) {
    return { error: "名称长度应为 1–80 个字符" } as const;
  }
  if (url.length > 2048 || !isHttpUrl(url)) {
    return { error: "请输入有效的 HTTP 或 HTTPS 网址" } as const;
  }
  if (description.length > 200) {
    return { error: "简介不能超过 200 个字符" } as const;
  }
  if (
    iconUrl &&
    (iconUrl.length > 2048 || (!isHttpUrl(iconUrl) && !iconUrl.startsWith("/")))
  ) {
    return { error: "请输入有效的图标网址" } as const;
  }

  return { name, url, description, iconUrl } as const;
}

export async function createCategory(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const name = value(formData, "name");

  if (name.length < 1 || name.length > 50) {
    return failure("分类名称长度应为 1–50 个字符");
  }

  const { supabase, userId } = await requireUser("/");
  const { data: lastCategory } = await supabase
    .from("user_categories")
    .select("sort_order")
    .eq("user_id", userId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("user_categories").insert({
    user_id: userId,
    name,
    sort_order: (lastCategory?.sort_order ?? 0) + 10,
  });

  if (error?.code === "23505") {
    return failure("分类名称已存在");
  }
  if (error) {
    return failure();
  }

  revalidatePath("/");
  return { ok: true };
}

export async function renameCategory(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const categoryId = value(formData, "categoryId");
  const name = value(formData, "name");

  if (!categoryId || name.length < 1 || name.length > 50) {
    return failure("分类名称长度应为 1–50 个字符");
  }

  const { supabase, userId } = await requireUser("/");
  const { data, error } = await supabase
    .from("user_categories")
    .update({ name, updated_at: new Date().toISOString() })
    .eq("id", categoryId)
    .eq("user_id", userId)
    .eq("is_system", false)
    .select("id")
    .maybeSingle();

  if (error?.code === "23505") {
    return failure("分类名称已存在");
  }
  if (error || !data) {
    return failure();
  }

  revalidatePath("/");
  return { ok: true };
}

export async function deleteCategory(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const categoryId = value(formData, "categoryId");

  if (!categoryId) {
    return failure("分类信息无效");
  }

  const { supabase } = await requireUser("/");
  const { error } = await supabase.rpc("delete_user_category", {
    category_id: categoryId,
  });

  if (error) {
    return failure();
  }

  revalidatePath("/");
  return { ok: true };
}

export async function createCustomItem(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const url = value(formData, "url");
  const requestedCategoryId = value(formData, "categoryId");
  if (url.length > 2048 || !isHttpUrl(url)) {
    return failure("请输入有效的 HTTP 或 HTTPS 网址");
  }

  const { supabase, userId } = await requireUser("/");
  const categoryQuery = supabase
    .from("user_categories")
    .select("id")
    .eq("user_id", userId)
    .is("archived_at", null);
  const { data: systemCategory, error: categoryError } = requestedCategoryId
    ? await categoryQuery.eq("id", requestedCategoryId).single()
    : await categoryQuery.eq("is_system", true).single();
  if (categoryError || !systemCategory) {
    return failure();
  }

  let metadata;
  try {
    metadata = await readSiteMetadata(url);
  } catch (error) {
    if (error instanceof UnsafeSiteUrlError) return failure(error.message);
    return failure("无法识别该网址");
  }

  const categoryId = systemCategory.id;
  const { data: lastItem } = await supabase
    .from("user_menu_items")
    .select("sort_order")
    .eq("user_id", userId)
    .eq("user_category_id", categoryId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("user_menu_items").insert({
    user_id: userId,
    user_category_id: categoryId,
    custom_name: metadata.name,
    custom_url: url,
    custom_description: metadata.description || null,
    custom_icon_url: metadata.iconUrl,
    source_kind: "manual",
    sort_order: (lastItem?.sort_order ?? 0) + 10,
  });

  if (error) {
    return failure();
  }

  revalidatePath("/");
  return { ok: true };
}

export async function setWorkspacePinned(
  workspaceId: string,
  pinned: boolean,
): Promise<ActionResult> {
  const { supabase, userId } = await requireUser("/");
  const { data, error } = await supabase
    .from("user_categories")
    .update({ is_pinned: pinned, updated_at: new Date().toISOString() })
    .eq("id", workspaceId)
    .eq("user_id", userId)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();

  if (error || !data) return failure();
  revalidatePath("/");
  return { ok: true };
}

export async function setWorkspaceHomeVisible(
  workspaceId: string,
  showOnHome: boolean,
): Promise<ActionResult> {
  const { supabase, userId } = await requireUser("/");
  const { data, error } = await supabase
    .from("user_categories")
    .update({
      show_on_home: showOnHome,
      updated_at: new Date().toISOString(),
    })
    .eq("id", workspaceId)
    .eq("user_id", userId)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();

  if (error || !data) return failure();
  revalidatePath("/");
  return { ok: true };
}

export async function renameWorkspace(
  workspaceId: string,
  name: string,
): Promise<ActionResult> {
  const trimmedName = name.trim();
  if (trimmedName.length < 1 || trimmedName.length > 50) {
    return failure("工作区名称长度应为 1–50 个字符");
  }
  const { supabase, userId } = await requireUser("/");
  const { data, error } = await supabase
    .from("user_categories")
    .update({ name: trimmedName, updated_at: new Date().toISOString() })
    .eq("id", workspaceId)
    .eq("user_id", userId)
    .eq("is_system", false)
    .select("id")
    .maybeSingle();
  if (error?.code === "23505") return failure("工作区名称已存在");
  if (error || !data) return failure();
  revalidatePath("/");
  return { ok: true };
}

export async function removeWorkspace(
  workspaceId: string,
): Promise<ActionResult> {
  const { supabase } = await requireUser("/");
  const { error } = await supabase.rpc("delete_user_category", {
    category_id: workspaceId,
  });
  if (error) return failure();
  revalidatePath("/");
  return { ok: true };
}

export async function archiveWorkspace(
  workspaceId: string,
): Promise<ActionResult> {
  const { supabase, userId } = await requireUser("/");
  const { data, error } = await supabase
    .from("user_categories")
    .update({
      archived_at: new Date().toISOString(),
      is_pinned: false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", workspaceId)
    .eq("user_id", userId)
    .eq("is_system", false)
    .select("id")
    .maybeSingle();

  if (error || !data) return failure();
  revalidatePath("/");
  return { ok: true };
}

export async function restoreWorkspace(
  workspaceId: string,
): Promise<ActionResult> {
  const { supabase, userId } = await requireUser("/");
  const { data, error } = await supabase
    .from("user_categories")
    .update({
      archived_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", workspaceId)
    .eq("user_id", userId)
    .eq("is_system", false)
    .not("archived_at", "is", null)
    .select("id")
    .maybeSingle();

  if (error || !data) return failure();
  revalidatePath("/");
  return { ok: true };
}

export async function addCatalogItem(
  workspaceId: string,
  toolId: string,
): Promise<ActionResult> {
  const { supabase, userId } = await requireUser("/");
  const { data: workspace } = await supabase
    .from("user_categories")
    .select("id")
    .eq("id", workspaceId)
    .eq("user_id", userId)
    .is("archived_at", null)
    .maybeSingle();
  if (!workspace) return failure("工作区不存在");

  const { data: lastItem } = await supabase
    .from("user_menu_items")
    .select("sort_order")
    .eq("user_id", userId)
    .eq("user_category_id", workspaceId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("user_menu_items").insert({
    user_id: userId,
    user_category_id: workspaceId,
    tool_id: toolId,
    source_kind: "catalog",
    sort_order: (lastItem?.sort_order ?? 0) + 10,
  });
  if (error?.code === "23505") return failure("该工具已在当前工作区");
  if (error) return failure();

  revalidatePath("/");
  return { ok: true };
}

export async function addCatalogItems(
  workspaceId: string,
  toolIds: string[],
): Promise<ActionResult> {
  const normalizedToolIds = [...new Set(toolIds.filter(Boolean))].slice(0, 100);
  if (!normalizedToolIds.length) return failure("请先选择工具");

  const { supabase, userId } = await requireUser("/");
  const { data: workspace } = await supabase
    .from("user_categories")
    .select("id")
    .eq("id", workspaceId)
    .eq("user_id", userId)
    .is("archived_at", null)
    .maybeSingle();
  if (!workspace) return failure("工作区不存在");

  const [{ data: existingItems }, { data: lastItem }] = await Promise.all([
    supabase
      .from("user_menu_items")
      .select("tool_id")
      .eq("user_id", userId)
      .eq("user_category_id", workspaceId)
      .in("tool_id", normalizedToolIds),
    supabase
      .from("user_menu_items")
      .select("sort_order")
      .eq("user_id", userId)
      .eq("user_category_id", workspaceId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  const existingIds = new Set(
    (existingItems ?? []).flatMap((item) =>
      item.tool_id ? [item.tool_id] : [],
    ),
  );
  const newToolIds = normalizedToolIds.filter((id) => !existingIds.has(id));
  if (!newToolIds.length) return { ok: true };

  const baseSortOrder = lastItem?.sort_order ?? 0;
  const { error } = await supabase.from("user_menu_items").insert(
    newToolIds.map((toolId, index) => ({
      user_id: userId,
      user_category_id: workspaceId,
      tool_id: toolId,
      source_kind: "catalog",
      sort_order: baseSortOrder + (index + 1) * 10,
    })),
  );
  if (error) return failure();

  revalidatePath("/");
  return { ok: true };
}

export async function reorderWorkspaces(
  workspaceIds: string[],
): Promise<ActionResult> {
  const { supabase } = await requireUser("/");
  const { error } = await supabase.rpc("reorder_user_categories", {
    category_ids: workspaceIds,
  });
  if (error) return failure();
  revalidatePath("/");
  return { ok: true };
}

export async function placeMenuItem(
  itemId: string,
  targetWorkspaceId: string,
  orderedItemIds: string[],
): Promise<ActionResult> {
  const { supabase } = await requireUser("/");
  const { error } = await supabase.rpc("place_user_menu_item", {
    item_id: itemId,
    target_category_id: targetWorkspaceId,
    ordered_item_ids: orderedItemIds,
  });
  if (error) return failure();
  revalidatePath("/");
  return { ok: true };
}

export async function updateMenuItem(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const itemId = value(formData, "itemId");
  const categoryId = value(formData, "categoryId");
  const input = validateCustomTool(formData);

  if ("error" in input) {
    return failure(input.error);
  }
  if (!itemId || !categoryId) {
    return failure("工具信息无效");
  }

  const { supabase, userId } = await requireUser("/");
  const { data: item, error: itemError } = await supabase
    .from("user_menu_items")
    .select("tool_id, tools(name, url, description, icon_url)")
    .eq("id", itemId)
    .eq("user_id", userId)
    .maybeSingle();

  if (itemError || !item) {
    return failure();
  }

  const updatedAt = new Date().toISOString();
  if (item.tool_id) {
    if (!item.tools) {
      return failure();
    }

    if (input.iconUrl.startsWith("/") && input.iconUrl !== item.tools.icon_url) {
      return failure("请输入有效的图标网址");
    }
    const iconUrl = input.iconUrl || null;
    const { data, error } = await supabase
      .from("user_menu_items")
      .update({
        user_category_id: categoryId,
        override_name: input.name === item.tools.name ? null : input.name,
        override_url: input.url === item.tools.url ? null : input.url,
        override_description:
          input.description === item.tools.description
            ? null
            : input.description,
        override_icon_url:
          iconUrl === item.tools.icon_url ? null : iconUrl,
        updated_at: updatedAt,
      })
      .eq("id", itemId)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();

    if (error || !data) {
      return failure();
    }

    revalidatePath("/");
    return { ok: true };
  }

  if (input.iconUrl.startsWith("/")) {
    return failure("请输入有效的图标网址");
  }

  const { data, error } = await supabase
    .from("user_menu_items")
    .update({
      user_category_id: categoryId,
      custom_name: input.name,
      custom_url: input.url,
      custom_description: input.description || null,
      custom_icon_url: input.iconUrl || null,
      updated_at: updatedAt,
    })
    .eq("id", itemId)
    .eq("user_id", userId)
    .is("tool_id", null)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return failure();
  }

  revalidatePath("/");
  return { ok: true };
}

export async function resetMenuItemOverrides(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const itemId = value(formData, "itemId");

  if (!itemId) {
    return failure("工具信息无效");
  }

  const { supabase, userId } = await requireUser("/");
  const { data, error } = await supabase
    .from("user_menu_items")
    .update({
      override_name: null,
      override_url: null,
      override_description: null,
      override_icon_url: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", itemId)
    .eq("user_id", userId)
    .not("tool_id", "is", null)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return failure();
  }

  revalidatePath("/");
  return { ok: true };
}

export async function deleteMenuItem(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const itemId = value(formData, "itemId");

  if (!itemId) {
    return failure("工具信息无效");
  }

  const { supabase, userId } = await requireUser("/");
  const { error } = await supabase
    .from("user_menu_items")
    .delete()
    .eq("id", itemId)
    .eq("user_id", userId);

  if (error) {
    return failure();
  }

  revalidatePath("/");
  return { ok: true };
}

export async function deleteMenuItems(
  itemIds: string[],
): Promise<ActionResult> {
  const normalizedItemIds = [...new Set(itemIds.filter(Boolean))].slice(0, 100);
  if (!normalizedItemIds.length) return failure("请先选择快捷入口");

  const { supabase, userId } = await requireUser("/");
  const { error } = await supabase
    .from("user_menu_items")
    .delete()
    .eq("user_id", userId)
    .in("id", normalizedItemIds);

  if (error) return failure();
  revalidatePath("/");
  return { ok: true };
}

export async function moveCategory(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const categoryId = value(formData, "categoryId");
  const direction = value(formData, "direction");

  if (!categoryId || !validDirection(direction)) {
    return failure("排序信息无效");
  }

  const { supabase, userId } = await requireUser("/");
  const { data: categories, error } = await supabase
    .from("user_categories")
    .select("id, sort_order")
    .eq("user_id", userId)
    .eq("is_system", false)
    .order("sort_order");

  if (error) {
    return failure();
  }

  const index = categories.findIndex((category) => category.id === categoryId);
  const targetIndex = direction === "up" ? index - 1 : index + 1;

  if (index < 0 || targetIndex < 0 || targetIndex >= categories.length) {
    return { ok: true };
  }

  const current = categories[index];
  const target = categories[targetIndex];
  const [{ error: currentError }, { error: targetError }] = await Promise.all([
    supabase
      .from("user_categories")
      .update({ sort_order: target.sort_order })
      .eq("id", current.id)
      .eq("user_id", userId),
    supabase
      .from("user_categories")
      .update({ sort_order: current.sort_order })
      .eq("id", target.id)
      .eq("user_id", userId),
  ]);

  if (currentError || targetError) {
    return failure();
  }

  revalidatePath("/");
  return { ok: true };
}

export async function moveMenuItem(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const itemId = value(formData, "itemId");
  const categoryId = value(formData, "categoryId");
  const direction = value(formData, "direction");

  if (!itemId || !categoryId || !validDirection(direction)) {
    return failure("排序信息无效");
  }

  const { supabase, userId } = await requireUser("/");
  const { data: items, error } = await supabase
    .from("user_menu_items")
    .select("id, sort_order")
    .eq("user_id", userId)
    .eq("user_category_id", categoryId)
    .order("sort_order");

  if (error) {
    return failure();
  }

  const index = items.findIndex((item) => item.id === itemId);
  const targetIndex = direction === "up" ? index - 1 : index + 1;

  if (index < 0 || targetIndex < 0 || targetIndex >= items.length) {
    return { ok: true };
  }

  const current = items[index];
  const target = items[targetIndex];
  const [{ error: currentError }, { error: targetError }] = await Promise.all([
    supabase
      .from("user_menu_items")
      .update({ sort_order: target.sort_order })
      .eq("id", current.id)
      .eq("user_id", userId),
    supabase
      .from("user_menu_items")
      .update({ sort_order: current.sort_order })
      .eq("id", target.id)
      .eq("user_id", userId),
  ]);

  if (currentError || targetError) {
    return failure();
  }

  revalidatePath("/");
  return { ok: true };
}
