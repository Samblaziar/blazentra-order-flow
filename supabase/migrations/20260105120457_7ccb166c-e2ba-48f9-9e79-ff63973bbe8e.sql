-- Create storage bucket for product images
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to view product images
CREATE POLICY "Product images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

-- Allow vendors to upload product images
CREATE POLICY "Vendors can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-images' AND
  EXISTS (
    SELECT 1 FROM public.vendors
    WHERE vendors.user_id = auth.uid()
  )
);

-- Allow vendors to update their product images
CREATE POLICY "Vendors can update their product images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'product-images' AND
  EXISTS (
    SELECT 1 FROM public.vendors
    WHERE vendors.user_id = auth.uid()
  )
);

-- Allow vendors to delete their product images
CREATE POLICY "Vendors can delete their product images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-images' AND
  EXISTS (
    SELECT 1 FROM public.vendors
    WHERE vendors.user_id = auth.uid()
  )
);

-- Allow admins to manage all product images
CREATE POLICY "Admins can manage all product images"
ON storage.objects FOR ALL
USING (
  bucket_id = 'product-images' AND
  public.has_role(auth.uid(), 'admin')
);

-- Create pricing_rules table for dynamic pricing
CREATE TABLE IF NOT EXISTS public.pricing_rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  base_fee NUMERIC NOT NULL DEFAULT 50,
  per_km_rate NUMERIC NOT NULL DEFAULT 20,
  per_item_rate NUMERIC NOT NULL DEFAULT 10,
  min_order_value NUMERIC NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(category)
);

-- Enable RLS on pricing_rules
ALTER TABLE public.pricing_rules ENABLE ROW LEVEL SECURITY;

-- Anyone can view active pricing rules
CREATE POLICY "Anyone can view active pricing rules"
ON public.pricing_rules FOR SELECT
USING (is_active = true);

-- Admins can manage pricing rules
CREATE POLICY "Admins can manage pricing rules"
ON public.pricing_rules FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Insert default pricing rules for each category
INSERT INTO public.pricing_rules (category, base_fee, per_km_rate, per_item_rate, min_order_value) VALUES
('fast-food', 50, 15, 5, 100),
('groceries', 100, 20, 10, 200),
('clothes', 80, 25, 15, 150),
('laundry', 100, 30, 20, 200),
('delivery', 150, 25, 10, 100),
('events', 500, 50, 100, 1000),
('shopping', 200, 30, 15, 300)
ON CONFLICT (category) DO NOTHING;

-- Create trigger for updated_at
CREATE TRIGGER update_pricing_rules_updated_at
BEFORE UPDATE ON public.pricing_rules
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();