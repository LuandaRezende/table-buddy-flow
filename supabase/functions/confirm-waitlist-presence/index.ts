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
    const { token } = await request.json();
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
      return json(400, { error: "Este link de confirmação é inválido." });
    }
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return json(503, { error: "A confirmação está indisponível no momento." });

    const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data, error } = await admin.rpc("confirm_waitlist_presence", { _token: token });
    if (error) {
      console.error("Presence confirmation RPC failed.", error.message);
      return json(500, { error: "Não foi possível confirmar a presença." });
    }
    if (!Array.isArray(data) || data.length === 0) {
      return json(410, { error: "Esta confirmação expirou ou já foi utilizada." });
    }
    return json(200, { confirmed: true });
  } catch (error) {
    console.error("Presence confirmation failed.", error);
    return json(400, { error: "Não foi possível confirmar a presença." });
  }
});
