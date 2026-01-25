-- Fix the "Users can become first admin of new restaurant" policy correctly
-- The issue is we need to reference the NEW row's restaurant_id, not use an alias

DROP POLICY IF EXISTS "Users can become first admin of new restaurant" ON public.restaurant_users;

-- Use a function to avoid the self-reference issue
CREATE OR REPLACE FUNCTION public.can_become_first_admin(_restaurant_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.restaurant_users
    WHERE restaurant_id = _restaurant_id
  )
$$;

-- Now create a cleaner policy
CREATE POLICY "Users can become first admin of new restaurant"
ON public.restaurant_users
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid() 
  AND role = 'admin'
  AND public.can_become_first_admin(restaurant_id)
);