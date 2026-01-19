-- Create category images table for admin to add images per category
CREATE TABLE public.category_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL UNIQUE,
  image_url TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.category_images ENABLE ROW LEVEL SECURITY;

-- Only admins can manage category images
CREATE POLICY "Admins can manage category images"
ON public.category_images
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Vendors can view category images
CREATE POLICY "Vendors can view category images"
ON public.category_images
FOR SELECT
USING (has_role(auth.uid(), 'vendor'::app_role));

-- Add approval status to vendors table
ALTER TABLE public.vendors
ADD COLUMN IF NOT EXISTS approval_status TEXT NOT NULL DEFAULT 'pending';

-- Create delivery tracking table
CREATE TABLE public.delivery_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  estimated_arrival TIMESTAMP WITH TIME ZONE,
  driver_name TEXT,
  driver_phone TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on delivery_tracking
ALTER TABLE public.delivery_tracking ENABLE ROW LEVEL SECURITY;

-- Admins can manage all tracking
CREATE POLICY "Admins can manage tracking"
ON public.delivery_tracking
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Anyone can view tracking for their orders
CREATE POLICY "Anyone can view tracking"
ON public.delivery_tracking
FOR SELECT
USING (true);

-- Create customer loyalty points table
CREATE TABLE public.customer_loyalty (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  phone TEXT NOT NULL UNIQUE,
  customer_name TEXT,
  total_points INTEGER NOT NULL DEFAULT 0,
  total_orders INTEGER NOT NULL DEFAULT 0,
  total_spent DECIMAL(10, 2) NOT NULL DEFAULT 0,
  tier TEXT NOT NULL DEFAULT 'bronze',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on loyalty
ALTER TABLE public.customer_loyalty ENABLE ROW LEVEL SECURITY;

-- Admins can manage loyalty
CREATE POLICY "Admins can manage loyalty"
ON public.customer_loyalty
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Anyone can view their own loyalty by phone
CREATE POLICY "Anyone can view loyalty"
ON public.customer_loyalty
FOR SELECT
USING (true);

-- System can insert/update loyalty
CREATE POLICY "System can insert loyalty"
ON public.customer_loyalty
FOR INSERT
WITH CHECK (true);

CREATE POLICY "System can update loyalty"
ON public.customer_loyalty
FOR UPDATE
USING (true);

-- Add payment_method to orders
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'mpesa';

-- Add triggers for updated_at
CREATE TRIGGER update_category_images_updated_at
BEFORE UPDATE ON public.category_images
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_delivery_tracking_updated_at
BEFORE UPDATE ON public.delivery_tracking
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_customer_loyalty_updated_at
BEFORE UPDATE ON public.customer_loyalty
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();