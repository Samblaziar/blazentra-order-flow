
-- Failure reason on wallet_deposits
ALTER TABLE public.wallet_deposits
  ADD COLUMN IF NOT EXISTS failure_reason text,
  ADD COLUMN IF NOT EXISTS phone text;

-- Admin view policy on wallet_deposits
DROP POLICY IF EXISTS "Admins can view all deposits" ON public.wallet_deposits;
CREATE POLICY "Admins can view all deposits"
ON public.wallet_deposits FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Payment event logs
CREATE TABLE IF NOT EXISTS public.wallet_deposit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deposit_id uuid REFERENCES public.wallet_deposits(id) ON DELETE CASCADE,
  order_tracking_id text,
  merchant_reference text,
  event_type text NOT NULL,
  source text,
  status text,
  raw_payload jsonb,
  signature_valid boolean,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.wallet_deposit_logs TO authenticated;
GRANT ALL ON public.wallet_deposit_logs TO service_role;

ALTER TABLE public.wallet_deposit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view all deposit logs"
ON public.wallet_deposit_logs FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users view own deposit logs"
ON public.wallet_deposit_logs FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.wallet_deposits d
    WHERE d.id = wallet_deposit_logs.deposit_id
      AND d.user_id = auth.uid()
  )
);

CREATE INDEX IF NOT EXISTS idx_wallet_deposit_logs_deposit ON public.wallet_deposit_logs(deposit_id);
CREATE INDEX IF NOT EXISTS idx_wallet_deposit_logs_tracking ON public.wallet_deposit_logs(order_tracking_id);
CREATE INDEX IF NOT EXISTS idx_wallet_deposits_status ON public.wallet_deposits(status);
