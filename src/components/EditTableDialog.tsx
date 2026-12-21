import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, Users } from "lucide-react";
import { RestaurantTable } from "@/lib/supabase";

interface EditTableDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  table: RestaurantTable | null;
  onEdit: (tableId: string, name: string, capacity: number, customerName?: string) => Promise<boolean>;
}

export function EditTableDialog({ open, onOpenChange, table, onEdit }: EditTableDialogProps) {
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("4");
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (table) {
      setName(table.name);
      setCapacity(String(table.capacity));
      setCustomerName(table.current_customer || "");
    }
  }, [table]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !table) return;

    setLoading(true);
    const success = await onEdit(table.id, name.trim(), parseInt(capacity) || 4, table.status !== "free" ? customerName : undefined);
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
            Editar Mesa
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="editTableName">Nome da Mesa</Label>
            <Input
              id="editTableName"
              placeholder="Ex: Mesa 01, Área Externa 1..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="editCapacity" className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              Capacidade
            </Label>
            <Input
              id="editCapacity"
              type="number"
              min="1"
              max="20"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </div>

          {table && table.status !== "free" && (
            <div className="space-y-2 pt-2 border-t border-border/50">
              <Label htmlFor="editCustomerName">Nome do Cliente ({table.status === "reserved" ? "Reserva" : "Ocupando"})</Label>
              <Input
                id="editCustomerName"
                placeholder="Nome do cliente"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Deixe em branco para remover o nome.</p>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!name.trim() || loading}>
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
