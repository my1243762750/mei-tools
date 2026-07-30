import { createClient } from "@/lib/supabase/server";
import type { PersonalCategory } from "@/types/menu";

export async function getPersonalMenu(
  userId: string,
): Promise<PersonalCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_categories")
    .select(`
      id,
      name,
      is_system,
      sort_order,
      user_menu_items (
        id,
        tool_id,
        custom_name,
        custom_url,
        custom_description,
        custom_icon_url,
        sort_order,
        tools (
          name,
          url,
          description,
          icon_url
        )
      )
    `)
    .eq("user_id", userId)
    .order("sort_order")
    .order("sort_order", { referencedTable: "user_menu_items" });

  if (error) {
    throw new Error("MENU_LOAD_FAILED");
  }

  return data.map((category) => ({
    id: category.id,
    name: category.name,
    isSystem: category.is_system,
    sortOrder: category.sort_order,
    items: category.user_menu_items.map((item) => ({
      id: item.id,
      source: item.tool_id ? "catalog" : "custom",
      name: item.tools?.name ?? item.custom_name!,
      url: item.tools?.url ?? item.custom_url!,
      description: item.tools?.description ?? item.custom_description ?? "",
      iconUrl: item.tools?.icon_url ?? item.custom_icon_url,
      sortOrder: item.sort_order,
    })),
  }));
}
