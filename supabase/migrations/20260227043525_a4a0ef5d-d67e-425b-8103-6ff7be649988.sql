
DROP FUNCTION IF EXISTS public.get_restaurant_waitlist_public(uuid);

CREATE OR REPLACE FUNCTION public.get_restaurant_waitlist_public(_restaurant_id uuid)
RETURNS TABLE(entry_position integer, entry_party_size integer, entry_created_at timestamp with time zone, entry_customer_name text, entry_id uuid)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    ROW_NUMBER() OVER (ORDER BY w.created_at ASC)::integer as entry_position,
    w.party_size as entry_party_size,
    w.created_at as entry_created_at,
    w.customer_name as entry_customer_name,
    w.id as entry_id
  FROM public.waitlist w
  WHERE w.restaurant_id = _restaurant_id
  AND w.status = 'waiting'
  ORDER BY w.created_at ASC;
$$;
