export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          created_at: string;
          description: string;
          id: string;
          name: string;
          slug: string;
          sort_order: number;
        };
        Insert: {
          created_at?: string;
          description?: string;
          id?: string;
          name: string;
          slug: string;
          sort_order?: number;
        };
        Update: {
          created_at?: string;
          description?: string;
          id?: string;
          name?: string;
          slug?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      tools: {
        Row: {
          category_id: string;
          created_at: string;
          description: string;
          icon_url: string | null;
          id: string;
          name: string;
          pricing_type: "free" | "freemium" | "paid";
          processing_type: "local" | "server" | "unknown";
          requires_login: boolean;
          sort_order: number;
          tags: string[];
          updated_at: string;
          url: string;
        };
        Insert: {
          category_id: string;
          created_at?: string;
          description?: string;
          icon_url?: string | null;
          id?: string;
          name: string;
          pricing_type: "free" | "freemium" | "paid";
          processing_type: "local" | "server" | "unknown";
          requires_login?: boolean;
          sort_order?: number;
          tags?: string[];
          updated_at?: string;
          url: string;
        };
        Update: {
          category_id?: string;
          created_at?: string;
          description?: string;
          icon_url?: string | null;
          id?: string;
          name?: string;
          pricing_type?: "free" | "freemium" | "paid";
          processing_type?: "local" | "server" | "unknown";
          requires_login?: boolean;
          sort_order?: number;
          tags?: string[];
          updated_at?: string;
          url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tools_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      user_categories: {
        Row: {
          created_at: string;
          id: string;
          is_system: boolean;
          name: string;
          sort_order: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_system?: boolean;
          name: string;
          sort_order?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_system?: boolean;
          name?: string;
          sort_order?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_menu_items: {
        Row: {
          created_at: string;
          custom_description: string | null;
          custom_icon_url: string | null;
          custom_name: string | null;
          custom_url: string | null;
          id: string;
          sort_order: number;
          tool_id: string | null;
          updated_at: string;
          user_category_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          custom_description?: string | null;
          custom_icon_url?: string | null;
          custom_name?: string | null;
          custom_url?: string | null;
          id?: string;
          sort_order?: number;
          tool_id?: string | null;
          updated_at?: string;
          user_category_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          custom_description?: string | null;
          custom_icon_url?: string | null;
          custom_name?: string | null;
          custom_url?: string | null;
          id?: string;
          sort_order?: number;
          tool_id?: string | null;
          updated_at?: string;
          user_category_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_menu_items_tool_id_fkey";
            columns: ["tool_id"];
            isOneToOne: false;
            referencedRelation: "tools";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_menu_items_user_category_id_user_id_fkey";
            columns: ["user_category_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "user_categories";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      delete_user_category: {
        Args: {
          category_id: string;
        };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
