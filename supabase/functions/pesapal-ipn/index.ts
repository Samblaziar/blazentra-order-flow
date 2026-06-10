// Pesapal v3 — IPN handler (public, no JWT) + status check
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

const ENV = (Deno.env.get('PESAPAL_ENV') || 'sandbox').toLowerCase();
const BASE = ENV === 'live'
  ? 'https://pay.pesapal.com/v3'
  : 'https://cybqa.pesapal.com/pesapalv3';

async function getToken() {
  const res = await fetch(`${BASE}/api/Auth/RequestToken`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      consumer_key: Deno.env.get('PESAPAL_CONSUMER_KEY'),
      consumer_secret: Deno.env.get('PESAPAL_CONSUMER_SECRET'),
    }),
  });
  const j = await res.json();
  if (!j.token) throw new Error(`Auth failed`);
  return j.token as string;
}

async function fetchStatus(orderTrackingId: string) {
  const token = await getToken();
  const r = await fetch(
    `${BASE}/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`,
    { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } },
  );
  return await r.json();
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const url = new URL(req.url);
  const orderTrackingId =
    url.searchParams.get('OrderTrackingId') ||
    url.searchParams.get('orderTrackingId') ||
    url.searchParams.get('order_tracking_id');
  const merchantRef =
    url.searchParams.get('OrderMerchantReference') ||
    url.searchParams.get('merchant_reference');

  if (!orderTrackingId) {
    return new Response(JSON.stringify({ error: 'Missing OrderTrackingId' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const status = await fetchStatus(orderTrackingId);
    // status.payment_status_description: "Completed" | "Failed" | "Reversed" | "Invalid" | "Pending"
    const desc = (status.payment_status_description || 'PENDING').toUpperCase();

    const { data: row } = await admin
      .from('wallet_deposits')
      .select('id, status, amount')
      .eq('order_tracking_id', orderTrackingId)
      .maybeSingle();

    if (row) {
      await admin.from('wallet_deposits').update({
        status: desc,
        payment_method: status.payment_method,
        confirmation_code: status.confirmation_code,
        raw_response: status,
      }).eq('id', row.id);
    }

    return new Response(JSON.stringify({
      status: desc,
      merchant_reference: merchantRef,
      order_tracking_id: orderTrackingId,
      details: status,
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e?.message || e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
