import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RestaurantTable } from "@/lib/supabase";

interface ReserveTableDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  table: RestaurantTable | null;
  onReserve: (tableId: string, customerName: string) => Promise<boolean>;
}

export function ReserveTableDialog({ open, onOpenChange, table, onReserve }: ReserveTableDialogProps) {
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!table || !customerName.trim()) return;

    setLoading(true);
    const success = await onReserve(table.id, customerName);
    setLoading(false);

    if (success) {
      setCustomerName("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!val) setCustomerName("");
      onOpenChange(val);
    }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reservar {table?.name}</DialogTitle>
          <DialogDescription>
            Deixe esta mesa separada para um cliente informando o nome da reserva abaixo.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleReserve} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reserve-name">Nome da Reserva</Label>
            <Input
              id="reserve-name"
              placeholder="Ex: Família Silva ou Aniversário do João"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Reservando..." : "Confirmar Reserva"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
