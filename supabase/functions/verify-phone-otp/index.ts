import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json(405, { error: "Método não permitido." });

  try {
    const authorization = request.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!authorization || !supabaseUrl || !anonKey || !serviceRoleKey) {
      return json(401, { error: "Entre com Google para continuar." });
    }

    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user || user.app_metadata?.provider !== "google" && !user.identities?.some((item) => item.provider === "google")) {
      return json(401, { error: "É necessário entrar com uma conta Google." });
    }
    if (!user.email_confirmed_at) return json(403, { error: "A conta Google precisa ter um e-mail verificado." });

    const { phone, code } = await request.json();
    if (typeof phone !== "string" || !/^[+][1-9][0-9]{7,14}$/.test(phone) || typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return json(400, { error: "Telefone ou código inválido." });
    }

    const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const serviceSid = Deno.env.get("TWILIO_VERIFY_SERVICE_SID");
    if (!accountSid || !authToken || !serviceSid) {
      console.error("Twilio Verify configuration is incomplete.");
      return json(503, { error: "A validação de telefone ainda não está configurada." });
    }

    const sourceIp = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ??
      request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown";
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sourceIp));
    const ipHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: allowed, error: rateError } = await admin.rpc("consume_waitlist_otp_rate_limit", {
      _user_id: user.id,
      _phone: phone,
      _ip_hash: ipHash,
      _operation: "verify",
    });
    if (rateError) {
      console.error("OTP rate limit check failed.", rateError.message);
      return json(503, { error: "Não foi possível verificar o limite de tentativas." });
    }
    if (!allowed) return json(429, { error: "Muitas tentativas. Aguarde antes de tentar novamente." });

    const body = new URLSearchParams({ To: phone, Code: code });
    const response = await fetch(`https://verify.twilio.com/v2/Services/${serviceSid}/VerificationCheck`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${btoa(`${accountSid}:${authToken}`)}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });
    const verification = await response.json();
    if (!response.ok || verification.status !== "approved") {
      return json(400, { error: "Código incorreto ou expirado. Solicite outro código e tente novamente." });
    }

    const { error: saveError } = await admin.from("customer_phone_verifications").upsert({
      user_id: user.id,
      phone_e164: phone,
      verified_at: new Date().toISOString(),
    });
    if (saveError) {
      console.error("Verified phone could not be stored.", saveError.message);
      return json(500, { error: "O telefone foi verificado, mas não foi possível salvar a confirmação. Tente novamente." });
    }

    return json(200, { verified: true });
  } catch (error) {
    console.error("Phone verification failed.", error);
    return json(400, { error: "Não foi possível confirmar o telefone." });
  }
});
