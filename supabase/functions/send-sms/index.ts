import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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

    if (!to || !message) {
      return new Response(
        JSON.stringify({ error: "Missing 'to' or 'message' field" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const apiKey = Deno.env.get("AFRICASTALKING_API_KEY");
    const username = Deno.env.get("AFRICASTALKING_USERNAME");

    if (!apiKey || !username) {
      console.error("Missing Africa's Talking credentials - AFRICASTALKING_API_KEY or AFRICASTALKING_USERNAME not set");
      return new Response(
        JSON.stringify({ 
          error: "SMS service not configured", 
          details: "Missing AFRICASTALKING_API_KEY or AFRICASTALKING_USERNAME secrets" 
        }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const formattedPhone = formatPhoneNumber(to);
    console.log(`Sending SMS to ${formattedPhone}: ${message.substring(0, 50)}...`);
    console.log(`Using username: ${username}, API Key set: ${!!apiKey}`);

    // Africa's Talking API endpoint
    const apiUrl = username === 'sandbox' 
      ? 'https://api.sandbox.africastalking.com/version1/messaging'
      : 'https://api.africastalking.com/version1/messaging';

    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('to', formattedPhone);
    formData.append('message', message);
    // Only include 'from' for production (sender ID must be registered)
    if (username !== 'sandbox') {
      formData.append('from', 'BLAZENTRA');
    }

    console.log(`Making request to: ${apiUrl}`);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'apiKey': apiKey,
      },
      body: formData.toString(),
    });

    // Get response as text first to handle both JSON and text responses
    const responseText = await response.text();
    console.log(`Africa's Talking raw response (${response.status}):`, responseText);

    // Try to parse as JSON
    let result;
    try {
      result = JSON.parse(responseText);
    } catch {
      // If not JSON, return the text error
      console.error("Africa's Talking returned non-JSON response:", responseText);
      return new Response(
        JSON.stringify({ 
          error: "SMS API error", 
          details: responseText,
          hint: "Check if AFRICASTALKING_API_KEY and AFRICASTALKING_USERNAME are correct. For sandbox testing, username should be 'sandbox'."
        }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Check for success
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
        JSON.stringify({ 
          error: "Failed to send SMS", 
          details: result,
          recipient: result.SMSMessageData?.Recipients?.[0] 
        }),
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
