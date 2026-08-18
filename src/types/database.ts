export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      tools: {
        Row: {
          category_id: string
          created_at: string
          description: string
          icon_url: string | null
          id: string
          name: string
          pricing_type: string
          processing_type: string
          requires_login: boolean
          sort_order: number
          tags: string[]
          updated_at: string
          url: string
        }
        Insert: {
          category_id: string
          created_at?: string
          description?: string
          icon_url?: string | null
          id?: string
          name: string
          pricing_type: string
          processing_type: string
          requires_login?: boolean
          sort_order?: number
          tags?: string[]
          updated_at?: string
          url: string
        }
        Update: {
          category_id?: string
          created_at?: string
          description?: string
          icon_url?: string | null
          id?: string
          name?: string
          pricing_type?: string
          processing_type?: string
          requires_login?: boolean
          sort_order?: number
          tags?: string[]
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "tools_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_categories: {
        Row: {
          created_at: string
          archived_at: string | null
          external_id: string | null
          id: string
          is_pinned: boolean
          is_system: boolean
          name: string
          show_on_home: boolean
          source_kind: string
          sort_order: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          archived_at?: string | null
          external_id?: string | null
          id?: string
          is_pinned?: boolean
          is_system?: boolean
          name: string
          show_on_home?: boolean
          source_kind?: string
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          archived_at?: string | null
          external_id?: string | null
          id?: string
          is_pinned?: boolean
          is_system?: boolean
          name?: string
          show_on_home?: boolean
          source_kind?: string
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_menu_items: {
        Row: {
          created_at: string
          custom_description: string | null
          custom_icon_url: string | null
          custom_name: string | null
          custom_url: string | null
          external_id: string | null
          id: string
          override_description: string | null
          override_icon_url: string | null
          override_name: string | null
          override_url: string | null
          sort_order: number
          source_kind: string
          tool_id: string | null
          updated_at: string
          user_category_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          custom_description?: string | null
          custom_icon_url?: string | null
          custom_name?: string | null
          custom_url?: string | null
          external_id?: string | null
          id?: string
          override_description?: string | null
          override_icon_url?: string | null
          override_name?: string | null
          override_url?: string | null
          sort_order?: number
          source_kind?: string
          tool_id?: string | null
          updated_at?: string
          user_category_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          custom_description?: string | null
          custom_icon_url?: string | null
          custom_name?: string | null
          custom_url?: string | null
          external_id?: string | null
          id?: string
          override_description?: string | null
          override_icon_url?: string | null
          override_name?: string | null
          override_url?: string | null
          sort_order?: number
          source_kind?: string
          tool_id?: string | null
          updated_at?: string
          user_category_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_menu_items_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "tools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_menu_items_user_category_id_user_id_fkey"
            columns: ["user_category_id", "user_id"]
            isOneToOne: false
            referencedRelation: "user_categories"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_user_category: {
        Args: { category_id: string }
        Returns: undefined
      }
      place_user_menu_item: {
        Args: {
          item_id: string
          ordered_item_ids: string[]
          target_category_id: string
        }
        Returns: undefined
      }
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      place_catalog_tool: {
        Args: {
          ordered_tool_ids: string[]
          target_category_id: string
          tool_id: string
        }
        Returns: undefined
      }
      reorder_catalog_categories: {
        Args: { category_ids: string[] }
        Returns: undefined
      }
      reorder_user_categories: {
        Args: { category_ids: string[] }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
