-- Improve the restaurants INSERT policy to only allow users without a restaurant to create one
-- This prevents abuse while still allowing new users to create their restaurant

DROP POLICY IF EXISTS "Authenticated users can create restaurants" ON public.restaurants;

-- Create a function to check if user already has a restaurant
CREATE OR REPLACE FUNCTION public.user_has_no_restaurant()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.restaurant_users
    WHERE user_id = auth.uid()
  )
$$;

-- Create a more restrictive policy
CREATE POLICY "Users without restaurant can create one"
ON public.restaurants
FOR INSERT
TO authenticated
WITH CHECK (public.user_has_no_restaurant());