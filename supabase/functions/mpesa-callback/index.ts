import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Log all incoming requests for debugging
console.log("M-Pesa callback function initialized");

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log("M-Pesa Callback received:", JSON.stringify(body, null, 2));

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const stkCallback = body.Body?.stkCallback;
    
    if (!stkCallback) {
      console.error("Invalid callback format");
      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const checkoutRequestId = stkCallback.CheckoutRequestID;
    const resultCode = stkCallback.ResultCode;
    const resultDesc = stkCallback.ResultDesc;

    console.log("Processing callback for:", checkoutRequestId);
    console.log("Result code:", resultCode);
    console.log("Result desc:", resultDesc);

    // Find the payment record
    const { data: payment, error: findError } = await supabase
      .from("mpesa_payments")
      .select("*, orders(*)")
      .eq("checkout_request_id", checkoutRequestId)
      .maybeSingle();

    if (findError || !payment) {
      console.error("Payment not found:", findError);
      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (resultCode === 0) {
      // Payment successful
      const callbackMetadata = stkCallback.CallbackMetadata?.Item || [];
      let mpesaReceiptNumber = "";
      let transactionDate = "";
      let phoneNumber = "";
      let amount = 0;

      for (const item of callbackMetadata) {
        switch (item.Name) {
          case "MpesaReceiptNumber":
            mpesaReceiptNumber = item.Value;
            break;
          case "TransactionDate":
            transactionDate = item.Value?.toString();
            break;
          case "PhoneNumber":
            phoneNumber = item.Value?.toString();
            break;
          case "Amount":
            amount = item.Value;
            break;
        }
      }

      console.log("Payment successful:", { mpesaReceiptNumber, amount, phoneNumber });

      // Update payment record
      await supabase
        .from("mpesa_payments")
        .update({
          status: "completed",
          transaction_code: mpesaReceiptNumber,
          result_code: resultCode.toString(),
          result_desc: resultDesc,
        })
        .eq("id", payment.id);

      // Update order payment status
      await supabase
        .from("orders")
        .update({
          payment_status: "paid",
          mpesa_transaction_code: mpesaReceiptNumber,
        })
        .eq("id", payment.order_id);

      console.log("Payment and order updated successfully");
    } else {
      // Payment failed
      console.log("Payment failed:", resultDesc);

      await supabase
        .from("mpesa_payments")
        .update({
          status: "failed",
          result_code: resultCode.toString(),
          result_desc: resultDesc,
        })
        .eq("id", payment.id);

      await supabase
        .from("orders")
        .update({
          payment_status: "failed",
        })
        .eq("id", payment.order_id);
    }

    return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in mpesa-callback:", error);
    return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});