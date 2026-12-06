// Pesapal v3 — IPN handler (public, no JWT) + status check
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { parsePesapalEnvironment } from '../_shared/payment-env.ts';

async function getToken(base: string) {
  const res = await fetch(`${base}/api/Auth/RequestToken`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      consumer_key: Deno.env.get('PESAPAL_CONSUMER_KEY'),
      consumer_secret: Deno.env.get('PESAPAL_CONSUMER_SECRET'),
    }),
  });
  const j = await res.json();
  if (!j.token) throw new Error('Auth failed');
  return j.token as string;
}

async function fetchStatus(orderTrackingId: string, base: string) {
  const token = await getToken(base);
  const r = await fetch(
    `${base}/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`,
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
  const notificationType = url.searchParams.get('OrderNotificationType') || 'CHECK';
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('cf-connecting-ip') || null;

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // Always log the inbound event
  const logBase = {
    order_tracking_id: orderTrackingId,
    merchant_reference: merchantRef,
    event_type: notificationType,
    source: req.headers.get('user-agent')?.includes('Pesapal') ? 'pesapal-ipn' : 'client-poll',
    ip_address: ip,
    raw_payload: Object.fromEntries(url.searchParams.entries()) as Record<string, unknown>,
  };

  if (!orderTrackingId) {
    await admin.from('wallet_deposit_logs').insert({ ...logBase, status: 'INVALID', signature_valid: false });
    return new Response(JSON.stringify({ error: 'Missing OrderTrackingId' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const environment = parsePesapalEnvironment(Deno.env.get('PESAPAL_ENV'));
    const base = environment === 'live' ? 'https://pay.pesapal.com/v3' : 'https://cybqa.pesapal.com/pesapalv3';
    const status = await fetchStatus(orderTrackingId, base);
    const desc = (status.payment_status_description || 'PENDING').toUpperCase();
    // Pesapal returns status_code: 0=INVALID 1=COMPLETED 2=FAILED 3=REVERSED
    const signatureValid = status.status_code !== undefined && status.payment_account !== undefined;
    const failureReason = (desc === 'FAILED' || desc === 'INVALID' || desc === 'REVERSED')
      ? (status.description || status.message || `Payment ${desc.toLowerCase()}`)
      : null;

    const { data: row } = await admin
      .from('wallet_deposits')
      .select('id, status, amount, user_id')
      .eq('order_tracking_id', orderTrackingId)
      .maybeSingle();

    if (row) {
      await admin.from('wallet_deposits').update({
        status: desc,
        payment_method: status.payment_method,
        confirmation_code: status.confirmation_code,
        raw_response: status,
        failure_reason: failureReason,
      }).eq('id', row.id);
    }

    await admin.from('wallet_deposit_logs').insert({
      ...logBase,
      deposit_id: row?.id ?? null,
      status: desc,
      signature_valid: signatureValid,
      raw_payload: { params: logBase.raw_payload, pesapal: status },
    });

    return new Response(JSON.stringify({
      status: desc,
      merchant_reference: merchantRef,
      order_tracking_id: orderTrackingId,
      failure_reason: failureReason,
      details: status,
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    await admin.from('wallet_deposit_logs').insert({
      ...logBase, status: 'ERROR', signature_valid: false,
      raw_payload: { params: logBase.raw_payload, error: message },
    });
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
