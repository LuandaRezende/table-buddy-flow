import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return jsonResponse(405, { error: "Método não permitido." });

  try {
    const { email, password, restaurantName, adminCode } = await request.json();
    const expectedCode = Deno.env.get("SIGNUP_ADMIN_CODE");
    if (!expectedCode) {
      console.error("SIGNUP_ADMIN_CODE is not configured.");
      return jsonResponse(503, { error: "Cadastro indisponível no momento." });
    }
    if (typeof adminCode !== "string" || adminCode !== expectedCode) {
      return jsonResponse(403, { error: "Código administrativo incorreto." });
    }

    const strongPassword = typeof password === "string" && password.length >= 12 &&
      /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);
    if (!strongPassword) {
      return jsonResponse(400, { error: "A senha deve ter 12 ou mais caracteres, com letras maiúsculas e minúsculas, número e símbolo." });
    }

    const trimmedName = typeof restaurantName === "string" ? restaurantName.trim() : "";
    if (!trimmedName || trimmedName.length > 100 || typeof email !== "string") {
      return jsonResponse(400, { error: "Informe um nome de restaurante e um e-mail válidos." });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Supabase service environment is not configured.");
      return jsonResponse(503, { error: "Cadastro indisponível no momento." });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email: email.trim(),
      password,
      email_confirm: true,
    });
    if (authError || !authData.user) {
      return jsonResponse(400, { error: authError?.message ?? "Não foi possível criar a conta." });
    }

    const slugBase = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "restaurante";
    const { data: restaurant, error: restaurantError } = await admin
      .from("restaurants")
      .insert({ name: trimmedName, slug: `${slugBase}-${crypto.randomUUID()}` })
      .select("id")
      .single();

    if (restaurantError || !restaurant) {
      await admin.auth.admin.deleteUser(authData.user.id);
      return jsonResponse(400, { error: restaurantError?.message ?? "Não foi possível criar o restaurante." });
    }

    const { error: membershipError } = await admin.from("restaurant_users").insert({
      restaurant_id: restaurant.id,
      user_id: authData.user.id,
      role: "admin",
    });

    if (membershipError) {
      await admin.from("restaurants").delete().eq("id", restaurant.id);
      await admin.auth.admin.deleteUser(authData.user.id);
      return jsonResponse(400, { error: membershipError.message });
    }

    return jsonResponse(201, { restaurantId: restaurant.id });
  } catch (error) {
    console.error("Registration request failed.", error);
    return jsonResponse(400, { error: "Não foi possível processar o cadastro." });
  }
});
