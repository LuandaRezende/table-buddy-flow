import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

export default function ConfirmPresence() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");

  const confirm = async () => {
    if (!token) {
      setMessage("O link de confirmação está incompleto.");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.functions.invoke("confirm-waitlist-presence", { body: { token } });
    setLoading(false);
    if (error || !data?.confirmed) {
      let errorMessage = error?.message ?? "Este link expirou ou já foi utilizado.";
      const response = (error as Error & { context?: unknown } | null)?.context;
      if (response instanceof Response) {
        try {
          const body = await response.clone().json();
          if (typeof body.error === "string") errorMessage = body.error;
        } catch {
          // Keep the SDK message if the response is not JSON.
        }
      }
      setMessage(errorMessage);
      return;
    }
    setConfirmed(true);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            {confirmed ? <CheckCircle2 className="h-6 w-6" /> : <Clock3 className="h-6 w-6" />}
          </div>
          <CardTitle>{confirmed ? "Presença confirmada" : "Confirme sua presença"}</CardTitle>
          <CardDescription>
            {confirmed ? "Sua mesa está confirmada. A equipe do restaurante já foi avisada." : "Confirme dentro do prazo informado no e-mail para garantir a mesa."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
          {!confirmed && <Button className="w-full" onClick={confirm} disabled={loading || !token}>{loading ? "Confirmando..." : "Confirmar presença"}</Button>}
        </CardContent>
      </Card>
    </main>
  );
}
