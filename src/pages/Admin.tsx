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
import { ReserveTableDialog } from "@/components/ReserveTableDialog";
import { CreateTableDialog } from "@/components/CreateTableDialog";
import { EditTableDialog } from "@/components/EditTableDialog";
import { EditWaitlistDialog } from "@/components/EditWaitlistDialog";
import { SetupRestaurantDialog } from "@/components/SetupRestaurantDialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { RestaurantTable, WaitlistEntry } from "@/lib/supabase";
import { Plus, Users, LayoutGrid, ListOrdered, Loader2, BookOpen, CalendarClock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";

export default function Admin() {
  const { user, restaurantId, loading: authLoading, needsSetup, setupRestaurant } = useAuth();
  const { tables, loading: tablesLoading, updateTableStatus, createTable, updateTable, deleteTable } = useTables();
  const { waitlist, loading: waitlistLoading, addToWaitlist, updateWaitlistEntry, removeFromWaitlist, seatCustomer } = useWaitlist();
  const { toast } = useToast();

  const [addWaitlistOpen, setAddWaitlistOpen] = useState(false);
  const [occupyDialogOpen, setOccupyDialogOpen] = useState(false);
  const [reserveDialogOpen, setReserveDialogOpen] = useState(false);
  const [createTableOpen, setCreateTableOpen] = useState(false);
  const [editTableOpen, setEditTableOpen] = useState(false);
  const [editWaitlistOpen, setEditWaitlistOpen] = useState(false);
  const [deleteTableOpen, setDeleteTableOpen] = useState(false);
  const [tableToDelete, setTableToDelete] = useState<RestaurantTable | null>(null);
  const [deleteWaitlistOpen, setDeleteWaitlistOpen] = useState(false);
  const [waitlistEntryToDelete, setWaitlistEntryToDelete] = useState<WaitlistEntry | null>(null);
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
  
  const handleReserveTable = (table: RestaurantTable) => {
    setSelectedTable(table);
    setReserveDialogOpen(true);
  };

  const handleConfirmOccupy = async (tableId: string, customerName: string) => {
    const success = await updateTableStatus(tableId, "occupied", customerName);
    if (success) {
      const tableName = selectedTable?.name || tables.find(t => t.id === tableId)?.name || "Mesa";
      toast({ title: "Mesa ocupada!", description: `${tableName} está agora ocupada.` });
    }
    return success;
  };

  const handleConfirmReserve = async (tableId: string, customerName: string) => {
    const success = await updateTableStatus(tableId, "reserved", customerName);
    if (success) {
      const tableName = selectedTable?.name || tables.find(t => t.id === tableId)?.name || "Mesa";
      toast({ title: "Mesa Reservada!", description: `${tableName} reservada com sucesso.` });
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
    if (!restaurantId) return;
    const { data, error } = await supabase.functions.invoke("release-and-assign-waitlist", {
      body: { restaurantId, tableId: table.id },
    });

    if (error) {
      let message = error.message;
      const response = (error as Error & { context?: unknown }).context;
      if (response instanceof Response) {
        try {
          const body = await response.clone().json();
          if (typeof body.error === "string") message = body.error;
        } catch {
          // Keep the SDK error message if the response is not JSON.
        }
      }
      toast({ title: "Erro ao liberar mesa", description: message, variant: "destructive" });
      return;
    }

    toast(data?.assigned
      ? { title: "Solicitação de confirmação enviada", description: "A mesa ficará reservada por até 5 minutos." }
      : {
          title: "Mesa liberada!",
          description: data?.emailNotConfigured
            ? "A confirmação automática está pausada até configurar o provedor de e-mail."
            : `${table.name} está agora livre.`,
        });
  };

  const handleDeleteTableClick = (table: RestaurantTable) => {
    if (table.status === "occupied" || table.status === "reserved") {
      toast({ title: "Erro", description: "Não é possível excluir uma mesa em uso ou reservada.", variant: "destructive" });
      return;
    }
    setTableToDelete(table);
    setDeleteTableOpen(true);
  };

  const confirmDeleteTable = async () => {
    if (!tableToDelete) return;
    const success = await deleteTable(tableToDelete.id);
    if (success) {
      toast({ title: "Mesa excluída!", description: `${tableToDelete.name} foi removida.` });
    }
    setDeleteTableOpen(false);
    setTableToDelete(null);
  };

  const handleEditTable = (table: RestaurantTable) => {
    setSelectedTable(table);
    setEditTableOpen(true);
  };

  const handleConfirmEditTable = async (tableId: string, name: string, capacity: number, customerName?: string) => {
    const success = await updateTable(tableId, name, capacity, customerName);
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

  const handleRemoveFromWaitlistClick = (entry: WaitlistEntry) => {
    setWaitlistEntryToDelete(entry);
    setDeleteWaitlistOpen(true);
  };

  const confirmRemoveFromWaitlist = async () => {
    if (!waitlistEntryToDelete) return;
    const success = await removeFromWaitlist(waitlistEntryToDelete.id);
    if (success) {
      toast({ title: "Removido da fila!", description: `${waitlistEntryToDelete.customer_name} foi removido.` });
    }
    setDeleteWaitlistOpen(false);
    setWaitlistEntryToDelete(null);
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
  const reservedTables = tables.filter((t) => t.status === "reserved");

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
            <TabsList className="w-full mb-4 overflow-x-auto justify-start border overflow-y-hidden shrink-0 flex flex-nowrap h-auto p-1">
              <TabsTrigger value="tables" className="flex-1 gap-2 whitespace-nowrap min-w-min">
                <LayoutGrid className="h-4 w-4" />
                Mesas ({tables.length})
              </TabsTrigger>
              <TabsTrigger value="waitlist" className="flex-1 gap-2 whitespace-nowrap min-w-min">
                <ListOrdered className="h-4 w-4" />
                Fila ({waitlist.length})
              </TabsTrigger>

            </TabsList>

            <TabsContent value="tables" className="mt-0">
              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="p-3 rounded-lg bg-table-free-bg border border-table-free/20 flex flex-col items-center sm:items-start text-center sm:text-left">
                  <p className="text-xl sm:text-2xl font-bold text-table-free">{freeTables.length}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">Livres</p>
                </div>
                <div className="p-3 rounded-lg bg-table-occupied-bg border border-table-occupied/20 flex flex-col items-center sm:items-start text-center sm:text-left">
                  <p className="text-xl sm:text-2xl font-bold text-table-occupied">{occupiedTables.length}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">Ocupadas</p>
                </div>
                <div className="p-3 rounded-lg bg-table-reserved-bg border border-table-reserved/20 flex flex-col items-center sm:items-start text-center sm:text-left">
                  <p className="text-xl sm:text-2xl font-bold text-table-reserved">{reservedTables.length}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">Reservadas</p>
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {tables.map((table) => (
                    <TableCard
                      key={table.id}
                      table={table}
                      onOccupy={handleOccupyTable}
                      onFree={handleFreeTable}
                      onReserve={handleReserveTable}
                      onEdit={handleEditTable}
                      onDelete={handleDeleteTableClick}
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
                      onRemove={handleRemoveFromWaitlistClick}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

          </Tabs>
        )}
      </main>

      {/* Fixed bottom actions */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4 z-10">
        <div className="container flex gap-2 sm:gap-3">
          <Button
            variant="outline"
            className="flex-1 px-2 text-xs sm:text-sm"
            onClick={() => setCreateTableOpen(true)}
          >
            <Plus className="h-4 w-4 mr-1 sm:mr-2" />
            Nova Mesa
          </Button>
          <Button
            variant="secondary"
            className="flex-1 px-2 text-xs sm:text-sm"
            onClick={() => {
              setSelectedTable(null);
              setReserveDialogOpen(true);
            }}
          >
            <CalendarClock className="h-4 w-4 mr-1 sm:mr-2" />
            Criar Reserva
          </Button>
          <Button
            className="flex-1 px-2 text-xs sm:text-sm"
            onClick={() => setAddWaitlistOpen(true)}
          >
            <Users className="h-4 w-4 mr-1 sm:mr-2" />
            Adicionar Fila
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
      <ReserveTableDialog
        open={reserveDialogOpen}
        onOpenChange={setReserveDialogOpen}
        table={selectedTable}
        freeTables={freeTables}
        onReserve={handleConfirmReserve}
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
      
      <AlertDialog open={deleteTableOpen} onOpenChange={setDeleteTableOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir mesa</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a mesa "{tableToDelete?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteTable} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteWaitlistOpen} onOpenChange={setDeleteWaitlistOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar da fila</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja apagar "{waitlistEntryToDelete?.customer_name}" da fila de espera? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoveFromWaitlist} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Apagar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
