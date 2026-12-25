import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Users, Phone, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { lovable } from "@/integrations/lovable";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { formatPhone, normalizePhone } from "@/lib/phone";

interface PublicAddToWaitlistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restaurantId: string;
  onAdded?: () => void;
}

export function PublicAddToWaitlistDialog({ open, onOpenChange, restaurantId, onAdded }: PublicAddToWaitlistDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [partySize, setPartySize] = useState("2");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState(false);
  const [sentPhone, setSentPhone] = useState("");
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [result, setResult] = useState<{ entryId: string } | null>(null);

  const googleAuthenticated = user?.app_metadata?.provider === "google" ||
    user?.identities?.some((identity) => identity.provider === "google") === true;

  useEffect(() => {
    if (!user) {
      setVerifiedPhone(null);
      return;
    }
    supabase.rpc("get_my_verified_waitlist_phone").then(({ data }) => {
      const storedPhone = typeof data === "string" ? data : null;
      setVerifiedPhone(storedPhone);
      if (storedPhone) setPhone(formatPhone(storedPhone));
    });
  }, [user?.id]);

  const handleGoogleSignIn = async () => {
    const redirect = new URL(window.location.href);
    redirect.searchParams.set("waitlistRestaurant", restaurantId);
    setGoogleLoading(true);

    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: redirect.toString(),
        extraParams: { prompt: "select_account" },
      });

      if (result.error) {
        toast({ title: "Erro no acesso com Google", description: result.error.message, variant: "destructive" });
        return;
      }

      if (result.redirected) return;
    } catch (error) {
      toast({
        title: "Erro no acesso com Google",
        description: error instanceof Error ? error.message : "Não foi possível conectar sua conta Google.",
        variant: "destructive",
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  const sendPhoneOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedPhone = normalizePhone(phone);
    if (!normalizedPhone) {
      setPhoneError(true);
      return;
    }
    setPhoneError(false);

    setLoading(true);
    const { error } = await supabase.functions.invoke("send-phone-otp", { body: { phone: normalizedPhone } });
    setLoading(false);
    if (error) {
      toast({ title: "Não foi possível enviar o código", description: error.message, variant: "destructive" });
      return;
    }

    setSentPhone(normalizedPhone);
    setPhone(formatPhone(normalizedPhone));
    setOtpSent(true);
    toast({ title: "Código enviado", description: "Confira as mensagens SMS do telefone informado." });
  };

  const verifyPhoneOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    const { error } = await supabase.functions.invoke("verify-phone-otp", { body: { phone: sentPhone, code: otp } });
    setLoading(false);
    if (error) {
      toast({ title: "Código inválido ou expirado", description: error.message, variant: "destructive" });
      return;
    }

    setOtp("");
    setOtpSent(false);
    setVerifiedPhone(sentPhone);
    toast({ title: "Telefone verificado", description: "Agora você pode entrar na fila." });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !googleAuthenticated || !verifiedPhone || !user.email_confirmed_at) {
      toast({ title: "Verificação necessária", description: "Entre com Google e confirme seu e-mail e telefone antes de continuar.", variant: "destructive" });
      return;
    }
    const size = Number(partySize);
    if (!Number.isInteger(size) || size < 1 || size > 20) return;

    setLoading(true);
    const { data, error } = await supabase.rpc("self_add_to_waitlist", {
      _restaurant_id: restaurantId,
      _customer_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? "Cliente",
      _party_size: size,
      _access_token: crypto.randomUUID(),
    });
    setLoading(false);

    if (error) {
      const duplicate = /already have an active entry/i.test(error.message);
      toast({
        title: duplicate ? "Você já está na fila" : "Erro ao entrar na fila",
        description: duplicate ? "Você já possui uma entrada ativa neste restaurante." : error.message,
        variant: "destructive",
      });
      return;
    }

    const entryId = data as string;
    setResult({ entryId });
    toast({ title: "Você está na fila!", description: `${user.user_metadata?.full_name ?? "Sua entrada"} foi adicionada.` });
    onAdded?.();
  };

  const handleRemoveSelf = async () => {
    if (!result) return;
    setLoading(true);
    const { data, error } = await supabase.rpc("self_remove_my_waitlist", {
      _entry_id: result.entryId,
    });
    setLoading(false);

    if (error || !data) {
      toast({ title: "Erro ao sair da fila", description: "Não foi possível remover sua entrada.", variant: "destructive" });
      return;
    }

    setResult(null);
    setPartySize("2");
    onAdded?.();
    onOpenChange(false);
    toast({ title: "Removido da fila", description: "Você saiu da lista de espera." });
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen && !result) {
      setPartySize("2");
      setOtp("");
      setOtpSent(false);
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            {result ? "Você está na fila!" : "Entrar na Fila"}
          </DialogTitle>
          {!result && <DialogDescription>Use sua conta Google e confirme um telefone para proteger sua posição e receber atualizações do atendimento.</DialogDescription>}
        </DialogHeader>

        {result ? (
          <div className="space-y-4">
            <p className="text-muted-foreground">Você foi adicionado à fila. Aguarde ser chamado.</p>
            <DialogFooter>
              <Button variant="outline" onClick={() => handleClose(false)}>Fechar</Button>
              <Button variant="destructive" onClick={handleRemoveSelf} disabled={loading}>{loading ? "Removendo..." : "Sair da Fila"}</Button>
            </DialogFooter>
          </div>
        ) : !user ? (
          <div className="space-y-4">
            <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">Sua conta Google será usada para identificar sua entrada. O e-mail e o telefone não aparecem na fila pública.</div>
            <GoogleSignInButton onClick={handleGoogleSignIn} disabled={googleLoading} />
          </div>
        ) : !googleAuthenticated ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Para entrar na fila, autentique-se com uma conta Google.</p>
            <GoogleSignInButton onClick={handleGoogleSignIn} disabled={googleLoading} />
          </div>
        ) : !user.email_confirmed_at ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-foreground">O Google não confirmou o e-mail desta conta. Entre com uma conta Google com e-mail verificado.</div>
        ) : verifiedPhone ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 rounded-lg bg-primary/5 p-3 text-sm text-primary"><ShieldCheck className="h-4 w-4" />Conta Google e telefone verificados</div>
            <div className="space-y-2">
              <Label htmlFor="publicPartySize" className="flex items-center gap-1.5"><Users className="h-4 w-4" />Quantidade de pessoas</Label>
              <Input id="publicPartySize" type="number" min="1" max="20" value={partySize} onChange={(event) => setPartySize(event.target.value)} required />
            </div>
            <p className="text-xs text-muted-foreground">Usaremos seus dados somente para gerenciar esta entrada e avisar sobre o atendimento. Não enviaremos marketing.</p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleClose(false)}>Cancelar</Button>
              <Button type="submit" disabled={loading}>{loading ? "Entrando..." : "Entrar na Fila"}</Button>
            </DialogFooter>
          </form>
        ) : (
          <form onSubmit={otpSent ? verifyPhoneOtp : sendPhoneOtp} className="space-y-4">
            <div className="flex items-center gap-2 rounded-lg bg-primary/5 p-3 text-sm text-primary"><Phone className="h-4 w-4" />Verifique seu telefone por SMS</div>
            {!otpSent ? (
              <div className="space-y-2">
                <Label htmlFor="waitlist-phone">Seu telefone com DDD</Label>
                <Input
                  id="waitlist-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="(35) 98818-3184"
                  value={phone}
                  onChange={(event) => { setPhone(formatPhone(event.target.value)); setPhoneError(false); }}
                  onBlur={() => setPhoneError(!!phone && !normalizePhone(phone))}
                  aria-invalid={phoneError}
                  aria-describedby={phoneError ? "waitlist-phone-error" : "waitlist-phone-help"}
                  required
                  autoFocus
                />
                {phoneError ? (
                  <p id="waitlist-phone-error" role="alert" className="text-sm text-destructive">Confira o DDD e o número: use 10 ou 11 dígitos, como (35) 98818-3184.</p>
                ) : (
                  <p id="waitlist-phone-help" className="text-xs text-muted-foreground">Digite o DDD e o número. Pode colar com 55 também; adicionamos o código do Brasil automaticamente. Para outros países, use + e o código do país.</p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="waitlist-phone-otp">Código de 6 dígitos enviado para {phone}</Label>
                <Input id="waitlist-phone-otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value)} required autoFocus />
              </div>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleClose(false)}>Cancelar</Button>
              <Button type="submit" disabled={loading || (otpSent && otp.length !== 6)}>{loading ? "Aguarde..." : otpSent ? "Confirmar telefone" : "Enviar código"}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
