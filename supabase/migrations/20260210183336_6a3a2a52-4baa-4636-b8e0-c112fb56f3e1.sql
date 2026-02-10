-- Enable public read access to waitlist for public view
CREATE POLICY "Anyone can view waitlist"
ON public.waitlist FOR SELECT USING (true);

NOTIFY pgrst, 'reload schema';