-- Registration is now handled by the register-restaurant Edge Function using
-- the service role after it validates the server-side signup code.
DROP POLICY IF EXISTS "Authenticated users can create restaurants" ON public.restaurants;
DROP POLICY IF EXISTS "Users can create restaurants during signup" ON public.restaurants;
DROP POLICY IF EXISTS "Users without restaurant can create one" ON public.restaurants;

-- Keep the policy that lets an existing restaurant admin manage staff, but
-- prevent a newly signed-up user from making themselves the first admin.
DROP POLICY IF EXISTS "Users can become first admin of new restaurant" ON public.restaurant_users;
DROP POLICY IF EXISTS "Users can link themselves to restaurant" ON public.restaurant_users;
