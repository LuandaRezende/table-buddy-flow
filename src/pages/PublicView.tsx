import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { usePublicTables } from "@/hooks/usePublicTables";
import { TableCard } from "@/components/TableCard";
import { WaitlistPublicModal } from "@/components/WaitlistPublicModal";
import { PublicAddToWaitlistDialog } from "@/components/PublicAddToWaitlistDialog";
import { Loader2, Table2, AlertCircle, Users, UserPlus } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function PublicView() {
  const { slug } = useParams<{ slug: string }>();
  const { tables, waitlistCount, waitlistEntries, restaurant, loading, error, refetch } = usePublicTables(slug || "");
  const { user } = useAuth();
  const [showWaitlist, setShowWaitlist] = useState(false);
  const [showAddToWaitlist, setShowAddToWaitlist] = useState(false);

  useEffect(() => {
    if (!user || !restaurant) return;
    const url = new URL(window.location.href);
    const pendingRestaurantId = url.searchParams.get("waitlistRestaurant");
    if (pendingRestaurantId === restaurant.id) {
      url.searchParams.delete("waitlistRestaurant");
      window.history.replaceState({}, "", url.toString());
      setShowAddToWaitlist(true);
    }
  }, [user?.id, restaurant?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h1 className="text-xl font-semibold text-foreground mb-2">Restaurante não encontrado</h1>
        <p className="text-muted-foreground text-center">
          Verifique o link e tente novamente.
        </p>
      </div>
    );
  }

  const freeTables = tables.filter((t) => t.status === "free");
  const occupiedTables = tables.filter((t) => t.status === "occupied");
  const totalWaitingEntries = waitlistCount;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 relative flex items-center justify-center">
              <img src="/images/logo-fundo-transparente.png" alt="Logo" className="w-full h-full object-contain drop-shadow-sm" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground leading-tight">{restaurant.name}</h1>
              <p className="text-xs text-muted-foreground">Mesas disponíveis</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container py-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="p-4 rounded-lg bg-table-free-bg border border-table-free/20 text-center">
            <p className="text-3xl font-bold text-table-free">{freeTables.length}</p>
            <p className="text-sm text-muted-foreground">Mesas Livres</p>
          </div>
          <div className="p-4 rounded-lg bg-table-occupied-bg border border-table-occupied/20 text-center">
            <p className="text-3xl font-bold text-table-occupied">{occupiedTables.length}</p>
            <p className="text-sm text-muted-foreground">Mesas Ocupadas</p>
          </div>
          <button
            onClick={() => setShowWaitlist(true)}
            className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center hover:bg-primary/20 transition-colors cursor-pointer"
          >
            <p className="text-3xl font-bold text-primary">{totalWaitingEntries}</p>
            <p className="text-sm text-muted-foreground">Na Fila</p>
          </button>
        </div>

        {/* Tables grid */}
        {tables.length === 0 ? (
          <div className="text-center py-12">
            <Table2 className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">Nenhuma mesa cadastrada</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {tables.map((table) => (
              <TableCard key={table.id} table={table} isReadOnly />
            ))}
          </div>
        )}

        {/* Legend */}
        <div className="mt-8 flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-table-free" />
            <span className="text-muted-foreground">Livre</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-table-occupied" />
            <span className="text-muted-foreground">Ocupada</span>
          </div>
        </div>

        {/* Self-service button */}
        {restaurant.self_service_waitlist && (
          <div className="mt-6 flex justify-center">
            <Button size="lg" onClick={() => setShowAddToWaitlist(true)} className="gap-2">
              <UserPlus className="h-5 w-5" />
              Entrar na Fila
            </Button>
          </div>
        )}
      </main>

      {/* Waitlist Modal */}
      <WaitlistPublicModal
        open={showWaitlist}
        onOpenChange={setShowWaitlist}
        waitlistEntries={waitlistEntries}
        onRemoved={refetch}
      />

      {/* Self-add dialog */}
      {restaurant.self_service_waitlist && (
        <PublicAddToWaitlistDialog
          open={showAddToWaitlist}
          onOpenChange={setShowAddToWaitlist}
          restaurantId={restaurant.id}
          onAdded={refetch}
        />
      )}
    </div>
  );
}
