import { useEffect, useState, useCallback } from "react";
import { supabase, WaitlistEntry } from "@/lib/supabase";
import { useAuth } from "./useAuth";
import { useToast } from "@/hooks/use-toast";

export function useWaitlist() {
  const { restaurantId } = useAuth();
  const { toast } = useToast();
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWaitlist = useCallback(async () => {
    if (!restaurantId) {
      setWaitlist([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("waitlist")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .eq("status", "waiting")
      .order("created_at", { ascending: true });

    if (error) {
      toast({ title: "Erro ao carregar lista de espera", description: error.message, variant: "destructive" });
    } else {
      setWaitlist(data as WaitlistEntry[]);
    }
    setLoading(false);
  }, [restaurantId, toast]);

  useEffect(() => {
    fetchWaitlist();
  }, [fetchWaitlist]);

  // Real-time subscription
  useEffect(() => {
    if (!restaurantId) return;

    const channel = supabase
      .channel(`waitlist-${restaurantId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "waitlist",
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        () => {
          fetchWaitlist();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId, fetchWaitlist]);

  const addToWaitlist = async (customerName: string, partySize: number = 1) => {
    if (!restaurantId) return false;

    const { error } = await supabase.from("waitlist").insert({
      restaurant_id: restaurantId,
      customer_name: customerName,
      party_size: partySize,
    });

    if (error) {
      toast({ title: "Erro ao adicionar à lista", description: error.message, variant: "destructive" });
      return false;
    }

    toast({ title: "Adicionado à lista!", description: `${customerName} está na fila.` });
    return true;
  };

  const updateWaitlistEntry = async (entryId: string, customerName: string, partySize: number) => {
    const { error } = await supabase
      .from("waitlist")
      .update({ customer_name: customerName, party_size: partySize })
      .eq("id", entryId);

    if (error) {
      toast({ title: "Erro ao atualizar entrada", description: error.message, variant: "destructive" });
      return false;
    }

    return true;
  };

  const removeFromWaitlist = async (entryId: string) => {
    const { error } = await supabase
      .from("waitlist")
      .update({ status: "cancelled" })
      .eq("id", entryId);

    if (error) {
      toast({ title: "Erro ao remover da lista", description: error.message, variant: "destructive" });
      return false;
    }

    return true;
  };

  const seatCustomer = async (entryId: string, tableId: string) => {
    const { error } = await supabase
      .from("waitlist")
      .update({
        status: "seated",
        table_id: tableId,
        seated_at: new Date().toISOString(),
      })
      .eq("id", entryId);

    if (error) {
      toast({ title: "Erro ao alocar cliente", description: error.message, variant: "destructive" });
      return false;
    }

    return true;
  };

  const getNextInLine = () => {
    return waitlist.length > 0 ? waitlist[0] : null;
  };

  return {
    waitlist,
    loading,
    addToWaitlist,
    updateWaitlistEntry,
    removeFromWaitlist,
    seatCustomer,
    getNextInLine,
    refetch: fetchWaitlist,
  };
}
