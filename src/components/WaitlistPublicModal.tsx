import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Users, Clock, X } from "lucide-react";
import { PublicWaitlistEntry } from "@/hooks/usePublicTables";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

interface WaitlistPublicModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  waitlistEntries: PublicWaitlistEntry[];
  onRemoved?: () => void;
}

export function WaitlistPublicModal({
  open,
  onOpenChange,
  waitlistEntries,
  onRemoved,
}: WaitlistPublicModalProps) {
  const { toast } = useToast();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const getStoredToken = (entryId: string): string | null => {
    return localStorage.getItem(`waitlist_token_${entryId}`);
  };

  const handleRemove = async (entry: PublicWaitlistEntry) => {
    const token = getStoredToken(entry.entry_id);
    if (!token) return;

    setRemovingId(entry.entry_id);

    const { data, error } = await supabase.rpc("self_remove_from_waitlist", {
      _entry_id: entry.entry_id,
      _access_token: token,
    });

    setRemovingId(null);

    if (error || !data) {
      toast({ title: "Erro ao sair da fila", description: "Não foi possível remover.", variant: "destructive" });
      return;
    }

    localStorage.removeItem(`waitlist_token_${entry.entry_id}`);
    toast({ title: "Removido da fila", description: "Você saiu da lista de espera." });
    onRemoved?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Lista de Espera
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto -mx-6 px-6">
          {waitlistEntries.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">Nenhuma pessoa na fila</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {waitlistEntries.map((entry) => {
                const hasToken = !!getStoredToken(entry.entry_id);
                return (
                  <li
                    key={entry.entry_id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border"
                  >
                    <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 text-primary font-semibold text-sm flex-shrink-0">
                      {entry.entry_position}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{entry.entry_customer_name}</p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {entry.entry_party_size} {entry.entry_party_size === 1 ? "pessoa" : "pessoas"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(entry.entry_created_at), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </span>
                      </div>
                    </div>
                    {hasToken && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="flex-shrink-0 h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleRemove(entry)}
                        disabled={removingId === entry.entry_id}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
