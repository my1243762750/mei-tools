export type PersonalMenuItem = {
  id: string;
  catalogToolId: string | null;
  source: "catalog" | "manual" | "browser_bookmark";
  name: string;
  url: string;
  description: string;
  iconUrl: string | null;
  isCustomized: boolean;
  sortOrder: number;
};

export type PersonalCategory = {
  id: string;
  name: string;
  isSystem: boolean;
  isPinned: boolean;
  showOnHome: boolean;
  archivedAt: string | null;
  source: "manual" | "browser_bookmark";
  sortOrder: number;
  items: PersonalMenuItem[];
};
