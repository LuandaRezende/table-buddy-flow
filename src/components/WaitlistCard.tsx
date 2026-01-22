import { WaitlistEntry } from "@/lib/supabase";
import { Users, Clock, X, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface WaitlistCardProps {
  entry: WaitlistEntry;
  position: number;
  onRemove?: (entry: WaitlistEntry) => void;
  onEdit?: (entry: WaitlistEntry) => void;
}

export function WaitlistCard({ entry, position, onRemove, onEdit }: WaitlistCardProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-waitlist-bg border border-waitlist/20 animate-slide-up">
      {/* Position */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-waitlist text-waitlist-foreground flex items-center justify-center font-bold text-sm">
        {position}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground truncate">{entry.customer_name}</p>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {entry.party_size}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(new Date(entry.created_at), { 
              addSuffix: true, 
              locale: ptBR 
            })}
          </span>
        </div>
      </div>

      {/* Edit button */}
      {onEdit && (
        <Button
          variant="ghost"
          size="icon"
          className="flex-shrink-0 h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
          onClick={() => onEdit(entry)}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      )}

      {/* Remove button */}
      {onRemove && (
        <Button
          variant="ghost"
          size="icon"
          className="flex-shrink-0 h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => onRemove(entry)}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
