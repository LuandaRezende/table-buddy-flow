import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Users } from "lucide-react";

export function SelfServiceToggle() {
  const { restaurantId } = useAuth();
  const { toast } = useToast();
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!restaurantId) return;

    const fetch = async () => {
      const { data } = await supabase
        .from("restaurants")
        .select("self_service_waitlist")
        .eq("id", restaurantId)
        .maybeSingle();

      if (data) {
        setEnabled(data.self_service_waitlist ?? false);
      }
      setLoading(false);
    };

    fetch();
  }, [restaurantId]);

  const handleToggle = async (checked: boolean) => {
    if (!restaurantId) return;

    setEnabled(checked);

    const { error } = await supabase
      .from("restaurants")
      .update({ self_service_waitlist: checked })
      .eq("id", restaurantId);

    if (error) {
      setEnabled(!checked);
      toast({
        title: "Erro ao atualizar configuração",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: checked ? "Autoatendimento ativado" : "Autoatendimento desativado",
        description: checked
          ? "Clientes podem se adicionar à fila pelo link público."
          : "Apenas a equipe pode adicionar clientes à fila.",
      });
    }
  };

  if (loading) return null;

  return (
    <div className="flex items-center gap-3">
      <Switch
        id="self-service"
        checked={enabled}
        onCheckedChange={handleToggle}
      />
      <Label htmlFor="self-service" className="flex items-center gap-1.5 text-sm cursor-pointer">
        <Users className="h-4 w-4" />
        <span className="hidden sm:inline">Fila Autoatendimento</span>
      </Label>
    </div>
  );
}
