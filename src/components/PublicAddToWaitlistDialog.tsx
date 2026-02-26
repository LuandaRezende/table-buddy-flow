import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

interface PublicAddToWaitlistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restaurantId: string;
}

export function PublicAddToWaitlistDialog({ open, onOpenChange, restaurantId }: PublicAddToWaitlistDialogProps) {
  const { toast } = useToast();
  const [customerName, setCustomerName] = useState("");
  const [partySize, setPartySize] = useState("2");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ entryId: string; accessToken: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customerName.trim();
    if (!trimmedName || trimmedName.length > 100) return;

    const size = parseInt(partySize) || 1;
    if (size < 1 || size > 50) return;

    setLoading(true);

    const accessToken = crypto.randomUUID();

    const { data, error } = await supabase
      .from("waitlist")
      .insert({
        restaurant_id: restaurantId,
        customer_name: trimmedName,
        party_size: size,
        access_token: accessToken,
      })
      .select("id")
      .single();

    setLoading(false);

    if (error) {
      toast({ title: "Erro ao entrar na fila", description: error.message, variant: "destructive" });
      return;
    }

    setResult({ entryId: data.id, accessToken });
    // Save token to localStorage
    const tokenKey = `waitlist_token_${data.id}`;
    localStorage.setItem(tokenKey, accessToken);

    toast({ title: "Você está na fila!", description: `${trimmedName}, aguarde sua vez.` });
  };

  const handleRemoveSelf = async () => {
    if (!result) return;
    setLoading(true);

    const { data, error } = await supabase.rpc("self_remove_from_waitlist", {
      _entry_id: result.entryId,
      _access_token: result.accessToken,
    });

    setLoading(false);

    if (error || !data) {
      toast({ title: "Erro ao sair da fila", description: "Não foi possível remover.", variant: "destructive" });
      return;
    }

    localStorage.removeItem(`waitlist_token_${result.entryId}`);
    setResult(null);
    setCustomerName("");
    setPartySize("2");
    onOpenChange(false);
    toast({ title: "Removido da fila", description: "Você saiu da lista de espera." });
  };

  const handleClose = (open: boolean) => {
    if (!open && !result) {
      setCustomerName("");
      setPartySize("2");
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            {result ? "Você está na fila!" : "Entrar na Fila"}
          </DialogTitle>
        </DialogHeader>

        {result ? (
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Você foi adicionado à fila. Aguarde ser chamado.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => handleClose(false)}>
                Fechar
              </Button>
              <Button variant="destructive" onClick={handleRemoveSelf} disabled={loading}>
                {loading ? "Removendo..." : "Sair da Fila"}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="publicCustomerName">Seu Nome</Label>
              <Input
                id="publicCustomerName"
                placeholder="Ex: João Silva"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                maxLength={100}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="publicPartySize" className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                Quantidade de Pessoas
              </Label>
              <Input
                id="publicPartySize"
                type="number"
                min="1"
                max="20"
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleClose(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={!customerName.trim() || loading}>
                {loading ? "Entrando..." : "Entrar na Fila"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
