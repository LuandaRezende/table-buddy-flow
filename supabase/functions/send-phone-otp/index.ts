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
    if (!authorization || !supabaseUrl || !anonKey) return json(401, { error: "Entre com Google para continuar." });

    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user || user.app_metadata?.provider !== "google" && !user.identities?.some((item) => item.provider === "google")) {
      return json(401, { error: "É necessário entrar com uma conta Google." });
    }
    if (!user.email_confirmed_at) return json(403, { error: "A conta Google precisa ter um e-mail verificado." });

    const { phone } = await request.json();
    if (typeof phone !== "string" || !/^[+][1-9][0-9]{7,14}$/.test(phone)) {
      return json(400, { error: "Informe um telefone E.164 válido." });
    }

    const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const serviceSid = Deno.env.get("TWILIO_VERIFY_SERVICE_SID");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const channel = Deno.env.get("TWILIO_VERIFY_CHANNEL") ?? "sms";
    if (!accountSid || !authToken || !serviceSid || !serviceRoleKey || !["sms", "whatsapp"].includes(channel)) {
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
      _operation: "send",
    });
    if (rateError) {
      console.error("OTP rate limit check failed.", rateError.message);
      return json(503, { error: "Não foi possível verificar o limite de envio." });
    }
    if (!allowed) return json(429, { error: "Muitas solicitações. Aguarde antes de pedir outro código." });

    const body = new URLSearchParams({ To: phone, Channel: channel });
    const response = await fetch(`https://verify.twilio.com/v2/Services/${serviceSid}/Verifications`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${btoa(`${accountSid}:${authToken}`)}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });
    if (!response.ok) {
      console.error("Twilio Verify failed to start a challenge.", response.status);
      return json(502, { error: "Não foi possível enviar o código. Confira o número e tente novamente." });
    }
    return json(200, { sent: true });
  } catch (error) {
    console.error("Phone verification request failed.", error);
    return json(400, { error: "Não foi possível enviar o código de verificação." });
  }
});
