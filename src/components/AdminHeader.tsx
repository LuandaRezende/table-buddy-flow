import { Button } from "@/components/ui/button";
import { LogOut, Copy, ExternalLink } from "lucide-react";
import { SelfServiceToggle } from "@/components/SelfServiceToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function AdminHeader() {
  const { user, signOut, restaurantId } = useAuth();
  const { toast } = useToast();
  const [restaurantSlug, setRestaurantSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!restaurantId) return;

    const fetchRestaurant = async () => {
      const { data } = await supabase
        .from("restaurants")
        .select("slug")
        .eq("id", restaurantId)
        .maybeSingle();
      
      if (data) {
        setRestaurantSlug(data.slug);
      }
    };

    fetchRestaurant();
  }, [restaurantId]);

  const publicUrl = restaurantSlug 
    ? `${window.location.origin}/r/${restaurantSlug}` 
    : null;

  const copyPublicLink = () => {
    if (publicUrl) {
      navigator.clipboard.writeText(publicUrl);
      toast({ title: "Link copiado!", description: "Compartilhe com seus clientes." });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border">
      <div className="container py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">M</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="font-semibold text-foreground leading-tight">Mesa Manager</h1>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SelfServiceToggle />
          {publicUrl && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="hidden sm:flex"
                onClick={copyPublicLink}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copiar Link Público
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="sm:hidden"
                onClick={copyPublicLink}
              >
                <Copy className="h-4 w-4" />
              </Button>
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex"
              >
                <Button variant="ghost" size="icon">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            </>
          )}
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={signOut}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
