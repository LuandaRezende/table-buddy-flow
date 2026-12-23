import { RestaurantTable } from "@/lib/supabase";
import { Users, Clock, UserPlus, UserMinus, Trash2, Pencil, CalendarClock, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface TableCardProps {
  table: RestaurantTable;
  onOccupy?: (table: RestaurantTable) => void;
  onFree?: (table: RestaurantTable) => void;
  onReserve?: (table: RestaurantTable) => void;
  onDelete?: (table: RestaurantTable) => void;
  onEdit?: (table: RestaurantTable) => void;
  isReadOnly?: boolean;
}

export function TableCard({ table, onOccupy, onFree, onReserve, onDelete, onEdit, isReadOnly = false }: TableCardProps) {
  const isFree = table.status === "free";
  const isReserved = table.status === "reserved";
  
  return (
    <div
      className={cn(
        "relative rounded-lg border-2 p-4 transition-all duration-200 animate-slide-up flex flex-col min-h-full",
        isFree && "border-table-free/30 bg-table-free-bg",
        isReserved && "border-table-reserved/30 bg-table-reserved-bg",
        (!isFree && !isReserved) && "border-table-occupied/30 bg-table-occupied-bg"
      )}
    >
      {/* Action buttons */}
      {!isReadOnly && (
        <div className={cn("absolute top-2 flex gap-1 z-10", isFree ? "right-2" : "right-8")}>
          {onEdit && (
            <button
              onClick={() => onEdit(table)}
              className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors bg-background/50 backdrop-blur-sm"
              title="Editar mesa"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {onDelete && isFree && (
            <button
              onClick={() => onDelete(table)}
              className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors bg-background/50 backdrop-blur-sm"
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
            isReserved ? "bg-table-reserved" : "bg-table-occupied"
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
          {table.occupied_at && !isReserved && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(new Date(table.occupied_at), { 
                addSuffix: true, 
                locale: ptBR 
              })}
            </p>
          )}
          {isReserved && (
             <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1 font-semibold text-table-reserved">
                Mesa Reservada
             </p>
          )}
        </div>
      )}

      {/* Actions */}
      {!isReadOnly && (
        <div className="mt-auto pt-3 flex flex-col gap-2">
          {isFree ? (
            <>
              <Button
                variant="default"
                size="sm"
                className="w-full"
                onClick={() => onOccupy?.(table)}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Ocupar Mesa
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => onReserve?.(table)}
              >
                <CalendarClock className="h-4 w-4 mr-2" />
                Reservar
              </Button>
            </>
          ) : isReserved ? (
            <>
              <Button
                 variant="default"
                 size="sm"
                 className="w-full"
                 onClick={() => onOccupy?.(table)}
              >
                 <UserPlus className="h-4 w-4 mr-2" />
                 Cliente Chegou (Ocupar)
              </Button>
              <Button
                 variant="outline"
                 size="sm"
                 className="w-full"
                 onClick={() => onFree?.(table)}
              >
                 <Ban className="h-4 w-4 mr-2" />
                 Cancelar Reserva
              </Button>
            </>
          ) : (
            <Button
              variant="default"
              size="sm"
              className="w-full"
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
            isFree && "bg-table-free text-table-free-foreground",
            isReserved && "bg-table-reserved text-table-reserved-foreground",
            (!isFree && !isReserved) && "bg-table-occupied text-table-occupied-foreground"
          )}
        >
          {isFree ? "Livre" : isReserved ? "Reservada" : "Ocupada"}
        </div>
      )}
    </div>
  );
}
