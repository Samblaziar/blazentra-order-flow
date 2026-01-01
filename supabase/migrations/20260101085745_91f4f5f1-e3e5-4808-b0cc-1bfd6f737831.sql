-- Make order_number column have a default value so it's not required on insert
-- The trigger will override this with the actual generated value
ALTER TABLE public.orders ALTER COLUMN order_number SET DEFAULT '';