import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { parseMpesaEnvironment } from "./environment.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface STKPushRequest {
  phone: string;
  amount: number;
  orderId: string;
  orderNumber: string;
}

const SANDBOX_URL = "https://sandbox.safaricom.co.ke";
const PRODUCTION_URL = "https://api.safaricom.co.ke";

async function getAccessToken(baseUrl: string): Promise<string> {
  const consumerKey = Deno.env.get("MPESA_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("MPESA_CONSUMER_SECRET");
  
  if (!consumerKey || !consumerSecret) {
    console.error("Missing M-Pesa credentials");
    throw new Error("M-Pesa credentials not configured. Please contact admin.");
  }

  const auth = btoa(`${consumerKey}:${consumerSecret}`);
  const response = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: `Basic ${auth}`,
      },
    });

  const responseText = await response.text();
  if (!response.ok) {
    let providerMessage = responseText;
    try {
      const body = JSON.parse(responseText);
      providerMessage = body.error_description || body.errorMessage || body.error || responseText;
    } catch {
      // Preserve the exact provider response when it is not JSON.
    }
    console.error("Safaricom OAuth rejected the payment request", { status: response.status });
    throw new Error(providerMessage);
  }

  try {
    const data = JSON.parse(responseText);
    return data.access_token;
  } catch {
    throw new Error(`Invalid Safaricom authentication response: ${responseText}`);
  }
}

function formatPhoneNumber(phone: string): string {
  // Remove any spaces, dashes or plus signs
  let cleaned = phone.replace(/[\s\-+]/g, "");
  
  // If starts with 0, replace with 254
  if (cleaned.startsWith("0")) {
    cleaned = "254" + cleaned.substring(1);
  }
  
  // If doesn't start with 254, add it
  if (!cleaned.startsWith("254")) {
    cleaned = "254" + cleaned;
  }
  
  return cleaned;
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    let parsedBody: STKPushRequest;
    try {
      parsedBody = await req.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON in request body" }, 400);
    }
    
    const { phone, amount, orderId, orderNumber } = parsedBody;
    
    if (typeof phone !== "string" || !phone.trim() || typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0 || typeof orderId !== "string" || !orderId.trim()) {
      return jsonResponse({ error: "A valid phone, positive amount, and orderId are required." }, 400);
    }

    let environment: "sandbox" | "production";
    try {
      environment = parseMpesaEnvironment(Deno.env.get("MPESA_ENV"));
    } catch (error) {
      console.error("Invalid M-Pesa environment configuration");
      return jsonResponse({ error: error.message }, 500);
    }
    const isSandbox = environment === "sandbox";
    const baseUrl = isSandbox ? SANDBOX_URL : PRODUCTION_URL;

    // Validate phone number format
    const formattedPhone = formatPhoneNumber(phone);
    if (!/^254[17]\d{8}$/.test(formattedPhone)) {
      return jsonResponse({ error: "Invalid phone number format. Please use format: 07XXXXXXXX" }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: "Payment service is not configured." }, 500);
    }
    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, order_number, total_amount, payment_status")
      .eq("id", orderId)
      .maybeSingle();
    if (orderError || !order) {
      console.error("Unable to verify M-Pesa order", orderError?.message);
      return jsonResponse({ error: "The order could not be verified. Please refresh and try again." }, 404);
    }
    const orderStatus = String(order.payment_status || "").toLowerCase();
    if (["paid", "deposit_paid"].includes(orderStatus)) {
      return jsonResponse({ error: "This order has already been paid." }, 409);
    }
    const expectedAmount = Math.ceil(Number(order.total_amount) * (orderStatus === "deposit_required" ? 0.7 : 1));
    if (Math.ceil(amount) !== expectedAmount) {
      return jsonResponse({ error: "The payment amount does not match the verified order total." }, 400);
    }
    const { data: payment, error: paymentInsertError } = await supabase.from("mpesa_payments").insert({
      order_id: orderId,
      transaction_code: `pending-${crypto.randomUUID()}`,
      phone_number: formattedPhone,
      amount,
      status: "pending",
      result_desc: "STK Push requested; awaiting Safaricom response.",
    }).select("id").single();
    if (paymentInsertError || !payment) {
      console.error("Unable to record M-Pesa payment attempt", paymentInsertError?.message);
      return jsonResponse({ error: "Could not record the payment attempt. Please try again." }, 500);
    }

    let providerRequestStarted = false;
    try {
    const accessToken = await getAccessToken(baseUrl);
    const timestamp = new Date().toISOString().replace(/[-:T.Z]/g, "").substring(0, 14);
    
    // For sandbox testing, use test shortcode
    // For production, use actual Till Number from secrets
    const shortCode = isSandbox ? "174379" : Deno.env.get("MPESA_SHORTCODE");
    const passkey = Deno.env.get("MPESA_PASSKEY");
    
    if (!passkey || !shortCode) {
      const reason = "M-Pesa passkey or shortcode is not configured for the selected environment.";
      await supabase.from("mpesa_payments").update({ status: "failed", result_desc: reason }).eq("id", payment.id);
      return jsonResponse({ error: reason }, 500);
    }
    
    const password = btoa(`${shortCode}${passkey}${timestamp}`);

    // Get the callback URL
    const callbackUrl = `${supabaseUrl}/functions/v1/mpesa-callback`;
    
    // Transaction type depends on mode
    // Sandbox: CustomerPayBillOnline (for test shortcode)
    // Production: CustomerBuyGoodsOnline (for Till number)
    const transactionType = isSandbox ? "CustomerPayBillOnline" : "CustomerBuyGoodsOnline";
    
    const stkPushPayload = {
      BusinessShortCode: shortCode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: transactionType,
      Amount: Math.ceil(amount),
      PartyA: formattedPhone,
      PartyB: shortCode,
      PhoneNumber: formattedPhone,
      CallBackURL: callbackUrl,
      AccountReference: order.order_number || orderNumber || orderId.substring(0, 12),
      TransactionDesc: `BLAZENTRA order ${order.order_number || orderNumber || orderId}`,
    };

    providerRequestStarted = true;
    const stkResponse = await fetch(
      `${baseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(stkPushPayload),
        signal: AbortSignal.timeout(20000),
      }
    );

    const stkResultText = await stkResponse.text();
    let stkResult;
    try {
      stkResult = JSON.parse(stkResultText);
    } catch {
      const reason = `Safaricom returned a non-JSON response (${stkResponse.status}): ${stkResultText}`;
      await supabase.from("mpesa_payments").update({ status: "failed", result_code: String(stkResponse.status), result_desc: reason }).eq("id", payment.id);
      return jsonResponse({ success: false, error: reason }, 502);
    }

    if (stkResponse.ok && stkResult.ResponseCode === "0") {
      const { error: updateError } = await supabase.from("mpesa_payments").update({
        transaction_code: stkResult.CheckoutRequestID,
        merchant_request_id: stkResult.MerchantRequestID,
        checkout_request_id: stkResult.CheckoutRequestID,
        result_code: stkResult.ResponseCode,
        result_desc: stkResult.ResponseDescription || "STK Push accepted by Safaricom.",
        raw_response: stkResult,
      }).eq("id", payment.id);
      if (updateError) {
        console.error("Safaricom accepted STK Push but recording request identifiers failed", updateError.message);
        return jsonResponse({ success: false, error: "Safaricom accepted the request but its status could not be saved. Contact support before retrying." }, 500);
      }

      return jsonResponse({
          success: true,
          message: "An STK Push has been sent to your phone. Please enter your M-Pesa PIN to complete the transaction.",
          checkoutRequestId: stkResult.CheckoutRequestID,
          merchantRequestId: stkResult.MerchantRequestID,
        }, 200);
    } else {
      const errorMessage = stkResult.errorMessage || stkResult.ResponseDescription || stkResult.error_description || stkResult.error || stkResult.errorCode || JSON.stringify(stkResult) || "STK Push failed without a Safaricom description.";
      const errorCode = stkResult.errorCode || stkResult.ResponseCode || stkResult.code || null;
      console.error("Safaricom rejected STK Push", { orderId, status: stkResponse.status, errorCode, errorMessage });
      await supabase.from("mpesa_payments").update({ status: "failed", result_code: errorCode ? String(errorCode) : String(stkResponse.status), result_desc: errorMessage, raw_response: stkResult }).eq("id", payment.id);
      return jsonResponse({
          success: false,
          error: errorMessage,
          errorCode,
          details: stkResult,
        }, 400);
    }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      const uncertain = providerRequestStarted && ((error instanceof DOMException && error.name === "TimeoutError") || error instanceof TypeError);
      const exactReason = uncertain ? "Safaricom request timed out before confirmation; the STK status is uncertain. Check payment status before retrying." : reason;
      console.error("M-Pesa payment initiation error", { orderId, providerRequestStarted, reason: exactReason });
      await supabase.from("mpesa_payments").update({ status: uncertain ? "pending" : "failed", result_desc: exactReason, raw_response: { stage: providerRequestStarted ? "stk-push" : "oauth-or-configuration", error: reason } }).eq("id", payment.id);
      return jsonResponse({ success: false, error: exactReason, status: uncertain ? "pending" : "failed" }, uncertain ? 504 : 502);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal payment service error";
    console.error("M-Pesa request validation error", message);
    return jsonResponse({ error: message }, 500);
  }
});