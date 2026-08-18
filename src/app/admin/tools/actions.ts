"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { readSiteMetadata, UnsafeSiteUrlError } from "@/lib/site-metadata";
import { isHttpUrl } from "@/lib/validation";
import type { ActionResult } from "@/types/actions";

function value(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function failure(error = "操作失败，请重试"): ActionResult {
  return { ok: false, error };
}

export async function createCatalogCategory(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const name = value(formData, "name");
  if (name.length < 1 || name.length > 50) {
    return failure("分类名称长度应为 1–50 个字符");
  }

  const { supabase } = await requireAdmin();
  const { data: lastCategory } = await supabase
    .from("categories")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const slug = `custom-${crypto.randomUUID().slice(0, 12)}`;
  const { error } = await supabase.from("categories").insert({
    name,
    slug,
    sort_order: (lastCategory?.sort_order ?? 0) + 10,
  });

  if (error) return failure();
  revalidatePath("/");
  revalidatePath("/admin/tools");
  return { ok: true };
}

export async function renameCatalogCategory(
  categoryId: string,
  name: string,
): Promise<ActionResult> {
  const trimmedName = name.trim();
  if (trimmedName.length < 1 || trimmedName.length > 50) {
    return failure("分类名称长度应为 1–50 个字符");
  }

  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("categories")
    .update({ name: trimmedName })
    .eq("id", categoryId)
    .select("id")
    .maybeSingle();

  if (error || !data) return failure();
  revalidatePath("/");
  revalidatePath("/admin/tools");
  return { ok: true };
}

export async function createCatalogTool(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const categoryId = value(formData, "categoryId");
  const url = value(formData, "url");
  if (!categoryId || url.length > 2048 || !isHttpUrl(url)) {
    return failure("请输入有效的 HTTP 或 HTTPS 网址");
  }

  const { supabase } = await requireAdmin();
  let metadata;
  try {
    metadata = await readSiteMetadata(url);
  } catch (error) {
    if (error instanceof UnsafeSiteUrlError) return failure(error.message);
    return failure("无法识别该网址");
  }

  const { data: lastTool } = await supabase
    .from("tools")
    .select("sort_order")
    .eq("category_id", categoryId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("tools").insert({
    category_id: categoryId,
    name: metadata.name,
    url,
    description: metadata.description,
    icon_url: metadata.iconUrl,
    pricing_type: "free",
    processing_type: "unknown",
    sort_order: (lastTool?.sort_order ?? 0) + 10,
  });

  if (error?.code === "23505") return failure("该网址已存在于系统工具库");
  if (error) return failure();
  revalidatePath("/");
  revalidatePath("/admin/tools");
  return { ok: true };
}

export async function updateCatalogTool(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const toolId = value(formData, "itemId");
  const categoryId = value(formData, "categoryId");
  const name = value(formData, "name");
  const url = value(formData, "url");
  const description = value(formData, "description");
  const iconUrl = value(formData, "iconUrl");
  if (!toolId || !categoryId || name.length < 1 || name.length > 80) {
    return failure("工具信息无效");
  }
  if (url.length > 2048 || !isHttpUrl(url)) {
    return failure("请输入有效的 HTTP 或 HTTPS 网址");
  }
  if (description.length > 200) return failure("简介不能超过 200 个字符");
  if (iconUrl && !iconUrl.startsWith("/") && !isHttpUrl(iconUrl)) {
    return failure("请输入有效的图标网址");
  }

  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("tools")
    .update({
      category_id: categoryId,
      name,
      url,
      description,
      icon_url: iconUrl || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", toolId)
    .select("id")
    .maybeSingle();

  if (error?.code === "23505") return failure("该网址已存在于系统工具库");
  if (error || !data) return failure();
  revalidatePath("/");
  revalidatePath("/admin/tools");
  return { ok: true };
}

export async function reorderCatalogCategories(
  categoryIds: string[],
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("reorder_catalog_categories", {
    category_ids: categoryIds,
  });
  if (error) return failure();
  revalidatePath("/");
  revalidatePath("/admin/tools");
  return { ok: true };
}

export async function placeCatalogTool(
  toolId: string,
  targetCategoryId: string,
  orderedToolIds: string[],
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("place_catalog_tool", {
    tool_id: toolId,
    target_category_id: targetCategoryId,
    ordered_tool_ids: orderedToolIds,
  });
  if (error) return failure();
  revalidatePath("/");
  revalidatePath("/admin/tools");
  return { ok: true };
}
