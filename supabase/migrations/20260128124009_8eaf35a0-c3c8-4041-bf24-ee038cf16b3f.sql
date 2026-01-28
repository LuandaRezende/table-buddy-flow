-- Re-enable RLS on restaurants table
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;

-- The policies are already correct, just needed a cache refresh
-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';