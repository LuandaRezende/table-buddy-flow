-- Drop the existing policy that might be causing issues
DROP POLICY IF EXISTS "Users can create restaurants during signup" ON public.restaurants;

-- Create a new policy that allows authenticated users to insert restaurants
CREATE POLICY "Authenticated users can create restaurants"
ON public.restaurants
FOR INSERT
TO authenticated
WITH CHECK (true);