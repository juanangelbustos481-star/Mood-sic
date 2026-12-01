import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "npm:stripe@18.5.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) return reply({ error: "Inicia sesión para continuar." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ||
      JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}").default;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ||
      JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default;
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const appUrl = Deno.env.get("MOOD_SIC_APP_URL");
    if (!anonKey || !serviceKey || !stripeKey || !appUrl) {
      console.error("Faltan secretos de Stripe/Supabase o MOOD_SIC_APP_URL");
      return reply({ error: "El sistema de pagos aún no está configurado en el servidor." }, 503);
    }

    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return reply({ error: "Tu sesión no es válida. Vuelve a iniciar sesión." }, 401);

    const { plan } = await req.json();
    const priceEnv = plan === "premium" ? "STRIPE_PRICE_PREMIUM" : plan === "family" ? "STRIPE_PRICE_FAMILY" : "";
    if (!priceEnv) return reply({ error: "Plan no válido." }, 400);
    const priceId = Deno.env.get(priceEnv);
    if (!priceId) return reply({ error: "Falta configurar el precio recurrente de este plan en Stripe." }, 503);

    const admin = createClient(supabaseUrl, serviceKey);
    const { data: existing } = await admin.from("subscriptions").select("status")
      .eq("user_id", user.id).maybeSingle();
    if (existing && ["active", "trialing", "past_due", "unpaid"].includes(existing.status)) {
      return reply({ error: "Ya tienes una suscripción registrada. Usa «Administrar suscripción» para cambiarla o cancelarla." }, 409);
    }

    const stripe = new Stripe(stripeKey);
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: appUrl.replace(/\/$/, "") + "/?payment=success&session_id={CHECKOUT_SESSION_ID}",
      cancel_url: appUrl.replace(/\/$/, "") + "/?payment=cancelled",
      client_reference_id: user.id,
      customer_email: user.email,
      metadata: { user_id: user.id, plan_id: plan },
      subscription_data: { metadata: { user_id: user.id, plan_id: plan } },
      allow_promotion_codes: true,
    });
    return reply({ url: session.url });
  } catch (error) {
    console.error("stripe-checkout:", error);
    return reply({ error: "No se pudo iniciar el pago. Inténtalo de nuevo." }, 500);
  }
});
