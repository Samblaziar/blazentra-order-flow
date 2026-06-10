CREATE TABLE public.wallet_deposits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  merchant_reference TEXT NOT NULL UNIQUE,
  order_tracking_id TEXT UNIQUE,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'KES',
  status TEXT NOT NULL DEFAULT 'PENDING',
  provider TEXT NOT NULL DEFAULT 'pesapal',
  payment_method TEXT,
  confirmation_code TEXT,
  raw_response JSONB,
  ipn_id TEXT,
  redirect_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.wallet_deposits TO authenticated;
GRANT ALL ON public.wallet_deposits TO service_role;

ALTER TABLE public.wallet_deposits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own deposits" ON public.wallet_deposits
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Service role full access" ON public.wallet_deposits
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE INDEX wallet_deposits_user_idx ON public.wallet_deposits(user_id, created_at DESC);
CREATE INDEX wallet_deposits_status_idx ON public.wallet_deposits(status);

CREATE TRIGGER update_wallet_deposits_updated_at
  BEFORE UPDATE ON public.wallet_deposits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();