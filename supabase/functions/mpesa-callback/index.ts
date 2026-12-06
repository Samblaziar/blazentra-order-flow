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

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const stkCallback = body?.Body?.stkCallback;
    
    if (!stkCallback) {
      console.error("Safaricom callback rejected: missing Body.stkCallback");
      return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const checkoutRequestId = stkCallback.CheckoutRequestID;
    const resultCode = stkCallback.ResultCode;
    const resultDesc = typeof stkCallback.ResultDesc === "string" ? stkCallback.ResultDesc : JSON.stringify(stkCallback);

    if (typeof checkoutRequestId !== "string" || !checkoutRequestId || typeof resultCode !== "number") {
      console.error("Safaricom callback rejected: missing checkout request ID or numeric result code");
      return new Response(JSON.stringify({ ResultCode: 1, ResultDesc: "Invalid callback payload" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.log("Processing callback for:", checkoutRequestId);
    console.log("Safaricom callback received", { checkoutRequestId, resultCode, resultDesc });

    // Find the payment record with order details
    const { data: payment, error: findError } = await supabase
      .from("mpesa_payments")
      .select("*, orders(id, order_number, phone, customer_name, total_amount)")
      .eq("checkout_request_id", checkoutRequestId)
      .maybeSingle();

    if (findError || !payment) {
      console.error("Safaricom callback has no matching payment", { checkoutRequestId, lookupError: findError?.message });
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

      console.log("Safaricom confirmed payment", { checkoutRequestId, amount, receiptPresent: Boolean(mpesaReceiptNumber) });

      // Update payment record
      const { error: updatePaymentError } = await supabase
        .from("mpesa_payments")
        .update({
          status: "completed",
          transaction_code: mpesaReceiptNumber,
          result_code: resultCode.toString(),
          result_desc: resultDesc,
          raw_response: body,
        })
        .eq("id", payment.id);

      if (updatePaymentError) {
        console.error("Error updating payment:", updatePaymentError);
      }

      // Update order payment status
      const { error: updateOrderError } = await supabase
        .from("orders")
        .update({
          payment_status: "paid",
          mpesa_transaction_code: mpesaReceiptNumber,
        })
        .eq("id", payment.order_id);

      if (updateOrderError) {
        console.error("Error updating order:", updateOrderError);
      }

      console.log("Payment and order statuses updated", { checkoutRequestId });

      // Send SMS confirmation to customer
      try {
        const order = payment.orders;
        if (order && order.phone) {
          const smsMessage = `BLAZENTRA Payment Confirmed! Ksh ${amount} received for order ${order.order_number}. Receipt: ${mpesaReceiptNumber}. Thank you for shopping with us!`;
          
          const smsResponse = await fetch(
            `${Deno.env.get("SUPABASE_URL")}/functions/v1/send-sms`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
              },
              body: JSON.stringify({
                to: order.phone,
                message: smsMessage,
                orderId: payment.order_id,
                type: "payment_confirmed",
              }),
            }
          );
          
          const smsResult = await smsResponse.json();
          console.log("Payment confirmation SMS sent:", smsResult);
        }
      } catch (smsError) {
        console.error("Failed to send payment confirmation SMS:", smsError);
        // Don't fail the callback if SMS fails
      }
    } else {
      // Payment failed
      console.warn("Safaricom payment failed", { checkoutRequestId, resultCode, resultDesc });

      await supabase
        .from("mpesa_payments")
        .update({
          status: "failed",
          result_code: resultCode.toString(),
          result_desc: resultDesc,
          raw_response: body,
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
  } catch (error) {
    console.error("Safaricom callback processing error", error instanceof Error ? error.message : String(error));
    return new Response(JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});