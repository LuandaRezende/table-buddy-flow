import { useEffect, useState, useCallback } from "react";
import { supabase, RestaurantTable, TableStatus } from "@/lib/supabase";
import { useAuth } from "./useAuth";
import { useToast } from "@/hooks/use-toast";

export function useTables() {
  const { restaurantId } = useAuth();
  const { toast } = useToast();
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTables = useCallback(async () => {
    if (!restaurantId) {
      setTables([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("tables")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("name");

    if (error) {
      toast({ title: "Erro ao carregar mesas", description: error.message, variant: "destructive" });
    } else {
      setTables(data as RestaurantTable[]);
    }
    setLoading(false);
  }, [restaurantId, toast]);

  useEffect(() => {
    fetchTables();
  }, [fetchTables]);

  // Real-time subscription
  useEffect(() => {
    if (!restaurantId) return;

    const channel = supabase
      .channel(`tables-${restaurantId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tables",
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        () => {
          fetchTables();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId, fetchTables]);

  const updateTableStatus = async (
    tableId: string,
    status: TableStatus,
    customerName?: string
  ) => {
    const updateData: Partial<RestaurantTable> = {
      status,
      current_customer: status === "occupied" ? customerName || null : null,
      occupied_at: status === "occupied" ? new Date().toISOString() : null,
    };

    const { error } = await supabase
      .from("tables")
      .update(updateData)
      .eq("id", tableId);

    if (error) {
      toast({ title: "Erro ao atualizar mesa", description: error.message, variant: "destructive" });
      return false;
    }

    return true;
  };

  const createTable = async (name: string, capacity: number) => {
    if (!restaurantId) return false;

    const { error } = await supabase.from("tables").insert({
      restaurant_id: restaurantId,
      name,
      capacity,
    });

    if (error) {
      toast({ title: "Erro ao criar mesa", description: error.message, variant: "destructive" });
      return false;
    }

    return true;
  };

  const updateTable = async (tableId: string, name: string, capacity: number) => {
    const { error } = await supabase
      .from("tables")
      .update({ name, capacity })
      .eq("id", tableId);

    if (error) {
      toast({ title: "Erro ao atualizar mesa", description: error.message, variant: "destructive" });
      return false;
    }

    return true;
  };

  const deleteTable = async (tableId: string) => {
    const { error } = await supabase.from("tables").delete().eq("id", tableId);

    if (error) {
      toast({ title: "Erro ao excluir mesa", description: error.message, variant: "destructive" });
      return false;
    }

    return true;
  };

  return { tables, loading, updateTableStatus, createTable, updateTable, deleteTable, refetch: fetchTables };
}
