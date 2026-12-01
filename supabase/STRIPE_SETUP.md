# Configurar pagos recurrentes de Mood-sic con Stripe

## Qué está preparado
- `stripe-checkout`: crea una sesión Checkout con suscripción mensual.
- `stripe-portal`: abre el portal de Stripe para administrar/cancelar.
- `stripe-webhook`: verifica la firma de Stripe y sincroniza el estado de la suscripción.
- La tabla `public.subscriptions` sólo permite al usuario leer su propia suscripción; sólo el webhook escribe los estados.
- Los precios se configuran en Stripe y sus Price IDs se guardan como secretos de Supabase.

## 1. Crear los precios en Stripe (modo de prueba primero)
En Stripe Dashboard crea dos productos:
- Mood-sic Premium: precio recurrente de MXN $79, intervalo mensual.
- Mood-sic Familiar: precio recurrente de MXN $129, intervalo mensual.

Copia el identificador de precio de cada uno (`price_...`). No uses Product IDs (`prod_...`).

## 2. Ejecutar SQL en Supabase
Abre SQL Editor en el proyecto y ejecuta el contenido de:
`supabase/migrations/20261130000100_create_subscriptions.sql`

## 3. Desplegar Edge Functions
Desde la raíz del repositorio:
```powershell
npx supabase login
npx supabase link --project-ref vpwphglotzvrkynmdhjy
npx supabase functions deploy stripe-checkout
npx supabase functions deploy stripe-portal
npx supabase functions deploy stripe-webhook
```

## 4. Guardar secretos en Supabase
En Supabase Dashboard > Edge Functions > Secrets agrega:
- `STRIPE_SECRET_KEY`: clave secreta de Stripe (`sk_test_...` al probar).
- `STRIPE_WEBHOOK_SECRET`: secreto del endpoint webhook (`whsec_...`).
- `STRIPE_PRICE_PREMIUM`: Price ID mensual de Premium.
- `STRIPE_PRICE_FAMILY`: Price ID mensual de Familiar.
- `MOOD_SIC_APP_URL`: URL HTTPS pública donde está alojada Mood-sic (sin ruta final).

No guardes estas claves en GitHub, JavaScript, Android ni Windows.

## 5. Crear el webhook en Stripe
En Stripe Dashboard > Developers > Webhooks, crea un endpoint:
`https://vpwphglotzvrkynmdhjy.supabase.co/functions/v1/stripe-webhook`

Selecciona estos eventos:
- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

Copia el Signing secret (`whsec_...`) a `STRIPE_WEBHOOK_SECRET` en Supabase.

## 6. Activar el portal de clientes
En Stripe Dashboard > Billing > Customer portal, configura el portal y habilita al menos ver facturas y cancelar suscripciones. Si quieres permitir cambios de plan desde el portal, configura también esa opción y los productos/precios correspondientes.

## 7. Prueba
Mantén Stripe en modo de prueba y usa tarjetas de prueba oficiales de Stripe. No cambies a claves live ni actives cobros reales hasta comprobar checkout, webhook, activación, renovación, cancelación y reintento de pago.

## Límites actuales
- Familiar guarda el límite de 6 miembros como dato de plan; la invitación y administración real de seis cuentas aún requiere desarrollo adicional.
- La activación depende del webhook confirmado por Stripe. No marques un plan como pagado desde el navegador.
- Esta integración técnica no concede derechos para distribuir música; las licencias musicales siguen siendo necesarias.
