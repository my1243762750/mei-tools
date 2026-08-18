"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import type { ActionResult } from "@/types/actions";

export async function favoriteTool(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const toolId = String(formData.get("toolId") ?? "");

  if (!toolId) {
    return { ok: false, error: "工具信息无效" };
  }

  const { supabase, userId } = await requireUser("/");
  const { data: category, error: categoryError } = await supabase
    .from("user_categories")
    .select("id")
    .eq("user_id", userId)
    .eq("is_system", true)
    .single();

  if (categoryError) {
    return { ok: false, error: "操作失败，请重试" };
  }

  const { error } = await supabase.from("user_menu_items").insert({
    user_id: userId,
    user_category_id: category.id,
    tool_id: toolId,
    source_kind: "catalog",
  });

  if (error?.code === "23505") {
    return { ok: false, error: "该工具已加入菜单" };
  }

  if (error) {
    return { ok: false, error: "操作失败，请重试" };
  }

  revalidatePath("/");
  return { ok: true };
}
