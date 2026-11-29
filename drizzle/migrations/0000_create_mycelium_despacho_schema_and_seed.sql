-- 1. Clients (el que paga y recibe reportes)
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  relation_note TEXT NOT NULL DEFAULT '',
  billing_method TEXT NOT NULL DEFAULT 'Transferencia mensual',
  last_contact_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clients TO anon, authenticated;
GRANT ALL ON public.clients TO service_role;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read clients" ON public.clients FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo write clients" ON public.clients FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Demo update clients" ON public.clients FOR UPDATE TO anon, authenticated USING (true);

-- 2. Professionals
CREATE TABLE public.professionals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  role_label TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.professionals TO anon, authenticated;
GRANT ALL ON public.professionals TO service_role;
ALTER TABLE public.professionals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read professionals" ON public.professionals FOR SELECT TO anon, authenticated USING (true);

-- 3. Subjects (materias)
CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  discipline TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subjects TO anon, authenticated;
GRANT ALL ON public.subjects TO service_role;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read subjects" ON public.subjects FOR SELECT TO anon, authenticated USING (true);

-- 4. Actors (personas que participan en los asuntos)
CREATE TABLE public.actors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  profile_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.actors TO anon, authenticated;
GRANT ALL ON public.actors TO service_role;
ALTER TABLE public.actors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read actors" ON public.actors FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo write actors" ON public.actors FOR INSERT TO anon, authenticated WITH CHECK (true);

-- 5. Matters (asuntos: un cliente puede tener muchos asuntos)
CREATE TABLE public.matters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'activo' CHECK (status IN ('activo', 'en_pausa', 'cerrado')),
  priority TEXT NOT NULL DEFAULT 'media' CHECK (priority IN ('alta', 'media', 'baja')),
  summary TEXT NOT NULL DEFAULT '',
  next_milestone TEXT NOT NULL DEFAULT '',
  next_milestone_date DATE,
  opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matters TO anon, authenticated;
GRANT ALL ON public.matters TO service_role;
ALTER TABLE public.matters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read matters" ON public.matters FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo write matters" ON public.matters FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Demo update matters" ON public.matters FOR UPDATE TO anon, authenticated USING (true);

-- 6. Matter Actors (rol del actor en el asunto y si es o no el cliente pagador)
CREATE TABLE public.matter_actors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matter_id UUID NOT NULL REFERENCES public.matters(id) ON DELETE CASCADE,
  actor_id UUID NOT NULL REFERENCES public.actors(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  is_client BOOLEAN NOT NULL DEFAULT false,
  relationship_note TEXT NOT NULL DEFAULT '',
  UNIQUE(matter_id, actor_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matter_actors TO anon, authenticated;
GRANT ALL ON public.matter_actors TO service_role;
ALTER TABLE public.matter_actors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read matter_actors" ON public.matter_actors FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo write matter_actors" ON public.matter_actors FOR INSERT TO anon, authenticated WITH CHECK (true);

-- 7. Matter Subjects (muchas materias por asunto)
CREATE TABLE public.matter_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matter_id UUID NOT NULL REFERENCES public.matters(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  UNIQUE(matter_id, subject_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matter_subjects TO anon, authenticated;
GRANT ALL ON public.matter_subjects TO service_role;
ALTER TABLE public.matter_subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read matter_subjects" ON public.matter_subjects FOR SELECT TO anon, authenticated USING (true);

-- 8. Matter Professionals (equipo multidisciplinario por asunto)
CREATE TABLE public.matter_professionals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matter_id UUID NOT NULL REFERENCES public.matters(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
  assignment_role TEXT NOT NULL,
  UNIQUE(matter_id, professional_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matter_professionals TO anon, authenticated;
GRANT ALL ON public.matter_professionals TO service_role;
ALTER TABLE public.matter_professionals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read matter_professionals" ON public.matter_professionals FOR SELECT TO anon, authenticated USING (true);

-- 9. Appointments (citas)
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matter_id UUID NOT NULL REFERENCES public.matters(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  duration_min INTEGER NOT NULL DEFAULT 60,
  modality TEXT NOT NULL DEFAULT 'Presencial',
  status TEXT NOT NULL DEFAULT 'programada' CHECK (status IN ('programada', 'completada', 'cancelada')),
  location TEXT NOT NULL DEFAULT 'Consultorio 2',
  summary TEXT NOT NULL DEFAULT ''
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.appointments TO anon, authenticated;
GRANT ALL ON public.appointments TO service_role;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read appointments" ON public.appointments FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo write appointments" ON public.appointments FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Demo update appointments" ON public.appointments FOR UPDATE TO anon, authenticated USING (true);

-- 10. Charges (cobros facturados al cliente pagador)
CREATE TABLE public.charges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  matter_id UUID NOT NULL REFERENCES public.matters(id) ON DELETE CASCADE,
  concept TEXT NOT NULL,
  amount_mxn NUMERIC(10, 2) NOT NULL,
  paid_mxn NUMERIC(10, 2) NOT NULL DEFAULT 0,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pagado', 'parcial', 'pendiente', 'vencido')),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.charges TO anon, authenticated;
GRANT ALL ON public.charges TO service_role;
ALTER TABLE public.charges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read charges" ON public.charges FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo write charges" ON public.charges FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Demo update charges" ON public.charges FOR UPDATE TO anon, authenticated USING (true);

-- 11. Notes (memoria del asunto con niveles de visibilidad y verificación bi-temporal)
CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matter_id UUID NOT NULL REFERENCES public.matters(id) ON DELETE CASCADE,
  author_professional_id UUID NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'equipo' CHECK (visibility IN ('equipo', 'solo_autor', 'cliente')),
  source TEXT NOT NULL DEFAULT 'Nota de consulta',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notes TO anon, authenticated;
GRANT ALL ON public.notes TO service_role;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read notes" ON public.notes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo write notes" ON public.notes FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Demo update notes" ON public.notes FOR UPDATE TO anon, authenticated USING (true);

-- 12. Follow-ups (seguimientos)
CREATE TABLE public.follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  matter_id UUID NOT NULL REFERENCES public.matters(id) ON DELETE CASCADE,
  assigned_professional_id UUID NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'completado')),
  priority TEXT NOT NULL DEFAULT 'media' CHECK (priority IN ('alta', 'media', 'baja')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.follow_ups TO anon, authenticated;
GRANT ALL ON public.follow_ups TO service_role;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Demo read follow_ups" ON public.follow_ups FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Demo write follow_ups" ON public.follow_ups FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Demo update follow_ups" ON public.follow_ups FOR UPDATE TO anon, authenticated USING (true);

-- =====================================================================
-- SEED DATA: Caso de estudio "Asunto Juan" + 4 clientes adicionales
-- =====================================================================

-- Professionals
INSERT INTO public.professionals (id, slug, name, specialty, role_label, email) VALUES
  ('11111111-1111-4111-8111-111111111101', 'abogada', 'Lic. Elena Ruiz', 'Derecho Familiar y Penal', 'Abogada titular', 'elena.ruiz@despachomycelium.mx'),
  ('11111111-1111-4111-8111-111111111102', 'psicologo', 'Dr. Mateo Méndez', 'Psicología Clínica y Peritaje', 'Psicólogo clínico', 'mateo.mendez@despachomycelium.mx'),
  ('11111111-1111-4111-8111-111111111103', 'medico', 'Dra. Sofía Vega', 'Medicina Interna', 'Médico internista', 'sofia.vega@despachomycelium.mx'),
  ('11111111-1111-4111-8111-111111111104', 'fisio', 'Lic. Carlos Ibarra', 'Fisioterapia Deportiva', 'Fisioterapeuta', 'carlos.ibarra@despachomycelium.mx');

-- Subjects (materias)
INSERT INTO public.subjects (id, name, discipline) VALUES
  ('22222222-2222-4222-8222-222222222201', 'Familiar', 'Legal'),
  ('22222222-2222-4222-8222-222222222202', 'Penal', 'Legal'),
  ('22222222-2222-4222-8222-222222222203', 'Psicología Clínica', 'Salud Mental'),
  ('22222222-2222-4222-8222-222222222204', 'Medicina Interna', 'Medicina'),
  ('22222222-2222-4222-8222-222222222205', 'Fisioterapia', 'Rehabilitación'),
  ('22222222-2222-4222-8222-222222222206', 'Civil y Patrimonial', 'Legal');

-- Clients (el que paga y recibe reportes)
INSERT INTO public.clients (id, name, email, phone, relation_note, billing_method, last_contact_at) VALUES
  ('33333333-3333-4333-8333-333333333301', 'Pablo Morales', 'pablo.morales@empresa-norte.mx', '+52 55 4102 8890', 'Tío de Juan. Paga honorarios y recibe reporte mensual; NO es parte del juicio.', 'Transferencia SPEI mensual', '2026-11-27 17:30:00+00'),
  ('33333333-3333-4333-8333-333333333302', 'Mariana Torres', 'mariana.torres@gmail.com', '+52 55 3918 4412', 'Madre de Diego (paciente de terapia adolescente). Paga por paquete de 4 sesiones.', 'Tarjeta de crédito', '2026-11-08 16:00:00+00'),
  ('33333333-3333-4333-8333-333333333303', 'Roberto Garza', 'r.garza@constructoragarza.mx', '+52 81 2045 9910', 'Cliente directo para recuperación post-quirúrgica de rodilla y control metabólico.', 'Factura con transferencia', '2026-11-26 14:15:00+00'),
  ('33333333-3333-4333-8333-333333333304', 'Familia Benítez (Ana Benítez)', 'ana.benitez@outlook.com', '+52 33 1829 6640', 'Hija que coordina y paga sucesión intestamentaria y consulta geriátrica de su padre.', 'Transferencia quincenal', '2026-11-10 11:20:00+00'),
  ('33333333-3333-4333-8333-333333333305', 'Lucía Herrera', 'lucia.herrera@estudioh.mx', '+52 55 7710 3321', 'Cliente directa de fisioterapia por lesión lumbar y acompañamiento de manejo de estrés.', 'Transferencia por sesión', '2026-11-28 19:00:00+00');

-- Actors
INSERT INTO public.actors (id, name, phone, email, profile_note) VALUES
  ('44444444-4444-4444-8444-444444444401', 'Juan Morales', '+52 55 4102 8891', 'juan.morales@mail.com', 'Sobrino de Pablo. Beneficiario directo del acompañamiento legal y psicológico.'),
  ('44444444-4444-4444-8444-444444444402', 'Laura Domínguez', '', '', 'Esposa de Juan. Contraparte; existen antecedentes documentados de violencia doméstica.'),
  ('44444444-4444-4444-8444-444444444403', 'Pablo Morales', '+52 55 4102 8890', 'pablo.morales@empresa-norte.mx', 'Tío de Juan. Financia el asunto y recibe informes ejecutivos; no figura como parte procesal.'),
  ('44444444-4444-4444-8444-444444444404', 'Diego Torres', '+52 55 3918 4419', '', 'Adolescente de 16 años en proceso terapéutico por ansiedad escolar.'),
  ('44444444-4444-4444-8444-444444444405', 'Roberto Garza', '+52 81 2045 9910', 'r.garza@constructoragarza.mx', 'Paciente directo (es cliente y actor a la vez).'),
  ('44444444-4444-4444-8444-444444444406', 'Don Héctor Benítez', '+52 33 1829 6641', '', 'Adulto mayor de 78 años; paciente médico y copropietario en trámite sucesorio.'),
  ('44444444-4444-4444-8444-444444444407', 'Lucía Herrera', '+52 55 7710 3321', 'lucia.herrera@estudioh.mx', 'Paciente directa (es cliente y actor a la vez).');

-- Matters (asuntos)
INSERT INTO public.matters (id, code, title, client_id, status, priority, summary, next_milestone, next_milestone_date, opened_at) VALUES
  ('55555555-5555-4555-8555-555555555501', 'EXP-2026-041', 'Divorcio y protección de Juan', '33333333-3333-4333-8333-333333333301', 'activo', 'alta', 'Pablo Morales contrata al despacho para apoyar a su sobrino Juan en su divorcio frente a violencia doméstica. Se atiende por vía familiar (divorcio y medidas de protección) y vía penal (carpeta por violencia familiar), con acompañamiento psicológico paralelo.', 'Audiencia familiar de medidas de protección', '2026-12-03', '2026-10-04 10:00:00+00'),
  ('55555555-5555-4555-8555-555555555502', 'EXP-2026-044', 'Contrato de arrendamiento bodega Norte', '33333333-3333-4333-8333-333333333301', 'activo', 'baja', 'Segundo asunto de Pablo Morales: revisión de contrato comercial para su empresa, independiente del asunto familiar de Juan.', 'Firma de anexo de garantías', '2026-12-10', '2026-11-01 09:00:00+00'),
  ('55555555-5555-4555-8555-555555555503', 'PSI-2026-019', 'Acompañamiento terapéutico de Diego', '33333333-3333-4333-8333-333333333302', 'activo', 'media', 'Proceso de psicoterapia adolescente contratado por su madre Mariana Torres. Lleva 21 días sin agendar nueva sesión.', 'Reagendar sesión de seguimiento con Mariana', '2026-12-02', '2026-09-12 12:00:00+00'),
  ('55555555-5555-4555-8555-555555555504', 'MED-2026-032', 'Rehabilitación de rodilla y control metabólico', '33333333-3333-4333-8333-333333333303', 'activo', 'media', 'Atención conjunta de fisioterapia post-quirúrgica (LCA) y seguimiento de medicina interna para Roberto Garza.', 'Evaluación de rango de movilidad semana 8', '2026-12-01', '2026-10-15 11:00:00+00'),
  ('55555555-5555-4555-8555-555555555505', 'CIV-2026-028', 'Sucesión patrimonial y control geriátrico', '33333333-3333-4333-8333-333333333304', 'activo', 'media', 'Ana Benítez coordina y paga el trámite sucesorio y el control médico de su padre Don Héctor. Sin respuesta al último correo hace 19 días.', 'Recabar actas certificadas pendientes', '2026-12-05', '2026-08-20 15:00:00+00'),
  ('55555555-5555-4555-8555-555555555506', 'FIS-2026-050', 'Recuperación lumbar y manejo de estrés', '33333333-3333-4333-8333-333333333305', 'activo', 'baja', 'Plan de 6 sesiones de fisioterapia para hernia L4-L5 y sesiones breves de psicología para manejo de carga laboral.', 'Sesión 4 de fisioterapia', '2026-11-30', '2026-11-12 10:00:00+00');

-- Matter Actors
INSERT INTO public.matter_actors (matter_id, actor_id, role, is_client, relationship_note) VALUES
  ('55555555-5555-4555-8555-555555555501', '44444444-4444-4444-8444-444444444401', 'Beneficiario / Parte actora', false, 'Persona a quien representamos y atendemos'),
  ('55555555-5555-4555-8555-555555555501', '44444444-4444-4444-8444-444444444402', 'Contraparte', false, 'Esposa de Juan; señalada por episodios de violencia'),
  ('55555555-5555-4555-8555-555555555501', '44444444-4444-4444-8444-444444444403', 'Cliente pagador (no parte)', true, 'Tío de Juan; paga honorarios y recibe reportes ejecutivos'),
  ('55555555-5555-4555-8555-555555555502', '44444444-4444-4444-8444-444444444403', 'Cliente y representante', true, 'Pablo actúa directamente como parte y cliente'),
  ('55555555-5555-4555-8555-555555555503', '44444444-4444-4444-8444-444444444404', 'Paciente beneficiario', false, 'Hijo de la cliente pagadora Mariana Torres'),
  ('55555555-5555-4555-8555-555555555504', '44444444-4444-4444-8444-444444444405', 'Paciente y cliente', true, 'Cliente directo que paga su propio tratamiento'),
  ('55555555-5555-4555-8555-555555555505', '44444444-4444-4444-8444-444444444406', 'Beneficiario / Paciente', false, 'Padre de Ana Benítez'),
  ('55555555-5555-4555-8555-555555555506', '44444444-4444-4444-8444-444444444407', 'Paciente y cliente', true, 'Cliente directa');

-- Matter Subjects (muchas materias por asunto)
INSERT INTO public.matter_subjects (matter_id, subject_id) VALUES
  ('55555555-5555-4555-8555-555555555501', '22222222-2222-4222-8222-222222222201'), -- Familiar
  ('55555555-5555-4555-8555-555555555501', '22222222-2222-4222-8222-222222222202'), -- Penal
  ('55555555-5555-4555-8555-555555555501', '22222222-2222-4222-8222-222222222203'), -- Psicología Clínica
  ('55555555-5555-4555-8555-555555555502', '22222222-2222-4222-8222-222222222206'), -- Civil
  ('55555555-5555-4555-8555-555555555503', '22222222-2222-4222-8222-222222222203'), -- Psicología
  ('55555555-5555-4555-8555-555555555504', '22222222-2222-4222-8222-222222222205'), -- Fisioterapia
  ('55555555-5555-4555-8555-555555555504', '22222222-2222-4222-8222-222222222204'), -- Medicina Interna
  ('55555555-5555-4555-8555-555555555505', '22222222-2222-4222-8222-222222222206'), -- Civil
  ('55555555-5555-4555-8555-555555555505', '22222222-2222-4222-8222-222222222204'), -- Medicina Interna
  ('55555555-5555-4555-8555-555555555506', '22222222-2222-4222-8222-222222222205'), -- Fisioterapia
  ('55555555-5555-4555-8555-555555555506', '22222222-2222-4222-8222-222222222203'); -- Psicología

-- Matter Professionals
INSERT INTO public.matter_professionals (matter_id, professional_id, assignment_role) VALUES
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Estrategia familiar y carpeta penal'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111102', 'Contención clínica y constancia pericial'),
  ('55555555-5555-4555-8555-555555555502', '11111111-1111-4111-8111-111111111101', 'Revisión contractual'),
  ('55555555-5555-4555-8555-555555555503', '11111111-1111-4111-8111-111111111102', 'Psicoterapeuta titular'),
  ('55555555-5555-4555-8555-555555555504', '11111111-1111-4111-8111-111111111104', 'Rehabilitación post-LCA'),
  ('55555555-5555-4555-8555-555555555504', '11111111-1111-4111-8111-111111111103', 'Control metabólico'),
  ('55555555-5555-4555-8555-555555555505', '11111111-1111-4111-8111-111111111101', 'Juicio sucesorio'),
  ('55555555-5555-4555-8555-555555555505', '11111111-1111-4111-8111-111111111103', 'Seguimiento geriátrico'),
  ('55555555-5555-4555-8555-555555555506', '11111111-1111-4111-8111-111111111104', 'Terapia física lumbar'),
  ('55555555-5555-4555-8555-555555555506', '11111111-1111-4111-8111-111111111102', 'Manejo de estrés');

-- Appointments (citas)
INSERT INTO public.appointments (matter_id, professional_id, title, starts_at, duration_min, modality, status, location, summary) VALUES
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Preparación de audiencia con Juan', '2026-11-30 16:00:00+00', 60, 'Presencial', 'programada', 'Sala de Juntas A', 'Repasar cronología de hechos y medidas de protección antes del jueves.'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111102', 'Sesión semanal de contención — Juan', '2026-12-01 18:00:00+00', 50, 'Presencial', 'programada', 'Consultorio 3', 'Acompañamiento previo a audiencia familiar.'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Audiencia familiar de medidas de protección', '2026-12-03 15:30:00+00', 90, 'Juzgado 4º Familiar', 'programada', 'Juzgado 4º de lo Familiar, Sala 2', 'Presentación de demanda de divorcio incausado y ratificación de medidas de alejamiento.'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111102', 'Sesión de valoración inicial — Juan', '2026-11-18 18:00:00+00', 50, 'Presencial', 'completada', 'Consultorio 3', 'Sesión completada; se emitió constancia clínica autorizada para uso legal.'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Ratificación de denuncia en Fiscalía', '2026-11-22 17:00:00+00', 75, 'Fiscalía', 'completada', 'Agencia Especializada en Violencia Familiar', 'Carpeta CI-VF-2026-883 abierta con parte médico y capturas certificadas.'),
  ('55555555-5555-4555-8555-555555555504', '11111111-1111-4111-8111-111111111104', 'Fisioterapia rodilla semana 8 — Roberto', '2026-11-30 15:00:00+00', 45, 'Presencial', 'programada', 'Cabina Rehab 1', 'Medición de flexión y ejercicios propioceptivos.'),
  ('55555555-5555-4555-8555-555555555506', '11111111-1111-4111-8111-111111111104', 'Terapia física lumbar — Lucía', '2026-11-30 19:00:00+00', 45, 'Presencial', 'programada', 'Cabina Rehab 2', 'Descompresión lumbar y plan de pausas activas.');

-- Charges (cobros a clientes pagadores)
INSERT INTO public.charges (client_id, matter_id, concept, amount_mxn, paid_mxn, due_date, status, issued_at) VALUES
  ('33333333-3333-4333-8333-333333333301', '55555555-5555-4555-8555-555555555501', 'Anticipo estrategia familiar y penal (Octubre)', 18000.00, 18000.00, '2026-10-15', 'pagado', '2026-10-05 12:00:00+00'),
  ('33333333-3333-4333-8333-333333333301', '55555555-5555-4555-8555-555555555501', 'Iguala noviembre + 4 sesiones psicología Juan', 14500.00, 6000.00, '2026-11-30', 'parcial', '2026-11-05 12:00:00+00'),
  ('33333333-3333-4333-8333-333333333301', '55555555-5555-4555-8555-555555555501', 'Peritaje y acompañamiento audiencia 3 dic', 6500.00, 0.00, '2026-12-05', 'pendiente', '2026-11-25 12:00:00+00'),
  ('33333333-3333-4333-8333-333333333301', '55555555-5555-4555-8555-555555555502', 'Revisión contrato arrendamiento Bodega Norte', 5500.00, 5500.00, '2026-11-15', 'pagado', '2026-11-02 10:00:00+00'),
  ('33333333-3333-4333-8333-333333333302', '55555555-5555-4555-8555-555555555503', 'Paquete 4 sesiones psicoterapia noviembre', 4800.00, 0.00, '2026-11-20', 'vencido', '2026-11-01 10:00:00+00'),
  ('33333333-3333-4333-8333-333333333303', '55555555-5555-4555-8555-555555555504', 'Bloque fisioterapia + control médico nov', 7200.00, 7200.00, '2026-11-25', 'pagado', '2026-11-10 10:00:00+00'),
  ('33333333-3333-4333-8333-333333333304', '55555555-5555-4555-8555-555555555505', 'Gestión de actas y avance sucesorio', 9000.00, 4500.00, '2026-11-22', 'vencido', '2026-11-03 10:00:00+00'),
  ('33333333-3333-4333-8333-333333333305', '55555555-5555-4555-8555-555555555506', 'Plan 6 sesiones fisioterapia lumbar', 5400.00, 5400.00, '2026-11-28', 'pagado', '2026-11-12 10:00:00+00');

-- Notes (memoria con visibilidad diferenciada y timestamp de verificación)
INSERT INTO public.notes (matter_id, author_professional_id, title, content, visibility, source, created_at, verified_at) VALUES
  -- Notas del Asunto Juan:
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Acuerdo de alcance y reportes con Pablo Morales', 'Pablo Morales (tío) cubre honorarios legales y psicológicos. Solicita reporte ejecutivo mensual cada fin de mes con avance procesal y saldo, respetando estrictamente la confidencialidad clínica de Juan. No figura como actor ni testigo en el juicio.', 'cliente', 'Correo inicial (Gmail)', '2026-10-05 14:00:00+00', '2026-11-27 12:00:00+00'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Carpeta penal CI-VF-2026-883 abierta', 'Se ratificó denuncia por violencia familiar en Fiscalía. Se integró parte médico del 14 nov, fotografías fechadas y capturas de mensajes amenazantes certificadas ante notario. Próximo paso: vincular copia certificada a la audiencia familiar del jueves 3 de diciembre.', 'cliente', 'Expediente Drive / Fiscalía', '2026-11-22 19:30:00+00', '2026-11-28 09:00:00+00'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Checklist jurídico para audiencia familiar (jueves 3 dic)', 'Llevar: (1) copia certificada de carpeta penal CI-VF-2026-883, (2) constancia psicológica autorizada del Dr. Méndez, (3) propuesta de convenio de divorcio y desocupación de domicilio, (4) identificación oficial de Juan y acuse de medidas cautelares provisionales.', 'equipo', 'Preparación de audiencia', '2026-11-28 11:00:00+00', '2026-11-29 08:30:00+00'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111102', 'Constancia psicológica autorizada para uso legal', 'Con consentimiento informado firmado por Juan el 20 nov, autorizo compartir al área legal: se observan indicadores compatibles con estrés agudo e hipervigilancia derivados de conflicto doméstico sostenido; se recomienda mantener distancia física de la contraparte y evitar mediación presencial conjunta.', 'equipo', 'Constancia pericial firmada', '2026-11-20 20:00:00+00', '2026-11-27 16:00:00+00'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111102', 'Nota clínica privada — Sesión #3 (CONFIDENCIAL)', 'SECRETO PROFESIONAL: Juan relata episodios de insomnio severo, culpa hacia su tío Pablo por el costo económico del proceso y recuerdos de violencia en la infancia que reactivan su bloqueo frente a Laura. Se trabaja plan de seguridad emocional y regulación somática. NO compartir con familiares ni incorporar textualmente al expediente judicial.', 'solo_autor', 'Expediente clínico privado', '2026-11-25 19:15:00+00', '2026-11-25 19:15:00+00'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111102', 'Nota clínica privada — Sesión #2 (CONFIDENCIAL)', 'SECRETO PROFESIONAL: Juan expresó temor a decepcionar a Pablo si tarda en concretarse el divorcio. Se acordó no comunicar detalles emocionales al pagador y limitar reportes a asistencia y constancias autorizadas.', 'solo_autor', 'Expediente clínico privado', '2026-11-18 19:10:00+00', '2026-11-18 19:10:00+00'),
  -- Notas de otros asuntos:
  ('55555555-5555-4555-8555-555555555503', '11111111-1111-4111-8111-111111111102', 'Último contacto con Mariana Torres', 'Mariana comentó por WhatsApp el 8 nov que confirmarían horario después de exámenes de Diego; no ha vuelto a escribir y tiene paquete de noviembre vencido.', 'equipo', 'WhatsApp', '2026-11-08 16:30:00+00', '2026-11-08 16:30:00+00'),
  ('55555555-5555-4555-8555-555555555504', '11111111-1111-4111-8111-111111111104', 'Evolución semana 7 — Roberto Garza', 'Flexión de rodilla en 115 grados sin inflamación residual. Dra. Vega ajustó dosis de metformina y autorizó carga progresiva en bicicleta fija.', 'cliente', 'Nota de evolución', '2026-11-26 15:00:00+00', '2026-11-26 15:00:00+00'),
  ('55555555-5555-4555-8555-555555555505', '11111111-1111-4111-8111-111111111101', 'Pendiente documentación de Ana Benítez', 'Se enviaron por correo el 10 nov los requisitos de actas de nacimiento y escritura original para radicar la sucesión; sin respuesta desde entonces.', 'equipo', 'Gmail', '2026-11-10 11:45:00+00', '2026-11-10 11:45:00+00');

-- Follow-ups (seguimientos)
INSERT INTO public.follow_ups (matter_id, assigned_professional_id, title, due_date, status, priority) VALUES
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Enviar reporte mensual de noviembre a Pablo Morales (sin datos clínicos)', '2026-11-30', 'pendiente', 'alta'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111101', 'Recoger copia certificada de carpeta penal CI-VF-2026-883 antes del jueves', '2026-12-02', 'pendiente', 'alta'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111102', 'Confirmar firma de actualización de constancia pericial con Juan', '2026-12-01', 'pendiente', 'media'),
  ('55555555-5555-4555-8555-555555555503', '11111111-1111-4111-8111-111111111102', 'Contactar a Mariana Torres (21 días sin cita ni respuesta)', '2026-11-30', 'pendiente', 'alta'),
  ('55555555-5555-4555-8555-555555555505', '11111111-1111-4111-8111-111111111101', 'Dar seguimiento a Ana Benítez por actas pendientes (19 días sin contacto)', '2026-12-01', 'pendiente', 'media');
