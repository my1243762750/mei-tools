export type CatalogTool = {
  id: string;
  name: string;
  url: string;
  description: string;
  iconUrl: string | null;
  tags: string[];
  pricingType: "free" | "freemium" | "paid";
  requiresLogin: boolean;
  processingType: "local" | "server" | "unknown";
  sortOrder: number;
};

export type CategoryWithTools = {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  tools: CatalogTool[];
};
