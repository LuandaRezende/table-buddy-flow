-- Allow authenticated users to insert their own restaurant during signup
CREATE POLICY "Users can create restaurants during signup"
ON public.restaurants
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Also allow users to insert themselves into restaurant_users during signup
CREATE POLICY "Users can link themselves to restaurant"
ON public.restaurant_users
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());