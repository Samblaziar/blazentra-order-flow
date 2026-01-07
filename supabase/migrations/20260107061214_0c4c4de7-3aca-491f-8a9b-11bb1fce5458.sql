-- Add peak_adjustment and zone_rate to pricing_rules
ALTER TABLE public.pricing_rules 
ADD COLUMN IF NOT EXISTS peak_rate_multiplier numeric NOT NULL DEFAULT 1.0,
ADD COLUMN IF NOT EXISTS peak_hours_start integer DEFAULT 11,
ADD COLUMN IF NOT EXISTS peak_hours_end integer DEFAULT 14,
ADD COLUMN IF NOT EXISTS evening_peak_start integer DEFAULT 18,
ADD COLUMN IF NOT EXISTS evening_peak_end integer DEFAULT 21;

-- Add promo_codes table
CREATE TABLE public.promo_codes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE,
    description text,
    discount_type text NOT NULL DEFAULT 'percentage', -- 'percentage' or 'fixed'
    discount_value numeric NOT NULL DEFAULT 0,
    min_order_value numeric DEFAULT 0,
    max_uses integer,
    current_uses integer DEFAULT 0,
    valid_from timestamp with time zone DEFAULT now(),
    valid_until timestamp with time zone,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage promo codes"
ON public.promo_codes FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can view active promo codes"
ON public.promo_codes FOR SELECT
USING (is_active = true AND (valid_until IS NULL OR valid_until > now()));

-- Add customer reviews table
CREATE TABLE public.customer_reviews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
    vendor_id uuid REFERENCES public.vendors(id) ON DELETE CASCADE,
    product_id uuid REFERENCES public.vendor_products(id) ON DELETE SET NULL,
    customer_phone text NOT NULL,
    customer_name text,
    rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text text,
    is_verified boolean DEFAULT false,
    is_approved boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved reviews"
ON public.customer_reviews FOR SELECT
USING (is_approved = true);

CREATE POLICY "Admins can manage reviews"
ON public.customer_reviews FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "System can insert reviews"
ON public.customer_reviews FOR INSERT
WITH CHECK (true);

-- Add birthday to customer_loyalty
ALTER TABLE public.customer_loyalty
ADD COLUMN IF NOT EXISTS birthday date,
ADD COLUMN IF NOT EXISTS birthday_reward_sent_year integer;

-- Add archived status and rider assignment to delivery_tracking
ALTER TABLE public.delivery_tracking
ADD COLUMN IF NOT EXISTS is_archived boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS archived_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS pickup_location text,
ADD COLUMN IF NOT EXISTS delivery_location text;

-- Add discount fields to orders
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS promo_code text,
ADD COLUMN IF NOT EXISTS discount_amount numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS original_amount numeric,
ADD COLUMN IF NOT EXISTS delivery_fee numeric DEFAULT 0;

-- Add rider role to app_role enum if not exists (we'll handle roles separately)
-- Riders are vendors with a special flag
ALTER TABLE public.vendors
ADD COLUMN IF NOT EXISTS is_rider boolean DEFAULT false;

-- Create delivery assignments table for riders
CREATE TABLE public.delivery_assignments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    rider_id uuid REFERENCES public.vendors(id) ON DELETE SET NULL,
    status text DEFAULT 'assigned',
    assigned_at timestamp with time zone DEFAULT now(),
    picked_up_at timestamp with time zone,
    delivered_at timestamp with time zone,
    customer_phone text,
    delivery_location text,
    pickup_location text,
    notes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.delivery_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage assignments"
ON public.delivery_assignments FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Riders can view their assignments"
ON public.delivery_assignments FOR SELECT
USING (EXISTS (
    SELECT 1 FROM vendors 
    WHERE vendors.id = delivery_assignments.rider_id 
    AND vendors.user_id = auth.uid()
));

CREATE POLICY "Riders can update their assignments"
ON public.delivery_assignments FOR UPDATE
USING (EXISTS (
    SELECT 1 FROM vendors 
    WHERE vendors.id = delivery_assignments.rider_id 
    AND vendors.user_id = auth.uid()
));

-- Add triggers for updated_at
CREATE TRIGGER update_promo_codes_updated_at
BEFORE UPDATE ON public.promo_codes
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_customer_reviews_updated_at
BEFORE UPDATE ON public.customer_reviews
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_delivery_assignments_updated_at
BEFORE UPDATE ON public.delivery_assignments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();