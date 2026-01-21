import { useEffect, useState, useCallback } from "react";
import { supabase, RestaurantTable, Restaurant } from "@/lib/supabase";

export function usePublicTables(slug: string) {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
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

    // Then get tables
    const { data: tablesData, error: tablesError } = await supabase
      .from("tables")
      .select("*")
      .eq("restaurant_id", restaurantData.id)
      .order("name");

    if (tablesError) {
      setError("Erro ao carregar mesas");
    } else {
      setTables(tablesData as RestaurantTable[]);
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
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurant?.id, fetchData]);

  return { tables, restaurant, loading, error };
}
