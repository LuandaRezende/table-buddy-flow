CREATE TABLE IF NOT EXISTS public.customer_phone_verifications (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  phone_e164 TEXT NOT NULL,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id),
  CONSTRAINT customer_phone_verifications_e164 CHECK (phone_e164 ~ '^[+][1-9][0-9]{7,14}$')
);

ALTER TABLE public.customer_phone_verifications ENABLE ROW LEVEL SECURITY;

-- Phone records are written by the OTP Edge Function using service_role.
-- They are intentionally not readable through the public client.
