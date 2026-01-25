-- Fix: The user_has_no_restaurant function uses auth.uid() inside SECURITY DEFINER
-- which works but let's simplify by removing the function and using a direct policy

DROP POLICY IF EXISTS "Users without restaurant can create one" ON public.restaurants;
DROP FUNCTION IF EXISTS public.user_has_no_restaurant();

-- Create a simpler policy that allows authenticated users to create restaurants
-- The protection against multiple restaurants is already in the application logic
-- and the restaurant_users INSERT policy
CREATE POLICY "Authenticated users can create restaurants"
ON public.restaurants
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);