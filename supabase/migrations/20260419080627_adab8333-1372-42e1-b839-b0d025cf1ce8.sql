-- Add new role
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'home_worker';

-- ============ HOME WORKERS ============
CREATE TABLE public.home_workers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  location TEXT NOT NULL,
  bio TEXT,
  skills TEXT[] NOT NULL DEFAULT '{}',
  availability TEXT NOT NULL DEFAULT 'available',
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  approval_status TEXT NOT NULL DEFAULT 'pending',
  avatar_url TEXT,
  id_number TEXT,
  total_jobs INTEGER NOT NULL DEFAULT 0,
  average_rating NUMERIC(3,2) NOT NULL DEFAULT 0,
  total_earnings NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.home_workers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active workers"
ON public.home_workers FOR SELECT
USING (is_active = true OR has_role(auth.uid(), 'admin'::app_role) OR auth.uid() = user_id);

CREATE POLICY "Anyone can register as home worker"
ON public.home_workers FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Workers manage own profile"
ON public.home_workers FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Admins manage all workers"
ON public.home_workers FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_home_workers_updated_at
BEFORE UPDATE ON public.home_workers
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ HOME SERVICE REQUESTS ============
CREATE TABLE public.home_service_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_number TEXT NOT NULL DEFAULT '',
  client_name TEXT NOT NULL,
  client_phone TEXT NOT NULL,
  client_user_id UUID,
  service_type TEXT NOT NULL,
  location TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TEXT,
  description TEXT,
  budget NUMERIC,
  final_amount NUMERIC,
  status TEXT NOT NULL DEFAULT 'pending',
  worker_id UUID REFERENCES public.home_workers(id) ON DELETE SET NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  payment_method TEXT NOT NULL DEFAULT 'mpesa',
  mpesa_transaction_code TEXT,
  notes TEXT,
  accepted_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_hsr_status ON public.home_service_requests(status);
CREATE INDEX idx_hsr_worker ON public.home_service_requests(worker_id);

CREATE SEQUENCE IF NOT EXISTS home_service_request_seq START 1;

CREATE OR REPLACE FUNCTION public.generate_hsr_number()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.request_number := 'HS-' || LPAD(nextval('home_service_request_seq')::TEXT, 5, '0');
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_hsr_number
BEFORE INSERT ON public.home_service_requests
FOR EACH ROW
WHEN (NEW.request_number = '' OR NEW.request_number IS NULL)
EXECUTE FUNCTION public.generate_hsr_number();

CREATE TRIGGER update_hsr_updated_at
BEFORE UPDATE ON public.home_service_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.home_service_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create requests"
ON public.home_service_requests FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can view requests"
ON public.home_service_requests FOR SELECT
USING (true);

CREATE POLICY "Workers can update assigned requests"
ON public.home_service_requests FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.home_workers w
  WHERE w.id = home_service_requests.worker_id AND w.user_id = auth.uid()
) OR EXISTS (
  SELECT 1 FROM public.home_workers w
  WHERE w.user_id = auth.uid() AND home_service_requests.worker_id IS NULL
));

CREATE POLICY "Admins manage all requests"
ON public.home_service_requests FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- ============ HOME SERVICE REVIEWS ============
CREATE TABLE public.home_service_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID REFERENCES public.home_service_requests(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.home_workers(id) ON DELETE CASCADE,
  client_name TEXT,
  client_phone TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT,
  is_approved BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_hsrv_worker ON public.home_service_reviews(worker_id);

ALTER TABLE public.home_service_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved worker reviews"
ON public.home_service_reviews FOR SELECT
USING (is_approved = true);

CREATE POLICY "Anyone can submit reviews"
ON public.home_service_reviews FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins manage worker reviews"
ON public.home_service_reviews FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger to update worker rating after review
CREATE OR REPLACE FUNCTION public.update_worker_rating()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.home_workers
  SET average_rating = COALESCE((
    SELECT ROUND(AVG(rating)::numeric, 2)
    FROM public.home_service_reviews
    WHERE worker_id = NEW.worker_id AND is_approved = true
  ), 0)
  WHERE id = NEW.worker_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_update_worker_rating
AFTER INSERT OR UPDATE ON public.home_service_reviews
FOR EACH ROW EXECUTE FUNCTION public.update_worker_rating();

-- ============ HOME SERVICE PAYMENTS ============
CREATE TABLE public.home_service_payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES public.home_service_requests(id) ON DELETE CASCADE,
  worker_id UUID REFERENCES public.home_workers(id) ON DELETE SET NULL,
  amount NUMERIC NOT NULL,
  platform_commission NUMERIC NOT NULL DEFAULT 0,
  worker_payout NUMERIC NOT NULL DEFAULT 0,
  phone_number TEXT NOT NULL,
  transaction_code TEXT,
  checkout_request_id TEXT,
  merchant_request_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  result_code TEXT,
  result_desc TEXT,
  worker_paid BOOLEAN DEFAULT false,
  worker_paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER update_hsp_updated_at
BEFORE UPDATE ON public.home_service_payments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.home_service_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view payments"
ON public.home_service_payments FOR SELECT
USING (true);

CREATE POLICY "System can insert payments"
ON public.home_service_payments FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins manage payments"
ON public.home_service_payments FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));