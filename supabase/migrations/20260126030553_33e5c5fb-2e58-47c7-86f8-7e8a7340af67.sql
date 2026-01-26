-- Drop and recreate the insert policy with a cleaner expression
DROP POLICY IF EXISTS "Authenticated users can create restaurants" ON public.restaurants;

-- Use the simplest possible policy - just check true for authenticated role
CREATE POLICY "Authenticated users can create restaurants"
ON public.restaurants
FOR INSERT
TO authenticated
WITH CHECK (true);