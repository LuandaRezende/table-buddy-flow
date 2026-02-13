import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Users } from "lucide-react";
import { WaitlistEntry } from "@/lib/supabase";

interface EditWaitlistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: WaitlistEntry | null;
  onEdit: (entryId: string, customerName: string, partySize: number) => Promise<boolean>;
}

export function EditWaitlistDialog({ open, onOpenChange, entry, onEdit }: EditWaitlistDialogProps) {
  const [customerName, setCustomerName] = useState("");
  const [partySize, setPartySize] = useState("2");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (entry) {
      setCustomerName(entry.customer_name);
      setPartySize(String(entry.party_size));
    }
  }, [entry]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !entry) return;

    setLoading(true);
    const success = await onEdit(entry.id, customerName.trim(), parseInt(partySize) || 1);
    setLoading(false);

    if (success) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-5 w-5 text-primary" />
            Editar na Lista de Espera
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="editCustomerName">Nome ou Identificador</Label>
            <Input
              id="editCustomerName"
              placeholder="Ex: João, Mesa #15, Reserva Silva..."
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              maxLength={100}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="editPartySize" className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              Quantidade de Pessoas
            </Label>
            <Input
              id="editPartySize"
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
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
