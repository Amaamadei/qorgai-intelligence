-- QORGAI citizen intake and staff workspaces.
-- Apply once in Supabase SQL Editor. Phone numbers are private and never
-- returned by the staff list API; only the assigned district is visible to its manager.

CREATE TABLE IF NOT EXISTS public.user_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('operator', 'manager')),
  district TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT user_profiles_manager_district CHECK (
    (role = 'operator' AND district IS NULL) OR
    (role = 'manager' AND district = 'Посёлок Тасбогет')
  )
);

CREATE TABLE IF NOT EXISTS public.intake_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference TEXT NOT NULL UNIQUE DEFAULT ('Q-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 5 AND 140),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 10 AND 3000),
  category TEXT NOT NULL CHECK (category IN ('water', 'lighting', 'roads', 'waste', 'infrastructure', 'other')),
  district TEXT NOT NULL CHECK (char_length(district) BETWEEN 2 AND 100),
  address TEXT NOT NULL CHECK (char_length(address) BETWEEN 3 AND 200),
  phone TEXT NOT NULL CHECK (char_length(phone) BETWEEN 10 AND 20),
  phone_verified BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'accepted', 'rejected', 'resolved')),
  operator_note TEXT,
  accepted_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS intake_requests_created_at_idx ON public.intake_requests (created_at DESC);
CREATE INDEX IF NOT EXISTS intake_requests_district_idx ON public.intake_requests (district, created_at DESC);
CREATE INDEX IF NOT EXISTS user_profiles_role_idx ON public.user_profiles (role, district);

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intake_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Staff may read own profile" ON public.user_profiles;
CREATE POLICY "Staff may read own profile" ON public.user_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid());

-- No client-side table access to intake data or profile provisioning.
-- The server validates Auth tokens and enforces roles before using service role.
REVOKE ALL ON public.intake_requests FROM anon, authenticated;
REVOKE ALL ON public.user_profiles FROM anon, authenticated;
GRANT SELECT ON public.user_profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.set_intake_request_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS intake_requests_updated_at ON public.intake_requests;
CREATE TRIGGER intake_requests_updated_at BEFORE UPDATE ON public.intake_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_intake_request_updated_at();

