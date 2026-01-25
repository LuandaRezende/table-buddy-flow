-- Fix the "Users can become first admin of new restaurant" policy
-- The original had a bug: ru.restaurant_id = ru.restaurant_id (always true)
-- It should check if the NEW restaurant_id has no existing users

DROP POLICY IF EXISTS "Users can become first admin of new restaurant" ON public.restaurant_users;

CREATE POLICY "Users can become first admin of new restaurant"
ON public.restaurant_users
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid() 
  AND role = 'admin'
  AND NOT EXISTS (
    SELECT 1 FROM public.restaurant_users ru 
    WHERE ru.restaurant_id = restaurant_users.restaurant_id
  )
);

-- Also ensure the restaurants INSERT policy works correctly for authenticated users
DROP POLICY IF EXISTS "Authenticated users can create restaurants" ON public.restaurants;

CREATE POLICY "Authenticated users can create restaurants"
ON public.restaurants
FOR INSERT
TO authenticated
WITH CHECK (true);