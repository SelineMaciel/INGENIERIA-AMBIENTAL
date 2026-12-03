export type JurisdictionScope = 'nacional' | 'internacional' | 'regional' | 'subnacional';

export type NormStatus =
  | 'vigente'
  | 'vigente_modificada'
  | 'derogada'
  | 'referencia_tecnica'
  | 'en_transposicion';

export type StandardNature =
  | 'obligatorio_legal'
  | 'valor_guia_internacional'
  | 'valor_recomendado'
  | 'valor_objetivo'
  | 'limite_sectorial'
  | 'referencial_historico'
  | 'instrumento_tecnico';

export type NormRelationType = 'deroga' | 'modifica' | 'complementa' | 'reglamenta' | 'sustituye';

export type PollutantGroup =
  | 'material_particulado'
  | 'gases'
  | 'metales'
  | 'cov'
  | 'inorganicos'
  | 'otros';

export type PeriodKey = '1h' | '8h' | '24h' | 'mensual' | '3m_movil' | 'estacion_pico' | 'anual';

export interface Jurisdiction {
  id: string;
  code: string;
  name: string;
  organism: string;
  scope: JurisdictionScope;
  countryCode?: string;
  officialPortalUrl: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  displayOrder: number;
}

export interface NormRelation {
  id: string;
  sourceNormId: string;
  targetNormId: string;
  relationType: NormRelationType;
  description: string;
  effectiveDate?: string;
}

export interface NormRecord {
  id: string;
  code: string;
  officialTitle: string;
  shortTitle: string;
  categoryId: string;
  jurisdictionId: string;
  issuingEntity: string;
  publicationDate: string; // YYYY-MM-DD or YYYY
  year: number;
  status: NormStatus;
  standardNature: StandardNature;
  summary: string;
  scope: string;
  legalNotes?: string;
  officialUrl: string;
  documentId?: string;
  pollutantIds: string[];
}

export interface Pollutant {
  id: string;
  commonName: string;
  chemicalFormula: string;
  casNumber: string;
  synonyms: string[];
  group: PollutantGroup;
  classification: string;
  description: string;
  emissionSources: string[];
  environmentalEffects: string;
  toxicologySummary: string;
  toxicologySource: string;
  measurementParameters: string[];
  monitoringMethods: string[];
  protocolIds: string[];
  consultCount: number;
}

export interface NormativeStandard {
  id: string;
  pollutantId: string;
  jurisdictionId: string;
  normId: string;
  parameterLabel: string;
  value: number;
  unit: string;
  averagingPeriod: string;
  periodKey: PeriodKey;
  standardType: StandardNature;
  evaluationCriteria: string;
  analysisMethod: string;
  effectiveYear: number;
  isCurrent: boolean;
  sourceReference: string;
  notes?: string;
}

export interface Sector {
  id: string;
  name: string;
  description: string;
  authority: string;
  sourceType: 'fuentes_fijas' | 'fuentes_moviles' | 'mixto';
}

export interface EmissionLimit {
  id: string;
  sectorId: string;
  normId: string;
  pollutantId?: string;
  industrialActivity: string;
  emissionSourceType: string;
  parameterName: string;
  limitValueDisplay: string;
  limitNumeric?: number;
  unit: string;
  referenceConditions: string;
  testMethod: string;
  monitoringFrequency: string;
  notes?: string;
}

export interface MonitoringProtocol {
  id: string;
  normId: string;
  title: string;
  protocolType: 'protocolo_monitoreo' | 'lineamiento_tecnico' | 'manual_inspeccion' | 'ntp';
  entity: string;
  year: number;
  status: NormStatus;
  objective: string;
  scope: string;
  keyComponents: { title: string; description: string }[];
  officialUrl: string;
  documentId?: string;
}

export interface DocumentRecord {
  id: string;
  normId?: string;
  categoryId: string;
  documentNumber: string;
  title: string;
  issuingEntity: string;
  publicationDate?: string;
  year?: number;
  description: string;
  validityStatus: NormStatus;
  validityLabel: string;
  fileType: 'PDF' | 'HTML' | 'URL';
  /** Ruta relativa dentro de PAGINA WEB/, servida en /documentos/<filePath> */
  filePath?: string;
  storageUrl?: string;
  officialSourceUrl: string;
  fileSizeMb?: number;
  pollutantIds: string[];
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'UPLOAD' | 'ROLE_CHANGE';
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface AdminUserProfile {
  id: string;
  email: string;
  fullName: string;
  role: 'viewer' | 'admin';
  institution: string;
  createdAt: string;
}

export interface GlobalSearchResult {
  id: string;
  type: 'norma' | 'contaminante' | 'protocolo' | 'documento' | 'sector';
  title: string;
  subtitle: string;
  description: string;
  route: string;
  badge?: string;
}

export interface NormambDataset {
  jurisdictions: Jurisdiction[];
  categories: Category[];
  norms: NormRecord[];
  relations: NormRelation[];
  pollutants: Pollutant[];
  standards: NormativeStandard[];
  sectors: Sector[];
  emissionLimits: EmissionLimit[];
  protocols: MonitoringProtocol[];
  documents: DocumentRecord[];
}
