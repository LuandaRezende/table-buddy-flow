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
      current_customer: (status === "occupied" || status === "reserved") ? customerName || null : null,
      occupied_at: status === "occupied" ? new Date().toISOString() : null,
    };

    // Optimistic UI update
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, ...updateData } : t))
    );

    console.log('testeee', updateData)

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

    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length > 50) {
      toast({ title: "Nome inválido", description: "Nome da mesa deve ter entre 1 e 50 caracteres.", variant: "destructive" });
      return false;
    }
    if (capacity < 1 || capacity > 20 || !Number.isInteger(capacity)) {
      toast({ title: "Capacidade inválida", description: "A capacidade deve ser entre 1 e 20 lugares.", variant: "destructive" });
      return false;
    }

    const { error } = await supabase.from("tables").insert({
      restaurant_id: restaurantId,
      name: trimmedName,
      capacity,
    });

    if (error) {
      toast({ title: "Erro ao criar mesa", description: error.message, variant: "destructive" });
      return false;
    }

    return true;
  };

  const updateTable = async (tableId: string, name: string, capacity: number, customerName?: string) => {
    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length > 50) {
      toast({ title: "Nome inválido", description: "Nome da mesa deve ter entre 1 e 50 caracteres.", variant: "destructive" });
      return false;
    }
    if (capacity < 1 || capacity > 20 || !Number.isInteger(capacity)) {
      toast({ title: "Capacidade inválida", description: "A capacidade deve ser entre 1 e 20 lugares.", variant: "destructive" });
      return false;
    }

    const updateData: Partial<RestaurantTable> = { name: trimmedName, capacity };
    if (customerName !== undefined) {
      updateData.current_customer = customerName.trim() || null;
    }

    // Optimistic UI update
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, ...updateData } : t))
    );

    const { error } = await supabase
      .from("tables")
      .update(updateData)
      .eq("id", tableId);

    if (error) {
      toast({ title: "Erro ao atualizar mesa", description: error.message, variant: "destructive" });
      fetchTables();
      return false;
    }

    return true;
  };

  const deleteTable = async (tableId: string) => {
    // Optimistic UI update to make it disappear instantly
    setTables((prev) => prev.filter((t) => t.id !== tableId));

    const { error } = await supabase.from("tables").delete().eq("id", tableId);

    if (error) {
      toast({ title: "Erro ao excluir mesa", description: error.message, variant: "destructive" });
      // Revert if error
      fetchTables();
      return false;
    }

    return true;
  };

  return { tables, loading, updateTableStatus, createTable, updateTable, deleteTable, refetch: fetchTables };
}
