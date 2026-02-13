import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Users } from "lucide-react";

interface AddToWaitlistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (customerName: string, partySize: number) => Promise<boolean>;
}

export function AddToWaitlistDialog({ open, onOpenChange, onAdd }: AddToWaitlistDialogProps) {
  const [customerName, setCustomerName] = useState("");
  const [partySize, setPartySize] = useState("2");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;

    setLoading(true);
    const success = await onAdd(customerName.trim(), parseInt(partySize) || 1);
    setLoading(false);

    if (success) {
      setCustomerName("");
      setPartySize("2");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Adicionar à Lista de Espera
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customerName">Nome ou Identificador</Label>
            <Input
              id="customerName"
              placeholder="Ex: João, Mesa #15, Reserva Silva..."
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              maxLength={100}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="partySize" className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              Quantidade de Pessoas
            </Label>
            <Input
              id="partySize"
              type="number"
              min="1"
              max="20"
              value={partySize}
              onChange={(e) => setPartySize(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!customerName.trim() || loading}>
              {loading ? "Adicionando..." : "Adicionar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
