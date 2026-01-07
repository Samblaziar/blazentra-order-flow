import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface STKPushRequest {
  phone: string;
  amount: number;
  orderId: string;
  orderNumber: string;
}

async function getAccessToken(): Promise<string> {
  const consumerKey = Deno.env.get("MPESA_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("MPESA_CONSUMER_SECRET");
  
  if (!consumerKey || !consumerSecret) {
    throw new Error("M-Pesa credentials not configured");
  }

  const auth = btoa(`${consumerKey}:${consumerSecret}`);
  
  // Using production URL for live transactions
  const response = await fetch(
    "https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    console.error("Failed to get access token:", error);
    throw new Error("Failed to authenticate with M-Pesa");
  }

  const data = await response.json();
  console.log("Access token obtained successfully");
  return data.access_token;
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

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phone, amount, orderId, orderNumber }: STKPushRequest = await req.json();
    
    console.log("STK Push request received:", { phone, amount, orderId, orderNumber });

    if (!phone || !amount || !orderId) {
      console.error("Missing required fields:", { phone, amount, orderId });
      return new Response(
        JSON.stringify({ error: "Missing required fields: phone, amount, orderId" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const accessToken = await getAccessToken();
    const timestamp = new Date().toISOString().replace(/[-:T.Z]/g, "").substring(0, 14);
    
    // BLAZENTRA Till Number (Lipa Na M-Pesa Buy Goods)
    const tillNumber = "4532950";
    const passkey = Deno.env.get("MPESA_PASSKEY");
    
    if (!passkey) {
      throw new Error("M-Pesa passkey not configured");
    }
    
    const password = btoa(`${tillNumber}${passkey}${timestamp}`);
    
    const formattedPhone = formatPhoneNumber(phone);
    console.log("Formatted phone:", formattedPhone);

    // Get the callback URL
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const callbackUrl = `${supabaseUrl}/functions/v1/mpesa-callback`;
    console.log("Callback URL:", callbackUrl);
    
    // Using CustomerBuyGoodsOnline for Till Number
    const stkPushPayload = {
      BusinessShortCode: tillNumber,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerBuyGoodsOnline",
      Amount: Math.ceil(amount),
      PartyA: formattedPhone,
      PartyB: tillNumber,
      PhoneNumber: formattedPhone,
      CallBackURL: callbackUrl,
      AccountReference: orderNumber || orderId.substring(0, 12),
      TransactionDesc: `BLAZENTRA order ${orderNumber}`,
    };

    console.log("STK Push payload:", JSON.stringify(stkPushPayload, null, 2));

    // Using production URL
    const stkResponse = await fetch(
      "https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(stkPushPayload),
      }
    );

    const stkResult = await stkResponse.json();
    console.log("STK Push response:", JSON.stringify(stkResult, null, 2));

    if (stkResult.ResponseCode === "0") {
      // Store the pending payment in the database
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );

      const { error: insertError } = await supabase.from("mpesa_payments").insert({
        order_id: orderId,
        transaction_code: stkResult.CheckoutRequestID,
        phone_number: formattedPhone,
        amount: amount,
        status: "pending",
        merchant_request_id: stkResult.MerchantRequestID,
        checkout_request_id: stkResult.CheckoutRequestID,
      });

      if (insertError) {
        console.error("Error inserting payment record:", insertError);
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: "STK Push sent. Check your phone to complete payment.",
          checkoutRequestId: stkResult.CheckoutRequestID,
          merchantRequestId: stkResult.MerchantRequestID,
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    } else {
      console.error("STK Push failed:", stkResult);
      return new Response(
        JSON.stringify({
          success: false,
          error: stkResult.errorMessage || stkResult.ResponseDescription || "STK Push failed",
          details: stkResult,
        }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }
  } catch (error: any) {
    console.error("Error in mpesa-stk-push:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});