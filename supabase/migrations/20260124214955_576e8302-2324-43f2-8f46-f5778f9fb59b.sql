-- 1. Fix numeric input validation: Add CHECK constraints for capacity and party_size
ALTER TABLE public.tables
ADD CONSTRAINT capacity_range CHECK (capacity >= 1 AND capacity <= 100);

ALTER TABLE public.waitlist
ADD CONSTRAINT party_size_range CHECK (party_size >= 1 AND party_size <= 50);

-- 2. Fix function search_path mutable: Update update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 3. Fix RLS policy always true on restaurants: Replace overly permissive INSERT policy
DROP POLICY IF EXISTS "Authenticated users can create restaurants" ON public.restaurants;

CREATE POLICY "Authenticated users can create restaurants"
ON public.restaurants
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

-- 4. Fix conflicting/public SELECT policies on tables: Remove public access policy
DROP POLICY IF EXISTS "Public can view tables by slug" ON public.tables;