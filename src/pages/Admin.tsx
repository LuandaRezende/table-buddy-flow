import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTables } from "@/hooks/useTables";
import { useWaitlist } from "@/hooks/useWaitlist";
import { AdminHeader } from "@/components/AdminHeader";
import { TableCard } from "@/components/TableCard";
import { WaitlistCard } from "@/components/WaitlistCard";
import { AddToWaitlistDialog } from "@/components/AddToWaitlistDialog";
import { OccupyTableDialog } from "@/components/OccupyTableDialog";
import { CreateTableDialog } from "@/components/CreateTableDialog";
import { EditTableDialog } from "@/components/EditTableDialog";
import { EditWaitlistDialog } from "@/components/EditWaitlistDialog";
import { SetupRestaurantDialog } from "@/components/SetupRestaurantDialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RestaurantTable, WaitlistEntry } from "@/lib/supabase";
import { Plus, Users, LayoutGrid, ListOrdered, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Admin() {
  const { user, loading: authLoading, needsSetup, setupRestaurant } = useAuth();
  const { tables, loading: tablesLoading, updateTableStatus, createTable, updateTable, deleteTable } = useTables();
  const { waitlist, loading: waitlistLoading, addToWaitlist, updateWaitlistEntry, removeFromWaitlist, seatCustomer, getNextInLine } = useWaitlist();
  const { toast } = useToast();

  const [addWaitlistOpen, setAddWaitlistOpen] = useState(false);
  const [occupyDialogOpen, setOccupyDialogOpen] = useState(false);
  const [createTableOpen, setCreateTableOpen] = useState(false);
  const [editTableOpen, setEditTableOpen] = useState(false);
  const [editWaitlistOpen, setEditWaitlistOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);
  const [selectedWaitlistEntry, setSelectedWaitlistEntry] = useState<WaitlistEntry | null>(null);

  // Redirect if not authenticated
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSetupRestaurant = async (name: string) => {
    const success = await setupRestaurant(name);
    if (success) {
      toast({ title: "Restaurante configurado!", description: `${name} está pronto para uso.` });
    } else {
      toast({ title: "Erro", description: "Não foi possível configurar o restaurante.", variant: "destructive" });
    }
    return success;
  };

  const handleOccupyTable = (table: RestaurantTable) => {
    setSelectedTable(table);
    setOccupyDialogOpen(true);
  };

  const handleConfirmOccupy = async (tableId: string, customerName: string) => {
    const success = await updateTableStatus(tableId, "occupied", customerName);
    if (success) {
      toast({ title: "Mesa ocupada!", description: `${selectedTable?.name} está agora ocupada.` });
    }
    return success;
  };

  const handleSeatFromWaitlist = async (tableId: string, entryId: string) => {
    const entry = waitlist.find(e => e.id === entryId);
    if (!entry) return false;

    const seatSuccess = await seatCustomer(entryId, tableId);
    if (seatSuccess) {
      const success = await updateTableStatus(tableId, "occupied", entry.customer_name);
      if (success) {
        toast({
          title: "Cliente alocado da fila!",
          description: `${entry.customer_name} (${entry.party_size} pessoas) foi alocado à ${selectedTable?.name}.`,
        });
      }
      return success;
    }
    return false;
  };

  const handleFreeTable = async (table: RestaurantTable) => {
    const success = await updateTableStatus(table.id, "free");
    
    if (success) {
      // Find the first person in line whose party fits the table capacity
      const nextInLine = waitlist.find(entry => entry.party_size <= table.capacity) || null;
      
      if (nextInLine) {
        const seatSuccess = await seatCustomer(nextInLine.id, table.id);
        if (seatSuccess) {
          await updateTableStatus(table.id, "occupied", nextInLine.customer_name);
          toast({
            title: "Cliente alocado automaticamente!",
            description: `${nextInLine.customer_name} (${nextInLine.party_size} pessoas) foi alocado à ${table.name} (${table.capacity} lugares).`,
          });
        }
      } else {
        toast({ title: "Mesa liberada!", description: `${table.name} está agora livre.` });
      }
    }
  };

  const handleDeleteTable = async (table: RestaurantTable) => {
    if (table.status === "occupied") {
      toast({ title: "Erro", description: "Não é possível excluir uma mesa ocupada.", variant: "destructive" });
      return;
    }
    const success = await deleteTable(table.id);
    if (success) {
      toast({ title: "Mesa excluída!", description: `${table.name} foi removida.` });
    }
  };

  const handleEditTable = (table: RestaurantTable) => {
    setSelectedTable(table);
    setEditTableOpen(true);
  };

  const handleConfirmEditTable = async (tableId: string, name: string, capacity: number) => {
    const success = await updateTable(tableId, name, capacity);
    if (success) {
      toast({ title: "Mesa atualizada!", description: `${name} foi atualizada.` });
    }
    return success;
  };

  const handleEditWaitlistEntry = (entry: WaitlistEntry) => {
    setSelectedWaitlistEntry(entry);
    setEditWaitlistOpen(true);
  };

  const handleConfirmEditWaitlist = async (entryId: string, customerName: string, partySize: number) => {
    const success = await updateWaitlistEntry(entryId, customerName, partySize);
    if (success) {
      toast({ title: "Entrada atualizada!", description: `${customerName} foi atualizado.` });
    }
    return success;
  };

  const handleRemoveFromWaitlist = async (entry: WaitlistEntry) => {
    const success = await removeFromWaitlist(entry.id);
    if (success) {
      toast({ title: "Removido da fila!", description: `${entry.customer_name} foi removido.` });
    }
  };

  const handleCreateTable = async (name: string, capacity: number) => {
    const success = await createTable(name, capacity);
    if (success) {
      toast({ title: "Mesa criada!", description: `${name} foi adicionada.` });
    }
    return success;
  };

  const freeTables = tables.filter((t) => t.status === "free");
  const occupiedTables = tables.filter((t) => t.status === "occupied");

  const isLoading = tablesLoading || waitlistLoading;

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />

      <main className="container py-4 pb-24">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Tabs defaultValue="tables" className="w-full">
            <TabsList className="w-full mb-4">
              <TabsTrigger value="tables" className="flex-1 gap-2">
                <LayoutGrid className="h-4 w-4" />
                Mesas ({tables.length})
              </TabsTrigger>
              <TabsTrigger value="waitlist" className="flex-1 gap-2">
                <ListOrdered className="h-4 w-4" />
                Fila ({waitlist.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="tables" className="mt-0">
              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 rounded-lg bg-table-free-bg border border-table-free/20">
                  <p className="text-2xl font-bold text-table-free">{freeTables.length}</p>
                  <p className="text-sm text-muted-foreground">Livres</p>
                </div>
                <div className="p-3 rounded-lg bg-table-occupied-bg border border-table-occupied/20">
                  <p className="text-2xl font-bold text-table-occupied">{occupiedTables.length}</p>
                  <p className="text-sm text-muted-foreground">Ocupadas</p>
                </div>
              </div>

              {/* Tables grid */}
              {tables.length === 0 ? (
                <div className="text-center py-12">
                  <LayoutGrid className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground mb-4">Nenhuma mesa cadastrada</p>
                  <Button onClick={() => setCreateTableOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeira Mesa
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {tables.map((table) => (
                    <TableCard
                      key={table.id}
                      table={table}
                      onOccupy={handleOccupyTable}
                      onFree={handleFreeTable}
                      onEdit={handleEditTable}
                      onDelete={handleDeleteTable}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="waitlist" className="mt-0">
              {/* Waitlist items */}
              {waitlist.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">Lista de espera vazia</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {waitlist.map((entry, index) => (
                    <WaitlistCard
                      key={entry.id}
                      entry={entry}
                      position={index + 1}
                      onEdit={handleEditWaitlistEntry}
                      onRemove={handleRemoveFromWaitlist}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </main>

      {/* Fixed bottom actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4">
        <div className="container flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setCreateTableOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Nova Mesa
          </Button>
          <Button
            className="flex-1"
            onClick={() => setAddWaitlistOpen(true)}
          >
            <Users className="h-4 w-4 mr-2" />
            Adicionar à Fila
          </Button>
        </div>
      </div>

      {/* Dialogs */}
      <SetupRestaurantDialog
        open={needsSetup}
        onSetup={handleSetupRestaurant}
      />
      <AddToWaitlistDialog
        open={addWaitlistOpen}
        onOpenChange={setAddWaitlistOpen}
        onAdd={addToWaitlist}
      />
      <OccupyTableDialog
        open={occupyDialogOpen}
        onOpenChange={setOccupyDialogOpen}
        table={selectedTable}
        waitlist={waitlist}
        onOccupy={handleConfirmOccupy}
        onSeatFromWaitlist={handleSeatFromWaitlist}
      />
      <CreateTableDialog
        open={createTableOpen}
        onOpenChange={setCreateTableOpen}
        onCreate={handleCreateTable}
      />
      <EditTableDialog
        open={editTableOpen}
        onOpenChange={setEditTableOpen}
        table={selectedTable}
        onEdit={handleConfirmEditTable}
      />
      <EditWaitlistDialog
        open={editWaitlistOpen}
        onOpenChange={setEditWaitlistOpen}
        entry={selectedWaitlistEntry}
        onEdit={handleConfirmEditWaitlist}
      />
    </div>
  );
}
