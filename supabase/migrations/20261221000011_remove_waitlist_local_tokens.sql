-- Let authenticated customers remove their own entry using their globally
-- stable Google identity. The active-entry restriction remains restaurant-scoped.
CREATE OR REPLACE FUNCTION public.self_remove_my_waitlist(_entry_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $$
DECLARE
  _google_sub TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN FALSE;
  END IF;

  SELECT i.provider_id INTO _google_sub
  FROM auth.identities AS i
  WHERE i.user_id = auth.uid() AND i.provider = 'google'
  LIMIT 1;

  IF _google_sub IS NULL THEN
    RETURN FALSE;
  END IF;

  DELETE FROM public.waitlist AS w
  WHERE w.id = _entry_id
    AND w.google_sub = _google_sub
    AND w.status IN ('waiting', 'confirmation_pending');

  RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION public.self_remove_my_waitlist(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.self_remove_my_waitlist(UUID) TO authenticated;
