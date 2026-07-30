import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export function safeNextPath(value: string | null | undefined, fallback = "/my") {
  if (!value?.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  return value;
}

export async function requireUser(next = "/my") {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (error || !userId) {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  return { supabase, userId };
}
