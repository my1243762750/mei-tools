export type PersonalMenuItem = {
  id: string;
  source: "catalog" | "custom";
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
  sortOrder: number;
  items: PersonalMenuItem[];
};
