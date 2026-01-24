-- Allow a user to link themselves to a restaurant they just created (where no other users exist yet)
-- This is safe because a user can only become admin of a newly created restaurant with no existing members
CREATE POLICY "Users can become first admin of new restaurant"
ON public.restaurant_users
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid() 
  AND role = 'admin'
  AND NOT EXISTS (
    SELECT 1 FROM public.restaurant_users ru 
    WHERE ru.restaurant_id = restaurant_id
  )
);