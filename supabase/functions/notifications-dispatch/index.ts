// Dispatches pending notifications: Web Push -> SMS fallback
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import webpush from "https://esm.sh/web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const VAPID_PUBLIC = Deno.env.get("VAPID_PUBLIC_KEY")!;
const VAPID_PRIVATE = Deno.env.get("VAPID_PRIVATE_KEY")!;
const VAPID_SUBJECT = Deno.env.get("VAPID_SUBJECT") || "mailto:admin@blazentra.com";

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

async function sendSMS(phone: string, message: string) {
  try {
    const { error } = await supabase.functions.invoke("send-sms", {
      body: { to: phone, message: `BLAZENTRA: ${message}`, type: "notification" },
    });
    return !error;
  } catch (e) {
    console.error("SMS error", e);
    return false;
  }
}

async function processNotification(n: any) {
  const channels: string[] = ["in_app"];
  let pushStatus = "skipped";
  let smsStatus = "skipped";
  let smsFallback = false;
  let errorMsg: string | null = null;

  // Check user settings
  let settings: any = null;
  if (n.recipient_user_id) {
    const { data } = await supabase
      .from("notification_settings")
      .select("*")
      .eq("user_id", n.recipient_user_id)
      .maybeSingle();
    settings = data;
    if (settings?.muted_until && new Date(settings.muted_until) > new Date()) {
      await supabase.from("notifications").update({
        push_status: "muted", sms_status: "muted", channels_attempted: channels,
      }).eq("id", n.id);
      return;
    }
  }

  let pushDelivered = false;

  // Try Web Push for logged-in users
  if (n.recipient_user_id && (settings?.push_enabled !== false)) {
    const { data: subs } = await supabase
      .from("push_subscriptions")
      .select("*")
      .eq("user_id", n.recipient_user_id)
      .eq("is_active", true);

    if (subs && subs.length > 0) {
      channels.push("push");
      const payload = JSON.stringify({
        title: n.title,
        body: n.body,
        priority: n.priority,
        deep_link: n.deep_link,
        notification_id: n.id,
      });
      let anySuccess = false;
      for (const sub of subs) {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            payload,
            { TTL: 60 * 60 * 24, urgency: n.priority === "urgent" ? "high" : "normal" }
          );
          anySuccess = true;
          await supabase.from("push_subscriptions")
            .update({ last_used_at: new Date().toISOString() }).eq("id", sub.id);
        } catch (err: any) {
          console.error("Push failed", err?.statusCode, err?.body);
          if (err?.statusCode === 410 || err?.statusCode === 404) {
            await supabase.from("push_subscriptions")
              .update({ is_active: false }).eq("id", sub.id);
          }
          errorMsg = err?.body || err?.message;
        }
      }
      pushStatus = anySuccess ? "sent" : "failed";
      pushDelivered = anySuccess;
    }
  }

  // SMS: send if no push delivered AND we have a phone (high priority always; normal as fallback)
  const shouldSMS = n.recipient_phone &&
    (settings?.sms_enabled !== false) &&
    (!pushDelivered || n.priority === "urgent");

  if (shouldSMS) {
    channels.push("sms");
    smsFallback = !pushDelivered;
    const ok = await sendSMS(n.recipient_phone, `${n.title} - ${n.body}`);
    smsStatus = ok ? "sent" : "failed";
  }

  await supabase.from("notifications").update({
    push_status: pushStatus,
    sms_status: smsStatus,
    sms_fallback_used: smsFallback,
    channels_attempted: channels,
    error_message: errorMsg,
  }).eq("id", n.id);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    let query = supabase.from("notifications")
      .select("*")
      .eq("push_status", "pending")
      .order("created_at", { ascending: true })
      .limit(50);

    if (body.notification_id) {
      query = supabase.from("notifications").select("*").eq("id", body.notification_id);
    }

    const { data: pending, error } = await query;
    if (error) throw error;

    let processed = 0;
    for (const n of pending || []) {
      await processNotification(n);
      processed++;
    }

    return new Response(JSON.stringify({ processed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error(e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
