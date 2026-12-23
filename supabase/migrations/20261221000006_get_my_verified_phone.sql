CREATE OR REPLACE FUNCTION public.get_my_verified_waitlist_phone()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $$
  SELECT phone_e164
  FROM public.customer_phone_verifications
  WHERE user_id = auth.uid()
$$;

REVOKE ALL ON FUNCTION public.get_my_verified_waitlist_phone() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_verified_waitlist_phone() TO authenticated;
