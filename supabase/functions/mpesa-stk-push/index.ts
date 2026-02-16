import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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

function getBaseUrl(): string {
  const mpesaEnv = Deno.env.get("MPESA_ENV") || "production";
  const isSandbox = mpesaEnv.toLowerCase() === "sandbox";
  console.log(`M-Pesa Environment: ${mpesaEnv}, Using ${isSandbox ? 'sandbox' : 'production'} API`);
  return isSandbox ? SANDBOX_URL : PRODUCTION_URL;
}

function isSandboxMode(): boolean {
  const mpesaEnv = Deno.env.get("MPESA_ENV") || "production";
  return mpesaEnv.toLowerCase() === "sandbox";
}

async function getAccessToken(): Promise<string> {
  const consumerKey = Deno.env.get("MPESA_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("MPESA_CONSUMER_SECRET");
  
  if (!consumerKey || !consumerSecret) {
    console.error("Missing M-Pesa credentials");
    throw new Error("M-Pesa credentials not configured. Please contact admin.");
  }

  const auth = btoa(`${consumerKey}:${consumerSecret}`);
  const baseUrl = getBaseUrl();
  
  console.log(`Attempting to get access token from ${baseUrl}...`);
  
  const response = await fetch(
    `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    }
  );

  const responseText = await response.text();
  console.log("Auth response status:", response.status);
  
  if (!response.ok) {
    console.error("Failed to get access token:", responseText);
    throw new Error(`M-Pesa authentication failed: ${response.status}`);
  }

  try {
    const data = JSON.parse(responseText);
    console.log("Access token obtained successfully");
    return data.access_token;
  } catch (e) {
    console.error("Failed to parse auth response:", responseText);
    throw new Error("Invalid response from M-Pesa");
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
  
  console.log(`Formatted phone: ${phone} -> ${cleaned}`);
  return cleaned;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const requestBody = await req.text();
    console.log("Raw request body:", requestBody);
    
    let parsedBody: STKPushRequest;
    try {
      parsedBody = JSON.parse(requestBody);
    } catch (e) {
      console.error("Failed to parse request body:", e);
      return new Response(
        JSON.stringify({ error: "Invalid JSON in request body" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }
    
    const { phone, amount, orderId, orderNumber } = parsedBody;
    
    console.log("STK Push request received:", { phone, amount, orderId, orderNumber });

    if (!phone || !amount || !orderId) {
      console.error("Missing required fields:", { phone, amount, orderId });
      return new Response(
        JSON.stringify({ error: "Missing required fields: phone, amount, orderId" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate phone number format
    const formattedPhone = formatPhoneNumber(phone);
    if (formattedPhone.length !== 12) {
      console.error("Invalid phone number length:", formattedPhone);
      return new Response(
        JSON.stringify({ error: "Invalid phone number format. Please use format: 07XXXXXXXX" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const accessToken = await getAccessToken();
    const timestamp = new Date().toISOString().replace(/[-:T.Z]/g, "").substring(0, 14);
    
    // For sandbox testing, use test shortcode
    // For production, use actual Till Number from secrets
    const shortCode = isSandboxMode() ? "174379" : (Deno.env.get("MPESA_SHORTCODE") || "4532950");
    const passkey = Deno.env.get("MPESA_PASSKEY");
    
    if (!passkey) {
      console.error("M-Pesa passkey not configured");
      return new Response(
        JSON.stringify({ error: "M-Pesa passkey not configured. Please contact admin." }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }
    
    const password = btoa(`${shortCode}${passkey}${timestamp}`);

    // Get the callback URL
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const callbackUrl = `${supabaseUrl}/functions/v1/mpesa-callback`;
    console.log("Callback URL:", callbackUrl);
    
    // Transaction type depends on mode
    // Sandbox: CustomerPayBillOnline (for test shortcode)
    // Production: CustomerBuyGoodsOnline (for Till number)
    const transactionType = isSandboxMode() ? "CustomerPayBillOnline" : "CustomerBuyGoodsOnline";
    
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
      AccountReference: orderNumber || orderId.substring(0, 12),
      TransactionDesc: `BLAZENTRA order ${orderNumber}`,
    };

    console.log("STK Push payload:", JSON.stringify(stkPushPayload, null, 2));
    const baseUrl = getBaseUrl();
    console.log(`Sending STK push to ${baseUrl}/mpesa/stkpush/v1/processrequest`);

    const stkResponse = await fetch(
      `${baseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(stkPushPayload),
      }
    );

    const stkResultText = await stkResponse.text();
    console.log("STK Push raw response:", stkResultText);
    
    let stkResult;
    try {
      stkResult = JSON.parse(stkResultText);
    } catch (e) {
      console.error("Failed to parse STK response:", stkResultText);
      return new Response(
        JSON.stringify({ error: "Invalid response from M-Pesa API" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }
    
    console.log("STK Push parsed response:", JSON.stringify(stkResult, null, 2));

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
      } else {
        console.log("Payment record inserted successfully");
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
      // Handle specific error codes
      let errorMessage = stkResult.errorMessage || stkResult.ResponseDescription || "STK Push failed";
      
      // Common error codes
      if (stkResult.errorCode === "400.002.02") {
        errorMessage = "Invalid phone number format";
      } else if (stkResult.errorCode === "500.001.1001") {
        errorMessage = "Unable to process request. Please try again.";
      } else if (stkResult.errorCode === "404.001.04") {
        errorMessage = "Phone number not registered for M-Pesa";
      }
      
      console.error("STK Push failed:", stkResult);
      return new Response(
        JSON.stringify({
          success: false,
          error: errorMessage,
          details: stkResult,
        }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }
  } catch (error: any) {
    console.error("Error in mpesa-stk-push:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message || "Internal server error",
        hint: "Check that M-Pesa credentials are correctly configured"
      }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});