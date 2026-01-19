-- Fix vendor registration - allow anyone to insert their own vendor record
CREATE POLICY "Anyone can register as vendor" 
ON public.vendors 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Fix user_roles - allow authenticated users to insert their own role during signup
CREATE POLICY "Users can insert their own role during signup" 
ON public.user_roles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Fix profiles visibility for admins
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users and admins can view profiles" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role));