import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface SMSRequest {
  to: string;
  message: string;
  orderId?: string;
  type?: 'order_confirmation' | 'status_update' | 'payment_confirmed' | 'custom';
}

const formatPhoneNumber = (phone: string): string => {
  // Remove spaces and non-numeric characters except +
  let cleaned = phone.replace(/[^\d+]/g, '');
  
  // If starts with 0, replace with +254
  if (cleaned.startsWith('0')) {
    cleaned = '+254' + cleaned.slice(1);
  }
  
  // If starts with 254, add +
  if (cleaned.startsWith('254')) {
    cleaned = '+' + cleaned;
  }
  
  // If doesn't start with +, assume Kenya
  if (!cleaned.startsWith('+')) {
    cleaned = '+254' + cleaned;
  }
  
  return cleaned;
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { to, message, orderId, type }: SMSRequest = await req.json();

    const apiKey = Deno.env.get("AFRICASTALKING_API_KEY");
    const username = Deno.env.get("AFRICASTALKING_USERNAME");

    if (!apiKey || !username) {
      console.error("Missing Africa's Talking credentials");
      return new Response(
        JSON.stringify({ error: "SMS service not configured" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const formattedPhone = formatPhoneNumber(to);
    console.log(`Sending SMS to ${formattedPhone}: ${message.substring(0, 50)}...`);

    // Africa's Talking API endpoint
    const apiUrl = username === 'sandbox' 
      ? 'https://api.sandbox.africastalking.com/version1/messaging'
      : 'https://api.africastalking.com/version1/messaging';

    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('to', formattedPhone);
    formData.append('message', message);
    formData.append('from', 'BLAZENTRA'); // Sender ID

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'apiKey': apiKey,
      },
      body: formData.toString(),
    });

    const rawBody = await response.text();
    let result: any = null;
    try {
      result = JSON.parse(rawBody);
    } catch (_) {
      // Africa's Talking returned non-JSON (usually an auth/error message)
      console.error("Africa's Talking non-JSON response:", response.status, rawBody);
      return new Response(
        JSON.stringify({
          error: "SMS provider error",
          status: response.status,
          details: rawBody,
        }),
        { status: 502, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("Africa's Talking response:", JSON.stringify(result));

    if (result.SMSMessageData?.Recipients?.[0]?.status === 'Success' ||
        result.SMSMessageData?.Recipients?.[0]?.statusCode === 101) {
      console.log("SMS sent successfully");
      return new Response(
        JSON.stringify({
          success: true,
          messageId: result.SMSMessageData?.Recipients?.[0]?.messageId,
          cost: result.SMSMessageData?.Recipients?.[0]?.cost,
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    } else {
      console.error("SMS sending failed:", result);
      return new Response(
        JSON.stringify({ error: "Failed to send SMS", details: result }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

  } catch (error: any) {
    console.error("Error in send-sms function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
