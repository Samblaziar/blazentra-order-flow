// Cron: process due reminders -> create new notifications, then trigger dispatch
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const now = new Date().toISOString();
    const { data: due } = await supabase
      .from("notification_reminders")
      .select("*")
      .eq("status", "pending")
      .lte("scheduled_for", now)
      .limit(100);

    let fired = 0;
    for (const r of due || []) {
      // Build notification
      let title = "Reminder";
      let body = "Action required";
      let category = "order";
      let deep = "/";
      let orderNum: string | null = null;

      if (r.related_order_id) {
        const { data: o } = await supabase.from("orders")
          .select("order_number,status,customer_name").eq("id", r.related_order_id).maybeSingle();
        orderNum = o?.order_number || null;
        if (r.reminder_type === "vendor_accept") {
          // Stop if no longer pending
          if (o && o.status !== "pending") {
            await supabase.from("notification_reminders")
              .update({ status: "cancelled", updated_at: now }).eq("id", r.id);
            continue;
          }
          title = "⏰ Order Awaiting Acceptance";
          body = `Order ${orderNum} still needs your acceptance. Please respond.`;
          deep = "/vendor-dashboard";
        }
      } else if (r.related_request_id) {
        category = "home_service";
        const { data: hs } = await supabase.from("home_service_requests")
          .select("request_number,status").eq("id", r.related_request_id).maybeSingle();
        if (hs && hs.status === "completed") {
          await supabase.from("notification_reminders")
            .update({ status: "completed", updated_at: now }).eq("id", r.id);
          continue;
        }
        title = "⏰ Job Status Check";
        body = `Please update status on request ${hs?.request_number || ""}.`;
        deep = "/home-worker/dashboard";
      }

      // Lookup phone for fallback
      let phone: string | null = null;
      if (r.recipient_role === "vendor" && r.recipient_user_id) {
        const { data: v } = await supabase.from("vendors")
          .select("phone").eq("user_id", r.recipient_user_id).maybeSingle();
        phone = v?.phone || null;
      } else if (r.recipient_role === "worker" && r.recipient_user_id) {
        const { data: w } = await supabase.from("home_workers")
          .select("phone").eq("user_id", r.recipient_user_id).maybeSingle();
        phone = w?.phone || null;
      }

      const { data: notifId } = await supabase.rpc("enqueue_notification", {
        _recipient_user_id: r.recipient_user_id,
        _recipient_role: r.recipient_role,
        _recipient_phone: phone,
        _title: title,
        _body: body,
        _category: category,
        _event_type: "reminder",
        _priority: "high",
        _related_order_id: r.related_order_id,
        _related_request_id: r.related_request_id,
        _deep_link: deep,
      });

      const attempts = (r.attempts_made || 0) + 1;
      const isLast = attempts >= r.max_attempts;
      await supabase.from("notification_reminders").update({
        attempts_made: attempts,
        status: isLast ? "completed" : "pending",
        scheduled_for: isLast ? r.scheduled_for :
          new Date(Date.now() + r.interval_minutes * 60_000).toISOString(),
        updated_at: now,
      }).eq("id", r.id);

      fired++;
    }

    // Trigger dispatch
    if (fired > 0) {
      await supabase.functions.invoke("notifications-dispatch", { body: {} });
    }

    return new Response(JSON.stringify({ fired }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
