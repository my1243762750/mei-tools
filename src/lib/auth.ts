import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export function safeNextPath(value: string | null | undefined, fallback = "/") {
  if (!value?.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  return value;
}

export async function requireUser(next = "/") {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (error || !userId) {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  return { supabase, userId };
}

export async function requireAdmin(next = "/admin/tools") {
  const { supabase, userId } = await requireUser(next);
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || data?.role !== "admin") {
    redirect("/");
  }

  return { supabase, userId };
}
