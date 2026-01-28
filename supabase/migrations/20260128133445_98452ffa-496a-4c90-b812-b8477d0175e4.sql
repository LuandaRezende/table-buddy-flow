-- Enable public read access to restaurants by slug (for public view)
CREATE POLICY "Anyone can view restaurants by slug"
ON public.restaurants
FOR SELECT
USING (true);

-- Enable public read access to tables for public view
CREATE POLICY "Anyone can view tables"
ON public.tables
FOR SELECT
USING (true);

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';