import { createClient } from "@/lib/supabase/server";
import type { CatalogTool, CategoryWithTools } from "@/types/catalog";
import type { PersonalCategory } from "@/types/menu";

export async function getCatalog(): Promise<CategoryWithTools[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select(`
      id,
      name,
      slug,
      description,
      sort_order,
      tools (
        id,
        name,
        url,
        description,
        icon_url,
        tags,
        pricing_type,
        requires_login,
        processing_type,
        sort_order
      )
    `)
    .order("sort_order")
    .order("sort_order", { referencedTable: "tools" });

  if (error) {
    throw new Error("CATALOG_LOAD_FAILED");
  }

  return data.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    sortOrder: category.sort_order,
    tools: category.tools.map((tool) => ({
      id: tool.id,
      name: tool.name,
      url: tool.url,
      description: tool.description,
      iconUrl: tool.icon_url,
      tags: tool.tags,
      pricingType: tool.pricing_type as CatalogTool["pricingType"],
      requiresLogin: tool.requires_login,
      processingType: tool.processing_type as CatalogTool["processingType"],
      sortOrder: tool.sort_order,
    })),
  }));
}

export function catalogToMenuCategories(
  catalog: CategoryWithTools[],
): PersonalCategory[] {
  return catalog.map((category) => ({
    id: category.id,
    name: category.name,
    isSystem: false,
    isPinned: false,
    showOnHome: true,
    archivedAt: null,
    source: "manual",
    sortOrder: category.sortOrder,
    items: category.tools.map((tool) => ({
      id: tool.id,
      catalogToolId: tool.id,
      source: "catalog",
      name: tool.name,
      url: tool.url,
      description: tool.description,
      iconUrl: tool.iconUrl,
      isCustomized: false,
      sortOrder: tool.sortOrder,
    })),
  }));
}
