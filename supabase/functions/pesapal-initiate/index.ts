// Pesapal v3 — initiate a deposit payment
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
  if (!res.ok || !j.token) throw new Error(`Auth failed: ${JSON.stringify(j)}`);
  return j.token as string;
}

async function registerIPN(token: string, url: string, base: string) {
  const res = await fetch(`${base}/api/URLSetup/RegisterIPN`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ url, ipn_notification_type: 'GET' }),
  });
  const j = await res.json();
  if (!res.ok || !j.ipn_id) throw new Error(`IPN reg failed: ${JSON.stringify(j)}`);
  return j.ipn_id as string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const environment = parsePesapalEnvironment(Deno.env.get('PESAPAL_ENV'));
    const base = environment === 'live' ? 'https://pay.pesapal.com/v3' : 'https://cybqa.pesapal.com/pesapalv3';
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const sb = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: claims, error: authErr } = await sb.auth.getClaims(authHeader.replace('Bearer ', ''));
    if (authErr || !claims?.claims) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId = claims.claims.sub as string;
    const userEmail = claims.claims.email as string | undefined;

    const body = await req.json().catch(() => ({}));
    const amount = Number(body.amount);
    const phone = String(body.phone || '');
    const firstName = String(body.first_name || 'PayVora');
    const lastName = String(body.last_name || 'User');
    if (!amount || amount < 1) {
      return new Response(JSON.stringify({ error: 'Invalid amount' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const token = await getToken(base);

    // Register IPN against this function's IPN handler
    const projectRef = (Deno.env.get('SUPABASE_URL')!).split('//')[1].split('.')[0];
    const ipnUrl = `https://${projectRef}.functions.supabase.co/pesapal-ipn`;
    const ipnId = await registerIPN(token, ipnUrl, base);

    const merchantRef = `PV-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    const callbackUrl = String(body.callback_url || `${req.headers.get('origin') || ''}/trade/wallet`);

    const orderPayload = {
      id: merchantRef,
      currency: 'KES',
      amount,
      description: `PayVora wallet deposit ${merchantRef}`,
      callback_url: callbackUrl,
      notification_id: ipnId,
      billing_address: {
        email_address: userEmail || body.email || 'user@payvora.app',
        phone_number: phone,
        country_code: 'KE',
        first_name: firstName,
        last_name: lastName,
      },
    };

    const submitRes = await fetch(`${base}/api/Transactions/SubmitOrderRequest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(orderPayload),
    });
    const submit = await submitRes.json();
    if (!submitRes.ok || !submit.redirect_url) {
      return new Response(JSON.stringify({ error: 'Pesapal submit failed', details: submit }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: depositRow } = await admin.from('wallet_deposits').insert({
      user_id: userId,
      merchant_reference: merchantRef,
      order_tracking_id: submit.order_tracking_id,
      amount,
      currency: 'KES',
      status: 'PENDING',
      provider: 'pesapal',
      ipn_id: ipnId,
      redirect_url: submit.redirect_url,
      raw_response: submit,
      phone,
    }).select('id').single();

    await admin.from('wallet_deposit_logs').insert({
      deposit_id: depositRow?.id ?? null,
      order_tracking_id: submit.order_tracking_id,
      merchant_reference: merchantRef,
      event_type: 'INITIATED',
      source: 'pesapal-initiate',
      status: 'PENDING',
      signature_valid: true,
      raw_payload: { request: orderPayload, response: submit },
    });

    return new Response(JSON.stringify({
      redirect_url: submit.redirect_url,
      order_tracking_id: submit.order_tracking_id,
      merchant_reference: merchantRef,
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e?.message || e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
