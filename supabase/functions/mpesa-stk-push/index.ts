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
  accountReference?: string;
  transactionDesc?: string;
}

// Log initialization
console.log("M-Pesa STK Push function initialized");

async function getAccessToken(baseUrl: string): Promise<string> {
  const consumerKey = Deno.env.get("MPESA_CONSUMER_KEY");
  const consumerSecret = Deno.env.get("MPESA_CONSUMER_SECRET");
  
  if (!consumerKey || !consumerSecret) {
    console.error("Missing M-Pesa credentials - check secrets configuration");
    throw new Error("M-Pesa credentials not configured. Please contact admin to set MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET.");
  }

  // Log key length for debugging (not the actual key)
  console.log(`Consumer key length: ${consumerKey.length}, Secret length: ${consumerSecret.length}`);
  
  const auth = btoa(`${consumerKey}:${consumerSecret}`);
  
  console.log(`Attempting to get access token from ${baseUrl}/oauth/v1/generate...`);
  
  try {
    const response = await fetch(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        method: "GET",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
      }
    );

    const responseText = await response.text();
    console.log("Auth response status:", response.status);
    console.log("Auth response body:", responseText.substring(0, 200));
    
    if (!response.ok) {
      // Parse error for better feedback
      let errorDetails = responseText;
      try {
        const errorJson = JSON.parse(responseText);
        errorDetails = errorJson.errorMessage || errorJson.error_description || responseText;
      } catch {}
      
      console.error("Failed to get access token:", errorDetails);
      throw new Error(`M-Pesa authentication failed (${response.status}): ${errorDetails}. Please verify your Consumer Key and Consumer Secret in Safaricom Developer Portal.`);
    }

    const data = JSON.parse(responseText);
    if (!data.access_token) {
      throw new Error("No access token in response");
    }
    
    console.log("Access token obtained successfully, expires in:", data.expires_in);
    return data.access_token;
  } catch (fetchError: any) {
    console.error("Network error getting access token:", fetchError.message);
    throw new Error(`Failed to connect to M-Pesa API: ${fetchError.message}`);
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
    
    const { 
      phone, 
      amount, 
      orderId, 
      orderNumber,
      accountReference = "BLAZENTRA",
      transactionDesc = "Payment"
    } = parsedBody;
    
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

    // Get environment configuration from secrets
    const env = Deno.env.get("MPESA_ENV") || "sandbox";
    const shortCode = Deno.env.get("MPESA_SHORTCODE")!;
    const passkey = Deno.env.get("MPESA_PASSKEY")!;
    const customCallbackUrl = Deno.env.get("MPESA_CALLBACK_URL");
    
    if (!shortCode) {
      console.error("M-Pesa shortcode not configured");
      return new Response(
        JSON.stringify({ error: "M-Pesa shortcode not configured. Please contact admin." }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }
    
    if (!passkey) {
      console.error("M-Pesa passkey not configured");
      return new Response(
        JSON.stringify({ error: "M-Pesa passkey not configured. Please contact admin." }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Determine base URL based on environment
    const baseUrl = env === "production"
      ? "https://api.safaricom.co.ke"
      : "https://sandbox.safaricom.co.ke";
    
    console.log(`Using ${env} environment with base URL: ${baseUrl}`);

    const accessToken = await getAccessToken(baseUrl);
    
    // Generate timestamp and password
    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, "")
      .slice(0, 14);
    const password = btoa(`${shortCode}${passkey}${timestamp}`);

    // Use custom callback URL if provided, otherwise use Supabase function URL
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const callbackUrl = customCallbackUrl || `${supabaseUrl}/functions/v1/mpesa-callback`;
    console.log("Callback URL:", callbackUrl);
    
    // Transaction type: CustomerBuyGoodsOnline for Till numbers
    const transactionType = "CustomerBuyGoodsOnline";
    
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
      AccountReference: accountReference,
      TransactionDesc: transactionDesc,
    };

    console.log("STK Push payload:", JSON.stringify(stkPushPayload, null, 2));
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