-- ============================================================================
-- NORMAMB — Semilla SQL base (datos verificados de ECA, LMP e Internacional)
-- Ejecutar después de 001_initial_schema.sql y 002_rls_policies.sql
-- ============================================================================

INSERT INTO public.jurisdictions (id, code, name, organism, scope, country_code, official_portal_url) VALUES
  ('peru', 'PE', 'Perú', 'Ministerio del Ambiente (MINAM)', 'nacional', 'PE', 'https://www.gob.pe/minam'),
  ('oms', 'WHO', 'OMS / WHO', 'Organización Mundial de la Salud', 'internacional', NULL, 'https://www.who.int/publications/i/item/9789240034228'),
  ('usa-epa', 'US-EPA', 'Estados Unidos / EPA', 'U.S. Environmental Protection Agency', 'internacional', 'US', 'https://www.epa.gov/criteria-air-pollutants/naaqs-table'),
  ('ue', 'EU', 'Unión Europea', 'Parlamento Europeo y Consejo de la UE', 'regional', NULL, 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32024L2881'),
  ('canada', 'CA', 'Canadá', 'Environment and Climate Change Canada', 'internacional', 'CA', 'https://www.canada.ca/en/environment-climate-change/services/environmental-indicators/air-quality.html'),
  ('unece', 'UNECE', 'CEPE / UNECE', 'Comisión Económica de la ONU para Europa', 'internacional', NULL, 'https://unece.org/environment-policy/air'),
  ('moquegua', 'PE-MOQ', 'Moquegua (Gobierno Local)', 'Municipalidad Provincial de Mariscal Nieto', 'subnacional', 'PE', 'https://www.gob.pe/munimariscalnieto')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.categories (id, slug, name, description, display_order) VALUES
  ('eca', 'eca', 'ECA', 'Estándares de Calidad Ambiental para Aire.', 1),
  ('lmp', 'lmp', 'LMP', 'Límites Máximos Permisibles de emisiones atmosféricas.', 2),
  ('protocolos', 'protocolos', 'Protocolos', 'Protocolos de monitoreo de calidad ambiental del aire.', 3),
  ('lineamientos', 'lineamientos', 'Lineamientos', 'Lineamientos técnicos de modelamiento y gestión de calidad del aire.', 4),
  ('leyes', 'leyes', 'Leyes', 'Leyes marco ambientales y de salud pública.', 5),
  ('reglamentos', 'reglamentos', 'Reglamentos y Ordenanzas', 'Reglamentos de inspección vehicular y ordenanzas municipales.', 6),
  ('resoluciones', 'resoluciones', 'Resoluciones y NTP', 'Resoluciones ministeriales, directorales y NTP INACAL.', 7),
  ('internacional', 'internacional', 'Normativa Internacional', 'Guías OMS, EPA NAAQS, Directivas UE, Canadá y UNECE.', 8)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.sectors (id, name, description, authority, source_type) VALUES
  ('mineria-metalurgia', 'Minería y Metalurgia', 'Unidades minero-metalúrgicas y fundiciones.', 'MINEM / OEFA / MINAM', 'fuentes_fijas'),
  ('hidrocarburos', 'Subsector Hidrocarburos', 'Explotación, procesamiento y refinación de petróleo.', 'MINAM / MINEM / OEFA', 'fuentes_fijas'),
  ('generacion-termoelectrica', 'Generación Termoeléctrica', 'Unidades de generación termoeléctrica >= 0,5 MW.', 'MINAM / MINEM / OEFA', 'fuentes_fijas'),
  ('cemento-cal', 'Industria de Cemento y Cal', 'Plantas de fabricación de cemento, clinker y cal.', 'MINAM / PRODUCE / OEFA', 'fuentes_fijas'),
  ('industria-pesquera', 'Industria Pesquera (Harina y Aceite)', 'Plantas de harina y aceite de pescado.', 'MINAM / PRODUCE / OEFA', 'fuentes_fijas'),
  ('transporte-automotor', 'Transporte y Parque Automotor', 'Vehículos automotores e inspección técnica CITV.', 'MINAM / MTC', 'fuentes_moviles')
ON CONFLICT (id) DO NOTHING;

-- Normas núcleo verificadas (ver src/data/normsAndRelations.ts para el catálogo completo)
INSERT INTO public.norms (id, code, official_title, short_title, category_id, jurisdiction_id, issuing_entity, publication_date, year, status, standard_nature, summary, scope, official_url) VALUES
  ('rm-315-96-em-vmm', 'R.M. N.° 315-96-EM/VMM', 'Aprueban Niveles Máximos Permisibles de elementos y compuestos presentes en emisiones gaseosas provenientes de las unidades minero-metalúrgicas', 'LMP minero-metalúrgico', 'lmp', 'peru', 'MINEM', '1996-07-19', 1996, 'vigente', 'limite_sectorial', 'LMP de SO2, partículas (100 mg/m³), Pb (25 mg/m³) y As (25 mg/m³).', 'Unidades minero-metalúrgicas.', 'https://www.gob.pe/institucion/minem/normas-legales/4703232-315-96-em-vmm'),
  ('ds-074-2001-pcm', 'D.S. N.° 074-2001-PCM', 'Reglamento de Estándares Nacionales de Calidad Ambiental del Aire', 'Primer Reglamento ECA Aire', 'eca', 'peru', 'PCM', '2001-06-24', 2001, 'derogada', 'obligatorio_legal', 'Estableció los primeros ECA nacionales de aire. Derogado en 2017.', 'Nacional (histórico).', 'https://sinia.minam.gob.pe/normas/reglamento-estandares-nacionales-calidad-ambiental-aire'),
  ('ds-003-2017-minam', 'D.S. N.° 003-2017-MINAM', 'Aprueban Estándares de Calidad Ambiental (ECA) para Aire y establecen Disposiciones Complementarias', 'ECA Aire vigentes', 'eca', 'peru', 'MINAM', '2017-06-07', 2017, 'vigente_modificada', 'obligatorio_legal', 'Establece ECA vigentes para 10 contaminantes criterio y toxicos en aire.', 'Ámbito nacional.', 'https://www.gob.pe/institucion/minam/normas-legales/3670-003-2017-minam'),
  ('ds-010-2019-minam', 'D.S. N.° 010-2019-MINAM', 'Aprueban el Protocolo Nacional de Monitoreo de la Calidad Ambiental del Aire', 'Protocolo Nacional de Monitoreo', 'protocolos', 'peru', 'MINAM', '2019-12-02', 2019, 'vigente', 'obligatorio_legal', 'Estandariza el diseño de redes, métodos y QA/QC de monitoreo del aire.', 'Ámbito nacional.', 'https://sinia.minam.gob.pe/normas/decreto-supremo-que-aprueba-protocolo-nacional-monitoreo-calidad'),
  ('ds-011-2023-minam', 'D.S. N.° 011-2023-MINAM', 'Aprueban ECA para Aire de cadmio, arsénico y cromo en material particulado PM10', 'ECA Aire Cd, As y Cr', 'eca', 'peru', 'MINAM', '2023-11-24', 2023, 'vigente', 'obligatorio_legal', 'Incorpora ECA 24h y anual para As, Cd y Cr en PM10.', 'Ámbito nacional.', 'https://www.gob.pe/institucion/minam/normas-legales'),
  ('who-aqg-2021', 'WHO AQG 2021', 'WHO Global Air Quality Guidelines (2021)', 'Guías OMS 2021', 'internacional', 'oms', 'OMS / WHO', '2021-09-22', 2021, 'referencia_tecnica', 'valor_guia_internacional', 'Valores guía sanitarios basados en evidencia científica para 6 contaminantes.', 'Global.', 'https://www.who.int/publications/i/item/9789240034228')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.norm_relations (source_norm_id, target_norm_id, relation_type, description, effective_date) VALUES
  ('ds-003-2017-minam', 'ds-074-2001-pcm', 'deroga', 'Deroga expresamente el D.S. N.° 074-2001-PCM y sus modificatorias.', '2017-06-08'),
  ('ds-011-2023-minam', 'ds-003-2017-minam', 'complementa', 'Incorpora ECA para As, Cd y Cr en PM10.', '2023-11-25'),
  ('ds-010-2019-minam', 'ds-003-2017-minam', 'complementa', 'Establece el protocolo nacional de monitoreo y activa el ECA de Mercurio Gaseoso Total.', '2019-12-03')
ON CONFLICT DO NOTHING;
