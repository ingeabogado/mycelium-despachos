-- Drop all permissive demo policies on all 12 tables
DROP POLICY IF EXISTS "Demo read clients" ON public.clients;
DROP POLICY IF EXISTS "Demo write clients" ON public.clients;
DROP POLICY IF EXISTS "Demo update clients" ON public.clients;

DROP POLICY IF EXISTS "Demo read professionals" ON public.professionals;

DROP POLICY IF EXISTS "Demo read subjects" ON public.subjects;

DROP POLICY IF EXISTS "Demo read actors" ON public.actors;
DROP POLICY IF EXISTS "Demo write actors" ON public.actors;

DROP POLICY IF EXISTS "Demo read matters" ON public.matters;
DROP POLICY IF EXISTS "Demo write matters" ON public.matters;
DROP POLICY IF EXISTS "Demo update matters" ON public.matters;

DROP POLICY IF EXISTS "Demo read matter_actors" ON public.matter_actors;
DROP POLICY IF EXISTS "Demo write matter_actors" ON public.matter_actors;

DROP POLICY IF EXISTS "Demo read matter_subjects" ON public.matter_subjects;

DROP POLICY IF EXISTS "Demo read matter_professionals" ON public.matter_professionals;

DROP POLICY IF EXISTS "Demo read appointments" ON public.appointments;
DROP POLICY IF EXISTS "Demo write appointments" ON public.appointments;
DROP POLICY IF EXISTS "Demo update appointments" ON public.appointments;

DROP POLICY IF EXISTS "Demo read charges" ON public.charges;
DROP POLICY IF EXISTS "Demo write charges" ON public.charges;
DROP POLICY IF EXISTS "Demo update charges" ON public.charges;

DROP POLICY IF EXISTS "Demo read notes" ON public.notes;
DROP POLICY IF EXISTS "Demo write notes" ON public.notes;
DROP POLICY IF EXISTS "Demo update notes" ON public.notes;

DROP POLICY IF EXISTS "Demo read follow_ups" ON public.follow_ups;
DROP POLICY IF EXISTS "Demo write follow_ups" ON public.follow_ups;
DROP POLICY IF EXISTS "Demo update follow_ups" ON public.follow_ups;

-- Revoke direct Data API access from anon and authenticated; server functions use service_role
REVOKE ALL ON public.clients FROM anon, authenticated;
REVOKE ALL ON public.professionals FROM anon, authenticated;
REVOKE ALL ON public.subjects FROM anon, authenticated;
REVOKE ALL ON public.actors FROM anon, authenticated;
REVOKE ALL ON public.matters FROM anon, authenticated;
REVOKE ALL ON public.matter_actors FROM anon, authenticated;
REVOKE ALL ON public.matter_subjects FROM anon, authenticated;
REVOKE ALL ON public.matter_professionals FROM anon, authenticated;
REVOKE ALL ON public.appointments FROM anon, authenticated;
REVOKE ALL ON public.charges FROM anon, authenticated;
REVOKE ALL ON public.notes FROM anon, authenticated;
REVOKE ALL ON public.follow_ups FROM anon, authenticated;
