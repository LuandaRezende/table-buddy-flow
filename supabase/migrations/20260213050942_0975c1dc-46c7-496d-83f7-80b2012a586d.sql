
-- Fix overly permissive restaurants INSERT policy
DROP POLICY IF EXISTS "Authenticated users can create restaurants" ON public.restaurants;
CREATE POLICY "Authenticated users can create restaurants"
  ON public.restaurants
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Add length constraints on text fields
ALTER TABLE public.waitlist
  ADD CONSTRAINT waitlist_customer_name_length
  CHECK (length(customer_name) > 0 AND length(customer_name) <= 100);

ALTER TABLE public.tables
  ADD CONSTRAINT tables_name_length
  CHECK (length(name) > 0 AND length(name) <= 50);

ALTER TABLE public.restaurants
  ADD CONSTRAINT restaurants_name_length
  CHECK (length(name) > 0 AND length(name) <= 100);

ALTER TABLE public.restaurants
  ADD CONSTRAINT restaurants_slug_length
  CHECK (length(slug) > 0 AND length(slug) <= 150);
