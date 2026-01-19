-- Drop existing vendor select policy and create one that allows admins to see all vendors
DROP POLICY IF EXISTS "Anyone can view active vendors" ON public.vendors;

-- Admins can view ALL vendors (including pending/inactive)
CREATE POLICY "Anyone can view active vendors or admins see all"
ON public.vendors
FOR SELECT
USING (
  is_active = true 
  OR has_role(auth.uid(), 'admin'::app_role)
  OR auth.uid() = user_id
);

-- Allow vendors to view their own vendor record even if not approved
DROP POLICY IF EXISTS "Vendors can update their own info" ON public.vendors;

CREATE POLICY "Vendors can view and update their own info"
ON public.vendors
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);