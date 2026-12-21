import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RestaurantTable } from "@/lib/supabase";
import { useEffect } from "react";

interface ReserveTableDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  table: RestaurantTable | null;
  freeTables?: RestaurantTable[];
  onReserve: (tableId: string, customerName: string) => Promise<boolean>;
}

export function ReserveTableDialog({ open, onOpenChange, table, freeTables = [], onReserve }: ReserveTableDialogProps) {
  const [customerName, setCustomerName] = useState("");
  const [selectedTableId, setSelectedTableId] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (table) {
      setSelectedTableId(table.id);
    } else {
      setSelectedTableId("");
    }
  }, [table, open]);

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTableId || !customerName.trim()) return;

    setLoading(true);
    const success = await onReserve(selectedTableId, customerName);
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
          <DialogTitle>{table ? `Reservar ${table.name}` : "Criar Nova Reserva"}</DialogTitle>
          <DialogDescription>
            {table ? "Deixe esta mesa separada para um cliente informando o nome da reserva abaixo." : "Selecione uma mesa livre e informe o nome para criar a reserva."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleReserve} className="space-y-4">
          {!table && (
            <div className="space-y-2">
              <Label htmlFor="table-select">Mesa Livre</Label>
              <Select value={selectedTableId} onValueChange={setSelectedTableId} required>
                <SelectTrigger id="table-select">
                  <SelectValue placeholder="Selecione uma mesa..." />
                </SelectTrigger>
                <SelectContent>
                  {freeTables.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">Nenhuma mesa livre disponível</div>
                  ) : (
                    freeTables.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name} ({t.capacity} lugares)
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          )}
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
