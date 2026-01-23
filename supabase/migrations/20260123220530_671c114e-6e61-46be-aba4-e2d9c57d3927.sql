-- Drop the vulnerable policy that allows any user to join any restaurant
DROP POLICY IF EXISTS "Users can link themselves to restaurant" ON public.restaurant_users;