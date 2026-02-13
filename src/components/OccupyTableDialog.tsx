import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { RestaurantTable, WaitlistEntry } from "@/lib/supabase";
import { Users, UserPlus } from "lucide-react";

interface OccupyTableDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  table: RestaurantTable | null;
  waitlist: WaitlistEntry[];
  onOccupy: (tableId: string, customerName: string) => Promise<boolean>;
  onSeatFromWaitlist: (tableId: string, entryId: string) => Promise<boolean>;
}

export function OccupyTableDialog({ open, onOpenChange, table, waitlist, onOccupy, onSeatFromWaitlist }: OccupyTableDialogProps) {
  const [mode, setMode] = useState<"manual" | "waitlist">("manual");
  const [customerName, setCustomerName] = useState("");
  const [selectedEntryId, setSelectedEntryId] = useState("");
  const [loading, setLoading] = useState(false);

  const eligibleEntries = table
    ? waitlist.filter(entry => entry.party_size <= table.capacity)
    : [];

  useEffect(() => {
    if (open) {
      setCustomerName("");
      setSelectedEntryId("");
      setMode(eligibleEntries.length > 0 ? "waitlist" : "manual");
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!table) return;

    setLoading(true);
    let success = false;

    if (mode === "waitlist" && selectedEntryId) {
      success = await onSeatFromWaitlist(table.id, selectedEntryId);
    } else {
      success = await onOccupy(table.id, customerName.trim());
    }

    setLoading(false);
    if (success) {
      setCustomerName("");
      setSelectedEntryId("");
      onOpenChange(false);
    }
  };

  const canSubmit = mode === "manual" || (mode === "waitlist" && selectedEntryId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Ocupar {table?.name}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Mode selector */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === "manual" ? "default" : "outline"}
              className="flex-1 gap-2"
              onClick={() => setMode("manual")}
            >
              <UserPlus className="h-4 w-4" />
              Cliente avulso
            </Button>
            <Button
              type="button"
              variant={mode === "waitlist" ? "default" : "outline"}
              className="flex-1 gap-2"
              onClick={() => setMode("waitlist")}
              disabled={eligibleEntries.length === 0}
            >
              <Users className="h-4 w-4" />
              Da fila ({eligibleEntries.length})
            </Button>
          </div>

          {mode === "manual" ? (
            <div className="space-y-2">
              <Label htmlFor="customer">Nome do Cliente (opcional)</Label>
              <Input
                id="customer"
                placeholder="Ex: João, Reserva Silva..."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                autoFocus
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Selecione da fila</Label>
              <RadioGroup value={selectedEntryId} onValueChange={setSelectedEntryId} className="space-y-2 max-h-48 overflow-y-auto">
                {eligibleEntries.map((entry, index) => (
                  <label
                    key={entry.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border cursor-pointer hover:bg-accent/50 transition-colors has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                  >
                    <RadioGroupItem value={entry.id} />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{entry.customer_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {entry.party_size} {entry.party_size === 1 ? "pessoa" : "pessoas"} · #{index + 1} na fila
                      </p>
                    </div>
                  </label>
                ))}
              </RadioGroup>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading || !canSubmit} className="bg-table-free hover:bg-table-free/90">
              {loading ? "Ocupando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
