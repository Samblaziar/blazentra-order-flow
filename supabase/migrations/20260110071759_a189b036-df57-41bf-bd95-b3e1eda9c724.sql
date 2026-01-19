-- Auto-archive delivered orders trigger
CREATE OR REPLACE FUNCTION public.auto_archive_delivered_orders()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    IF NEW.status = 'delivered' AND (OLD.status IS DISTINCT FROM 'delivered') THEN
        NEW.is_archived := true;
        NEW.archived_at := now();
    END IF;
    RETURN NEW;
END;
$function$;

-- Create trigger for auto-archiving
DROP TRIGGER IF EXISTS trigger_auto_archive_delivered_orders ON public.orders;
CREATE TRIGGER trigger_auto_archive_delivered_orders
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.auto_archive_delivered_orders();

-- Payment distribution table
CREATE TABLE public.payment_distributions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    mpesa_transaction_code TEXT,
    total_amount NUMERIC NOT NULL,
    vendor_amount NUMERIC NOT NULL DEFAULT 0,
    rider_amount NUMERIC NOT NULL DEFAULT 0,
    platform_amount NUMERIC NOT NULL DEFAULT 0,
    vendor_id UUID REFERENCES public.vendors(id),
    rider_id UUID REFERENCES public.vendors(id),
    vendor_paid BOOLEAN DEFAULT false,
    rider_paid BOOLEAN DEFAULT false,
    vendor_paid_at TIMESTAMPTZ,
    rider_paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on payment_distributions
ALTER TABLE public.payment_distributions ENABLE ROW LEVEL SECURITY;

-- Admin can view all distributions
CREATE POLICY "Admins can view all distributions"
ON public.payment_distributions FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admin can manage distributions
CREATE POLICY "Admins can manage distributions"
ON public.payment_distributions FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Vendors can see their own distributions
CREATE POLICY "Vendors see own distributions"
ON public.payment_distributions FOR SELECT
TO authenticated
USING (vendor_id IN (SELECT id FROM public.vendors WHERE user_id = auth.uid()));

-- Riders can see their own distributions
CREATE POLICY "Riders see own distributions"
ON public.payment_distributions FOR SELECT
TO authenticated
USING (rider_id IN (SELECT id FROM public.vendors WHERE user_id = auth.uid()));

-- Add trigger for updated_at
CREATE TRIGGER update_payment_distributions_updated_at
BEFORE UPDATE ON public.payment_distributions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Ensure vendor_products can be viewed publicly
DROP POLICY IF EXISTS "Public can view available products" ON public.vendor_products;
CREATE POLICY "Public can view available products"
ON public.vendor_products FOR SELECT
USING (true);