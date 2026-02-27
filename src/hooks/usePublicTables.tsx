import { useEffect, useState, useCallback } from "react";
import { supabase, RestaurantTable, Restaurant } from "@/lib/supabase";

export interface PublicWaitlistEntry {
  entry_position: number;
  entry_party_size: number;
  entry_created_at: string;
  entry_customer_name: string;
  entry_id: string;
}

export function usePublicTables(slug: string) {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [waitlistCount, setWaitlistCount] = useState(0);
  const [waitlistEntries, setWaitlistEntries] = useState<PublicWaitlistEntry[]>([]);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const validateSlug = (slug: string): boolean => {
    if (!slug || slug.length > 150) return false;
    return /^[a-z0-9-_]+$/i.test(slug);
  };

  const fetchData = useCallback(async () => {
    if (!slug || !validateSlug(slug)) {
      if (slug) setError("Restaurante não encontrado");
      setLoading(false);
      return;
    }

    // First get restaurant by slug
    const { data: restaurantData, error: restaurantError } = await supabase
      .from("restaurants")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (restaurantError || !restaurantData) {
      setError("Restaurante não encontrado");
      setLoading(false);
      return;
    }

    setRestaurant(restaurantData as Restaurant);

    // Fetch tables and waitlist data in parallel using secure RPC functions
    const [tablesResult, waitlistCountResult, waitlistPublicResult] = await Promise.all([
      supabase
        .from("tables")
        .select("*")
        .eq("restaurant_id", restaurantData.id)
        .order("name"),
      supabase.rpc("get_restaurant_waitlist_count", { _restaurant_id: restaurantData.id }),
      supabase.rpc("get_restaurant_waitlist_public", { _restaurant_id: restaurantData.id }),
    ]);

    if (tablesResult.error) {
      setError("Erro ao carregar mesas");
    } else {
      setTables(tablesResult.data as RestaurantTable[]);
    }

    if (!waitlistCountResult.error) {
      setWaitlistCount(waitlistCountResult.data ?? 0);
    }

    if (!waitlistPublicResult.error) {
      setWaitlistEntries((waitlistPublicResult.data ?? []) as PublicWaitlistEntry[]);
    }

    setLoading(false);
  }, [slug]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Real-time subscription for public view
  useEffect(() => {
    if (!restaurant?.id) return;

    const channel = supabase
      .channel(`public-tables-${restaurant.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tables",
          filter: `restaurant_id=eq.${restaurant.id}`,
        },
        () => {
          fetchData();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "waitlist",
          filter: `restaurant_id=eq.${restaurant.id}`,
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurant?.id, fetchData]);

  return { tables, waitlistCount, waitlistEntries, restaurant, loading, error, refetch: fetchData };
}
