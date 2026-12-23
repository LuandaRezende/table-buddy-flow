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

    const trimmedName = customerName.trim();
    if (!trimmedName || trimmedName.length > 100) {
      toast({ title: "Nome inválido", description: "Nome deve ter entre 1 e 100 caracteres.", variant: "destructive" });
      return false;
    }
    if (partySize < 1 || partySize > 20 || !Number.isInteger(partySize)) {
      toast({ title: "Tamanho inválido", description: "Grupo deve ter entre 1 e 50 pessoas.", variant: "destructive" });
      return false;
    }

    const { error } = await supabase.from("waitlist").insert({
      restaurant_id: restaurantId,
      customer_name: trimmedName,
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
    const trimmedName = customerName.trim();
    if (!trimmedName || trimmedName.length > 100) {
      toast({ title: "Nome inválido", description: "Nome deve ter entre 1 e 100 caracteres.", variant: "destructive" });
      return false;
    }
    if (partySize < 1 || partySize > 20 || !Number.isInteger(partySize)) {
      toast({ title: "Tamanho inválido", description: "Grupo deve ter entre 1 e 50 pessoas.", variant: "destructive" });
      return false;
    }

    const { error } = await supabase
      .from("waitlist")
      .update({ customer_name: trimmedName, party_size: partySize })
      .eq("id", entryId);

    if (error) {
      toast({ title: "Erro ao atualizar entrada", description: error.message, variant: "destructive" });
      return false;
    }

    return true;
  };

  const removeFromWaitlist = async (entryId: string) => {
    // Optimistic UI update to make it disappear instantly
    setWaitlist((prev) => prev.filter((e) => e.id !== entryId));

    const { error } = await supabase
      .from("waitlist")
      .update({ status: "cancelled" })
      .eq("id", entryId);

    if (error) {
      toast({ title: "Erro ao remover da lista", description: error.message, variant: "destructive" });
      // Revert if error
      fetchWaitlist();
      return false;
    }

    return true;
  };

  const seatCustomer = async (entryId: string, tableId: string) => {
    const { error } = await supabase
      .from("waitlist")
      .update({
        status: "attended",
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

  const completeByTable = async (tableId: string) => {
    const { error } = await supabase
      .from("waitlist")
      .update({ status: "completed" })
      .eq("table_id", tableId)
      .eq("status", "attended");

    if (error) {
      toast({ title: "Erro ao encerrar atendimento da fila", description: error.message, variant: "destructive" });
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
    completeByTable,
    getNextInLine,
    refetch: fetchWaitlist,
  };
}
