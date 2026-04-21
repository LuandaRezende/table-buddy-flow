import { supabase } from "@/integrations/supabase/client";

export { supabase };

// Type helpers
export type TableStatus = "free" | "occupied" | "reserved";
export type WaitlistStatus = "waiting" | "seated" | "cancelled";

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  self_service_waitlist: boolean;
  created_at: string;
  updated_at: string;
}

export interface RestaurantTable {
  id: string;
  restaurant_id: string;
  name: string;
  capacity: number;
  status: TableStatus;
  current_customer: string | null;
  occupied_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WaitlistEntry {
  id: string;
  restaurant_id: string;
  customer_name: string;
  party_size: number;
  status: WaitlistStatus;
  created_at: string;
  seated_at: string | null;
  table_id: string | null;
  access_token: string | null;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}
