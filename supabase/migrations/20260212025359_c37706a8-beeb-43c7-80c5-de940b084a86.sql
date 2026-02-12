
-- Remove the overly permissive public SELECT policy on waitlist
DROP POLICY IF EXISTS "Anyone can view waitlist" ON public.waitlist;

-- Create a function to get waitlist count for public view
CREATE OR REPLACE FUNCTION public.get_restaurant_waitlist_count(_restaurant_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer FROM public.waitlist
  WHERE restaurant_id = _restaurant_id
  AND status = 'waiting';
$$;

-- Create a function to get anonymized waitlist for public view
CREATE OR REPLACE FUNCTION public.get_restaurant_waitlist_public(_restaurant_id uuid)
RETURNS TABLE(entry_position integer, entry_party_size integer, entry_created_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    ROW_NUMBER() OVER (ORDER BY w.created_at ASC)::integer as entry_position,
    w.party_size as entry_party_size,
    w.created_at as entry_created_at
  FROM public.waitlist w
  WHERE w.restaurant_id = _restaurant_id
  AND w.status = 'waiting'
  ORDER BY w.created_at ASC;
$$;

NOTIFY pgrst, 'reload schema';
