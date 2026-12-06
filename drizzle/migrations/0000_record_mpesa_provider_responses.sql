ALTER TABLE public.mpesa_payments
  ADD COLUMN IF NOT EXISTS raw_response jsonb;

CREATE INDEX IF NOT EXISTS idx_mpesa_payments_checkout_request
  ON public.mpesa_payments(checkout_request_id);

CREATE INDEX IF NOT EXISTS idx_mpesa_payments_order_created
  ON public.mpesa_payments(order_id, created_at DESC);

GRANT SELECT ON public.mpesa_payments TO anon, authenticated;
GRANT ALL ON public.mpesa_payments TO service_role;