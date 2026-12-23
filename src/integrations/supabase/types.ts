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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      customer_phone_verifications: {
        Row: {
          phone_e164: string
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          phone_e164: string
          user_id: string
          verified_at?: string
        }
        Update: {
          phone_e164?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      restaurant_users: {
        Row: {
          created_at: string
          id: string
          restaurant_id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          restaurant_id: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          restaurant_id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_users_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          created_at: string
          id: string
          name: string
          self_service_waitlist: boolean
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          self_service_waitlist?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          self_service_waitlist?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      table_status: {
        Row: {
          capacity: number
          created_at: string
          current_customer: string | null
          id: string
          name: string
          occupied_at: string | null
          restaurant_id: string
          status: Database["public"]["Enums"]["table_availability_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number
          created_at?: string
          current_customer?: string | null
          id?: string
          name: string
          occupied_at?: string | null
          restaurant_id: string
          status?: Database["public"]["Enums"]["table_availability_status"]
          updated_at?: string
        }
        Update: {
          capacity?: number
          created_at?: string
          current_customer?: string | null
          id?: string
          name?: string
          occupied_at?: string | null
          restaurant_id?: string
          status?: Database["public"]["Enums"]["table_availability_status"]
          updated_at?: string
        }
        Relationships: []
      }
      table_status_legacy: {
        Row: {
          capacity: number
          created_at: string
          current_customer: string | null
          id: string
          name: string
          occupied_at: string | null
          restaurant_id: string
          status: Database["public"]["Enums"]["table_status_enum_legacy"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number
          created_at?: string
          current_customer?: string | null
          id?: string
          name: string
          occupied_at?: string | null
          restaurant_id: string
          status?: Database["public"]["Enums"]["table_status_enum_legacy"]
          updated_at?: string
        }
        Update: {
          capacity?: number
          created_at?: string
          current_customer?: string | null
          id?: string
          name?: string
          occupied_at?: string | null
          restaurant_id?: string
          status?: Database["public"]["Enums"]["table_status_enum_legacy"]
          updated_at?: string
        }
        Relationships: []
      }
      tables: {
        Row: {
          capacity: number
          created_at: string
          current_customer: string | null
          id: string
          name: string
          occupied_at: string | null
          reservation_expires_at: string | null
          reserved_at: string | null
          reserved_for_waitlist_id: string | null
          restaurant_id: string
          status: Database["public"]["Enums"]["table_status_enum_legacy"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number
          created_at?: string
          current_customer?: string | null
          id?: string
          name: string
          occupied_at?: string | null
          reservation_expires_at?: string | null
          reserved_at?: string | null
          reserved_for_waitlist_id?: string | null
          restaurant_id: string
          status?: Database["public"]["Enums"]["table_status_enum_legacy"]
          updated_at?: string
        }
        Update: {
          capacity?: number
          created_at?: string
          current_customer?: string | null
          id?: string
          name?: string
          occupied_at?: string | null
          reservation_expires_at?: string | null
          reserved_at?: string | null
          reserved_for_waitlist_id?: string | null
          restaurant_id?: string
          status?: Database["public"]["Enums"]["table_status_enum_legacy"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tables_reserved_for_waitlist_id_fkey"
            columns: ["reserved_for_waitlist_id"]
            isOneToOne: false
            referencedRelation: "waitlist"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tables_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          access_token: string | null
          confirmation_confirmed_at: string | null
          confirmation_expires_at: string | null
          confirmation_requested_at: string | null
          confirmation_token_hash: string | null
          created_at: string
          customer_email: string | null
          customer_name: string
          google_sub: string | null
          id: string
          party_size: number
          phone_e164: string | null
          phone_verified_at: string | null
          restaurant_id: string
          seated_at: string | null
          status: string
          table_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          confirmation_confirmed_at?: string | null
          confirmation_expires_at?: string | null
          confirmation_requested_at?: string | null
          confirmation_token_hash?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name: string
          google_sub?: string | null
          id?: string
          party_size?: number
          phone_e164?: string | null
          phone_verified_at?: string | null
          restaurant_id: string
          seated_at?: string | null
          status?: string
          table_id?: string | null
        }
        Update: {
          access_token?: string | null
          confirmation_confirmed_at?: string | null
          confirmation_expires_at?: string | null
          confirmation_requested_at?: string | null
          confirmation_token_hash?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          google_sub?: string | null
          id?: string
          party_size?: number
          phone_e164?: string | null
          phone_verified_at?: string | null
          restaurant_id?: string
          seated_at?: string | null
          status?: string
          table_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waitlist_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waitlist_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_become_first_admin: {
        Args: { _restaurant_id: string }
        Returns: boolean
      }
      get_my_verified_waitlist_phone: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_restaurant_waitlist_count: {
        Args: { _restaurant_id: string }
        Returns: number
      }
      get_restaurant_waitlist_public: {
        Args: { _restaurant_id: string }
        Returns: {
          entry_created_at: string
          entry_customer_name: string
          entry_id: string
          entry_party_size: number
          entry_position: number
        }[]
      }
      get_user_restaurant_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_restaurant_access: {
        Args: { _restaurant_id: string }
        Returns: boolean
      }
      is_restaurant_admin: {
        Args: { _restaurant_id: string }
        Returns: boolean
      }
      is_self_service_enabled: {
        Args: { _restaurant_id: string }
        Returns: boolean
      }
      self_add_to_waitlist: {
        Args: {
          _access_token: string
          _customer_name: string
          _party_size: number
          _restaurant_id: string
        }
        Returns: string
      }
      self_remove_from_waitlist: {
        Args: { _access_token: string; _entry_id: string }
        Returns: boolean
      }
      self_remove_my_waitlist: { Args: { _entry_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "staff"
      table_availability_status:
        | "available"
        | "occupied"
        | "reserved"
        | "maintenance"
      table_status_enum_legacy: "free" | "occupied" | "reserved"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "staff"],
      table_availability_status: [
        "available",
        "occupied",
        "reserved",
        "maintenance",
      ],
      table_status_enum_legacy: ["free", "occupied", "reserved"],
    },
  },
} as const
