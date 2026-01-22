import { RestaurantTable } from "@/lib/supabase";
import { Users, Clock, UserPlus, UserMinus, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface TableCardProps {
  table: RestaurantTable;
  onOccupy?: (table: RestaurantTable) => void;
  onFree?: (table: RestaurantTable) => void;
  onDelete?: (table: RestaurantTable) => void;
  onEdit?: (table: RestaurantTable) => void;
  isReadOnly?: boolean;
}

export function TableCard({ table, onOccupy, onFree, onDelete, onEdit, isReadOnly = false }: TableCardProps) {
  const isFree = table.status === "free";
  
  return (
    <div
      className={cn(
        "relative rounded-lg border-2 p-4 transition-all duration-200 animate-slide-up",
        isFree
          ? "border-table-free/30 bg-table-free-bg"
          : "border-table-occupied/30 bg-table-occupied-bg"
      )}
    >
      {/* Action buttons */}
      {!isReadOnly && isFree && (
        <div className="absolute top-2 right-2 flex gap-1">
          {onEdit && (
            <button
              onClick={() => onEdit(table)}
              className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
              title="Editar mesa"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(table)}
              className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              title="Excluir mesa"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Status indicator */}
      {!isFree && (
        <div
          className={cn(
            "absolute top-3 right-3 h-3 w-3 rounded-full",
            "bg-table-occupied"
          )}
        />
      )}

      {/* Table name */}
      <h3 className="text-lg font-semibold text-foreground mb-2">{table.name}</h3>

      {/* Capacity */}
      <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-3">
        <Users className="h-4 w-4" />
        <span>{table.capacity} lugares</span>
      </div>

      {/* Status info */}
      {!isFree && table.current_customer && (
        <div className="mb-3 p-2 rounded-md bg-background/50">
          <p className="text-sm font-medium text-foreground">{table.current_customer}</p>
          {table.occupied_at && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(new Date(table.occupied_at), { 
                addSuffix: true, 
                locale: ptBR 
              })}
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      {!isReadOnly && (
        <div className="mt-3">
          {isFree ? (
            <Button
              variant="default"
              size="sm"
              className="w-full bg-table-free hover:bg-table-free/90 text-table-free-foreground"
              onClick={() => onOccupy?.(table)}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Ocupar Mesa
            </Button>
          ) : (
            <Button
              variant="default"
              size="sm"
              className="w-full bg-table-occupied hover:bg-table-occupied/90 text-table-occupied-foreground"
              onClick={() => onFree?.(table)}
            >
              <UserMinus className="h-4 w-4 mr-2" />
              Liberar Mesa
            </Button>
          )}
        </div>
      )}

      {/* Status badge for read-only */}
      {isReadOnly && (
        <div
          className={cn(
            "mt-3 py-1.5 px-3 rounded-full text-center text-sm font-medium",
            isFree
              ? "bg-table-free text-table-free-foreground"
              : "bg-table-occupied text-table-occupied-foreground"
          )}
        >
          {isFree ? "Livre" : "Ocupada"}
        </div>
      )}
    </div>
  );
}
