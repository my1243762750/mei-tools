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
      is_pinned,
      show_on_home,
      archived_at,
      source_kind,
      sort_order,
      user_menu_items (
        id,
        source_kind,
        tool_id,
        custom_name,
        custom_url,
        custom_description,
        custom_icon_url,
        override_name,
        override_url,
        override_description,
        override_icon_url,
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
    isPinned: category.is_pinned,
    showOnHome: category.show_on_home,
    archivedAt: category.archived_at,
    source: category.source_kind as PersonalCategory["source"],
    sortOrder: category.sort_order,
    items: category.user_menu_items.map((item) => {
      const isCatalog = Boolean(item.tool_id);

      return {
        id: item.id,
        catalogToolId: item.tool_id,
        source: isCatalog
          ? "catalog"
          : (item.source_kind as PersonalCategory["items"][number]["source"]),
        name: isCatalog
          ? (item.override_name ?? item.tools?.name ?? "")
          : item.custom_name!,
        url: isCatalog
          ? (item.override_url ?? item.tools?.url ?? "")
          : item.custom_url!,
        description: isCatalog
          ? (item.override_description ?? item.tools?.description ?? "")
          : (item.custom_description ?? ""),
        iconUrl: isCatalog
          ? (item.override_icon_url ?? item.tools?.icon_url ?? null)
          : item.custom_icon_url,
        isCustomized:
          isCatalog &&
          [
            item.override_name,
            item.override_url,
            item.override_description,
            item.override_icon_url,
          ].some((field) => field !== null),
        sortOrder: item.sort_order,
      };
    }),
  }));
}
