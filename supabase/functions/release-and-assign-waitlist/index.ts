import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendWaitlistEmail } from "../_shared/waitlistEmail.ts";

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
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!authorization || !url || !anonKey || !serviceKey) return json(401, { error: "Entre novamente para continuar." });
    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) return json(401, { error: "Entre novamente para continuar." });

    const { restaurantId, tableId } = await request.json();
    if (typeof restaurantId !== "string" || typeof tableId !== "string") return json(400, { error: "Mesa inválida." });

    const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: membership } = await admin.from("restaurant_users")
      .select("id")
      .eq("restaurant_id", restaurantId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!membership) return json(403, { error: "Você não tem acesso a este restaurante." });

    if (!Deno.env.get("RESEND_API_KEY") || !Deno.env.get("EMAIL_FROM") || !Deno.env.get("PUBLIC_APP_URL")) {
      const { data: released, error: releaseError } = await admin.rpc("release_table_without_offer", {
        _restaurant_id: restaurantId,
        _table_id: tableId,
      });
      if (releaseError) return json(500, { error: "Não foi possível liberar a mesa." });
      return json(200, { released, assigned: false, emailNotConfigured: true });
    }

    const { data, error } = await admin.rpc("release_table_and_offer_waitlist", {
      _restaurant_id: restaurantId,
      _table_id: tableId,
      _timeout_minutes: 5,
    });
    if (error) {
      console.error("Table release allocation failed.", error.message);
      return json(500, { error: "Não foi possível liberar a mesa e atualizar a fila." });
    }

    const reservation = Array.isArray(data) ? data[0] : null;
    if (!reservation) return json(200, { released: true, assigned: false });

    try {
      await sendWaitlistEmail({
        to: reservation.customer_email,
        customerName: reservation.customer_name,
        restaurantName: reservation.restaurant_name,
        tableName: reservation.table_name,
        partySize: reservation.party_size,
        expiresAt: reservation.expires_at,
        confirmationToken: reservation.confirmation_token,
        idempotencyKey: `waitlist-confirm-${reservation.entry_id}-${reservation.expires_at}`,
      });
    } catch (emailError) {
      console.error("Confirmation email could not be delivered.", emailError);
      return json(502, { released: true, assigned: true, error: "A reserva temporária foi criada, mas o e-mail não foi enviado. Ela será liberada automaticamente ao expirar." });
    }

    return json(200, { released: true, assigned: true, expiresAt: reservation.expires_at });
  } catch (error) {
    console.error("Table release request failed.", error);
    return json(400, { error: "Não foi possível processar a liberação da mesa." });
  }
});
