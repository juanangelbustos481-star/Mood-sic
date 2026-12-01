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
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ||
      JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}").default;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ||
      JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default;
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const appUrl = Deno.env.get("MOOD_SIC_APP_URL");
    if (!anon || !service || !stripeKey || !appUrl) return reply({ error: "El portal de pagos aún no está configurado." }, 503);

    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error } = await userClient.auth.getUser();
    if (error || !user) return reply({ error: "Tu sesión no es válida." }, 401);
    const admin = createClient(url, service);
    const { data: subscription } = await admin.from("subscriptions").select("stripe_customer_id")
      .eq("user_id", user.id).maybeSingle();
    if (!subscription?.stripe_customer_id) return reply({ error: "No encontramos una suscripción de Stripe para esta cuenta." }, 404);

    const stripe = new Stripe(stripeKey);
    const portal = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id,
      return_url: appUrl.replace(/\/$/, "") + "/",
    });
    return reply({ url: portal.url });
  } catch (error) {
    console.error("stripe-portal:", error);
    return reply({ error: "No se pudo abrir la administración de pagos." }, 500);
  }
});
