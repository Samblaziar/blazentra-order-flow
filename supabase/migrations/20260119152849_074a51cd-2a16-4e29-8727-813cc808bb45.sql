-- Create trusted customers table for waiving 70% deposit requirement
CREATE TABLE IF NOT EXISTS public.trusted_customers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  phone VARCHAR(20) NOT NULL UNIQUE,
  customer_name TEXT,
  is_trusted BOOLEAN DEFAULT TRUE,
  waive_deposit BOOLEAN DEFAULT TRUE,
  deposit_percentage INTEGER DEFAULT 0,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.trusted_customers ENABLE ROW LEVEL SECURITY;

-- Admins can do everything
CREATE POLICY "Admins can manage trusted customers"
ON public.trusted_customers
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Anyone can read (to check if customer is trusted during order)
CREATE POLICY "Anyone can read trusted customers"
ON public.trusted_customers
FOR SELECT
TO authenticated
USING (true);

-- Create trigger for updated_at
CREATE TRIGGER update_trusted_customers_updated_at
BEFORE UPDATE ON public.trusted_customers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();