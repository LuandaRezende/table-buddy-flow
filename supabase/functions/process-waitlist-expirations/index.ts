import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendWaitlistEmail } from "../_shared/waitlistEmail.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-waitlist-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});
const pause = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function sendWithRetries(details: Parameters<typeof sendWaitlistEmail>[0]) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await sendWaitlistEmail(details);
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 2) await pause(500 * (attempt + 1));
    }
  }
  throw lastError;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json(405, { error: "Método não permitido." });
  if (!Deno.env.get("WAITLIST_CRON_SECRET") || request.headers.get("x-waitlist-cron-secret") !== Deno.env.get("WAITLIST_CRON_SECRET")) {
    return json(401, { error: "Não autorizado." });
  }

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return json(503, { error: "Serviço indisponível." });
    const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: pending, error: fetchError } = await admin.from("waitlist")
      .select("id")
      .eq("status", "confirmation_pending")
      .lte("confirmation_expires_at", new Date().toISOString())
      .limit(100);
    if (fetchError) throw fetchError;

    let expired = 0;
    let emailFailures = 0;
    for (const item of pending ?? []) {
      const { data: expiryRows, error: expiryError } = await admin.rpc("expire_waitlist_confirmation", { _entry_id: item.id });
      if (expiryError) throw expiryError;
      const expiry = Array.isArray(expiryRows) ? expiryRows[0] : null;
      if (!expiry) continue;
      expired++;

      if (expiry.customer_email) {
        try {
          await sendWithRetries({
            to: expiry.customer_email,
            customerName: expiry.customer_name,
            restaurantName: expiry.restaurant_name ?? "o restaurante",
            tableName: expiry.table_name ?? "",
            partySize: 0,
            cancelled: true,
            idempotencyKey: `waitlist-cancel-${item.id}`,
          });
        } catch (error) {
          emailFailures++;
          console.error("Cancellation email failed after retries.", error);
        }
      }

      if (expiry.table_id) {
        const { data: nextRows, error: reserveError } = await admin.rpc("reserve_next_waitlist_entry", {
          _restaurant_id: expiry.restaurant_id,
          _table_id: expiry.table_id,
          _timeout_minutes: 5,
        });
        if (reserveError) throw reserveError;
        const next = Array.isArray(nextRows) ? nextRows[0] : null;
        if (next) {
          try {
            await sendWithRetries({
              to: next.customer_email,
              customerName: next.customer_name,
              restaurantName: next.restaurant_name,
              tableName: next.table_name,
              partySize: next.party_size,
              expiresAt: next.expires_at,
              confirmationToken: next.confirmation_token,
              idempotencyKey: `waitlist-confirm-${next.entry_id}-${next.expires_at}`,
            });
          } catch (error) {
            emailFailures++;
            console.error("Confirmation email failed after retries.", error);
          }
        }
      }
    }

    return json(200, { expired, emailFailures });
  } catch (error) {
    console.error("Waitlist expiration job failed.", error);
    return json(500, { error: "Não foi possível processar as confirmações expiradas." });
  }
});
