-- ============================================================================
-- NORMAMB — Políticas de Seguridad a Nivel de Fila (RLS) y Storage
-- Visitante público: SOLO LECTURA. Administrador autenticado: CRUD controlado.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Habilitar RLS en todas las tablas
ALTER TABLE public.jurisdictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.norms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.norm_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pollutants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pollutant_synonyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.standards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emission_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.protocols ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.norm_pollutants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_pollutants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Lectura pública (visitantes anónimos y autenticados) sobre catálogo normativo
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'jurisdictions', 'categories', 'norms', 'norm_relations',
    'pollutants', 'pollutant_synonyms', 'standards', 'sectors',
    'emission_limits', 'protocols', 'documents',
    'norm_pollutants', 'document_pollutants'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "public_read_%s" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "public_read_%s" ON public.%I FOR SELECT USING (true);', tbl, tbl);

    EXECUTE format('DROP POLICY IF EXISTS "admin_insert_%s" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "admin_insert_%s" ON public.%I FOR INSERT WITH CHECK (public.is_admin());', tbl, tbl);

    EXECUTE format('DROP POLICY IF EXISTS "admin_update_%s" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "admin_update_%s" ON public.%I FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());', tbl, tbl);

    EXECUTE format('DROP POLICY IF EXISTS "admin_delete_%s" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "admin_delete_%s" ON public.%I FOR DELETE USING (public.is_admin());', tbl, tbl);
  END LOOP;
END $$;

-- Perfiles: cada usuario consulta el suyo; solo admin ve/edita todos
DROP POLICY IF EXISTS "profiles_self_or_admin_select" ON public.profiles;
CREATE POLICY "profiles_self_or_admin_select" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update" ON public.profiles
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Auditoría: solo administradores consultan e insertan registros
DROP POLICY IF EXISTS "audit_logs_admin_select" ON public.audit_logs;
CREATE POLICY "audit_logs_admin_select" ON public.audit_logs
  FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "audit_logs_admin_insert" ON public.audit_logs;
CREATE POLICY "audit_logs_admin_insert" ON public.audit_logs
  FOR INSERT WITH CHECK (public.is_admin());

-- Bucket de Storage para documentos PDF (máximo 25 MB, solo application/pdf)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('normativa-pdfs', 'normativa-pdfs', TRUE, 26214400, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "storage_public_read_pdfs" ON storage.objects;
CREATE POLICY "storage_public_read_pdfs" ON storage.objects
  FOR SELECT USING (bucket_id = 'normativa-pdfs');

DROP POLICY IF EXISTS "storage_admin_insert_pdfs" ON storage.objects;
CREATE POLICY "storage_admin_insert_pdfs" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'normativa-pdfs' AND public.is_admin());

DROP POLICY IF EXISTS "storage_admin_delete_pdfs" ON storage.objects;
CREATE POLICY "storage_admin_delete_pdfs" ON storage.objects
  FOR DELETE USING (bucket_id = 'normativa-pdfs' AND public.is_admin());
