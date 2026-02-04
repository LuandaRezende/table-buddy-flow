import { useEffect, useState, useCallback } from "react";
import { supabase, RestaurantTable, Restaurant, WaitlistEntry } from "@/lib/supabase";

export function usePublicTables(slug: string) {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!slug) {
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

    // Fetch tables and waitlist in parallel
    const [tablesResult, waitlistResult] = await Promise.all([
      supabase
        .from("tables")
        .select("*")
        .eq("restaurant_id", restaurantData.id)
        .order("name"),
      supabase
        .from("waitlist")
        .select("*")
        .eq("restaurant_id", restaurantData.id)
        .eq("status", "waiting")
        .order("created_at", { ascending: true }),
    ]);

    if (tablesResult.error) {
      setError("Erro ao carregar mesas");
    } else {
      setTables(tablesResult.data as RestaurantTable[]);
    }

    if (!waitlistResult.error) {
      setWaitlist(waitlistResult.data as WaitlistEntry[]);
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

  return { tables, waitlist, restaurant, loading, error };
}
