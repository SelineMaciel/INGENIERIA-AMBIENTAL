-- ============================================================================
-- NORMAMB — Esquema Relacional PostgreSQL / Supabase
-- Plataforma de Normativa Ambiental: Calidad del Aire y Emisiones Atmosféricas
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- 1. Jurisdicciones (países y organismos internacionales)
CREATE TABLE IF NOT EXISTS public.jurisdictions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  organism TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('nacional', 'internacional', 'regional', 'subnacional')),
  country_code TEXT,
  official_portal_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Categorías normativas y documentales
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Normas jurídicas y técnicas
CREATE TABLE IF NOT EXISTS public.norms (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  official_title TEXT NOT NULL,
  short_title TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES public.categories(id) ON UPDATE CASCADE,
  jurisdiction_id TEXT NOT NULL REFERENCES public.jurisdictions(id) ON UPDATE CASCADE,
  issuing_entity TEXT NOT NULL,
  publication_date DATE,
  year INT NOT NULL CHECK (year >= 1970 AND year <= 2035),
  status TEXT NOT NULL CHECK (status IN ('vigente', 'vigente_modificada', 'derogada', 'referencia_tecnica', 'en_transposicion')),
  standard_nature TEXT NOT NULL CHECK (standard_nature IN ('obligatorio_legal', 'valor_guia_internacional', 'valor_recomendado', 'limite_sectorial', 'instrumento_tecnico')),
  summary TEXT NOT NULL,
  scope TEXT NOT NULL,
  legal_notes TEXT,
  official_url TEXT NOT NULL,
  document_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Relaciones jurídicas entre normas (modificaciones, derogaciones, complementos)
CREATE TABLE IF NOT EXISTS public.norm_relations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_norm_id TEXT NOT NULL REFERENCES public.norms(id) ON DELETE CASCADE,
  target_norm_id TEXT NOT NULL REFERENCES public.norms(id) ON DELETE CASCADE,
  relation_type TEXT NOT NULL CHECK (relation_type IN ('deroga', 'modifica', 'complementa', 'reglamenta', 'sustituye')),
  description TEXT NOT NULL,
  effective_date DATE,
  UNIQUE (source_norm_id, target_norm_id, relation_type)
);

-- 5. Contaminantes atmosféricos
CREATE TABLE IF NOT EXISTS public.pollutants (
  id TEXT PRIMARY KEY,
  common_name TEXT NOT NULL,
  chemical_formula TEXT NOT NULL,
  cas_number TEXT NOT NULL,
  pollutant_group TEXT NOT NULL CHECK (pollutant_group IN ('material_particulado', 'gases', 'metales', 'cov', 'inorganicos', 'otros')),
  classification TEXT NOT NULL,
  description TEXT NOT NULL,
  emission_sources TEXT[] NOT NULL DEFAULT '{}',
  environmental_effects TEXT NOT NULL,
  toxicology_summary TEXT NOT NULL,
  toxicology_source TEXT NOT NULL,
  measurement_parameters TEXT[] NOT NULL DEFAULT '{}',
  monitoring_methods TEXT[] NOT NULL DEFAULT '{}',
  consult_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Sinónimos y alias químicos para búsqueda tolerante
CREATE TABLE IF NOT EXISTS public.pollutant_synonyms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pollutant_id TEXT NOT NULL REFERENCES public.pollutants(id) ON DELETE CASCADE,
  synonym TEXT NOT NULL,
  UNIQUE (pollutant_id, synonym)
);

-- 7. Valores normativos (ECA, Guías OMS, EPA NAAQS, UE, Canadá, históricos)
CREATE TABLE IF NOT EXISTS public.standards (
  id TEXT PRIMARY KEY,
  pollutant_id TEXT NOT NULL REFERENCES public.pollutants(id) ON DELETE CASCADE,
  jurisdiction_id TEXT NOT NULL REFERENCES public.jurisdictions(id) ON UPDATE CASCADE,
  norm_id TEXT NOT NULL REFERENCES public.norms(id) ON DELETE CASCADE,
  parameter_label TEXT NOT NULL,
  value_numeric NUMERIC(14, 4) NOT NULL,
  unit TEXT NOT NULL,
  averaging_period TEXT NOT NULL,
  period_key TEXT NOT NULL CHECK (period_key IN ('1h', '8h', '24h', 'mensual', '3m_movil', 'estacion_pico', 'anual')),
  standard_type TEXT NOT NULL CHECK (standard_type IN ('obligatorio_legal', 'valor_guia_internacional', 'valor_recomendado', 'valor_objetivo', 'limite_sectorial', 'referencial_historico')),
  evaluation_criteria TEXT NOT NULL,
  analysis_method TEXT NOT NULL,
  effective_year INT NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT TRUE,
  source_reference TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (pollutant_id, jurisdiction_id, norm_id, period_key, standard_type, value_numeric)
);

-- 8. Sectores productivos
CREATE TABLE IF NOT EXISTS public.sectors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  authority TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('fuentes_fijas', 'fuentes_moviles', 'mixto'))
);

-- 9. Límites Máximos Permisibles y Control de Emisiones Atmosféricas
CREATE TABLE IF NOT EXISTS public.emission_limits (
  id TEXT PRIMARY KEY,
  sector_id TEXT NOT NULL REFERENCES public.sectors(id) ON DELETE CASCADE,
  norm_id TEXT NOT NULL REFERENCES public.norms(id) ON DELETE CASCADE,
  pollutant_id TEXT REFERENCES public.pollutants(id) ON DELETE SET NULL,
  industrial_activity TEXT NOT NULL,
  emission_source_type TEXT NOT NULL,
  parameter_name TEXT NOT NULL,
  limit_value_display TEXT NOT NULL,
  limit_numeric NUMERIC(14, 4),
  unit TEXT NOT NULL,
  reference_conditions TEXT,
  test_method TEXT NOT NULL,
  monitoring_frequency TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Protocolos de monitoreo y lineamientos técnicos
CREATE TABLE IF NOT EXISTS public.protocols (
  id TEXT PRIMARY KEY,
  norm_id TEXT NOT NULL REFERENCES public.norms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  protocol_type TEXT NOT NULL CHECK (protocol_type IN ('protocolo_monitoreo', 'lineamiento_tecnico', 'manual_inspeccion', 'ntp')),
  entity TEXT NOT NULL,
  year INT NOT NULL,
  status TEXT NOT NULL,
  objective TEXT NOT NULL,
  scope TEXT NOT NULL,
  key_components JSONB NOT NULL DEFAULT '[]'::jsonb,
  official_url TEXT NOT NULL
);

-- 11. Repositorio documental (PDFs, archivos y metadatos obligatorios)
CREATE TABLE IF NOT EXISTS public.documents (
  id TEXT PRIMARY KEY,
  norm_id TEXT REFERENCES public.norms(id) ON DELETE SET NULL,
  category_id TEXT NOT NULL REFERENCES public.categories(id) ON UPDATE CASCADE,
  document_number TEXT NOT NULL,
  title TEXT NOT NULL,
  issuing_entity TEXT NOT NULL,
  publication_date DATE,
  year INT,
  description TEXT NOT NULL,
  validity_status TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('PDF', 'HTML', 'URL')),
  file_path TEXT,
  storage_url TEXT,
  official_source_url TEXT NOT NULL,
  file_size_mb NUMERIC(8, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Tablas puente N:M (normas-contaminantes y documentos-contaminantes)
CREATE TABLE IF NOT EXISTS public.norm_pollutants (
  norm_id TEXT NOT NULL REFERENCES public.norms(id) ON DELETE CASCADE,
  pollutant_id TEXT NOT NULL REFERENCES public.pollutants(id) ON DELETE CASCADE,
  PRIMARY KEY (norm_id, pollutant_id)
);

CREATE TABLE IF NOT EXISTS public.document_pollutants (
  document_id TEXT NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  pollutant_id TEXT NOT NULL REFERENCES public.pollutants(id) ON DELETE CASCADE,
  PRIMARY KEY (document_id, pollutant_id)
);

-- 13. Perfiles de usuarios y control de roles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('viewer', 'admin')),
  institution TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Registro de auditoría y trazabilidad administrativa
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'UPLOAD', 'ROLE_CHANGE')),
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices de consulta y rendimiento
CREATE INDEX IF NOT EXISTS idx_norms_year ON public.norms(year);
CREATE INDEX IF NOT EXISTS idx_norms_category ON public.norms(category_id);
CREATE INDEX IF NOT EXISTS idx_norms_status ON public.norms(status);
CREATE INDEX IF NOT EXISTS idx_standards_pollutant_period ON public.standards(pollutant_id, period_key);
CREATE INDEX IF NOT EXISTS idx_standards_jurisdiction ON public.standards(jurisdiction_id);
CREATE INDEX IF NOT EXISTS idx_emission_limits_sector ON public.emission_limits(sector_id);
CREATE INDEX IF NOT EXISTS idx_documents_category_year ON public.documents(category_id, year);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- Trigger genérico para actualizar updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_norms_updated_at ON public.norms;
CREATE TRIGGER trg_norms_updated_at BEFORE UPDATE ON public.norms
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_pollutants_updated_at ON public.pollutants;
CREATE TRIGGER trg_pollutants_updated_at BEFORE UPDATE ON public.pollutants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_documents_updated_at ON public.documents;
CREATE TRIGGER trg_documents_updated_at BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
