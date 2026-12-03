import type { NormRelationType, NormStatus, PollutantGroup, StandardNature } from '../types/normativa';

const SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
  'ₓ': 'x',
};

/**
 * Normaliza cadenas eliminando tildes, diacríticos, subíndices químicos y diferencias de mayúsculas.
 * Permite que búsquedas como "dioxido", "PM2.5", "pm25", "C6H6" o "PM₂.₅" coincidan de forma precisa.
 */
export function normalizeText(value: string): string {
  const replaced = value.replace(/[₀-₉ₓ]/g, (ch) => SUBSCRIPT_MAP[ch] ?? ch);
  return replaced
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function normalizeCompact(value: string): string {
  return normalizeText(value).replace(/[\s.,°º\-_/()]/g, '');
}

export function matchesQuery(fields: Array<string | undefined | null>, query: string): boolean {
  const q = normalizeText(query);
  if (!q) return true;
  const qCompact = normalizeCompact(query);
  return fields.some((field) => {
    if (!field) return false;
    const norm = normalizeText(field);
    if (norm.includes(q)) return true;
    if (qCompact.length >= 2 && normalizeCompact(field).includes(qCompact)) return true;
    return false;
  });
}

export function buildDocumentUrl(filePath?: string, storageUrl?: string): string | null {
  if (storageUrl) return storageUrl;
  if (!filePath) return null;
  const base = (import.meta.env.VITE_DOCS_BASE_URL as string | undefined) || '/documentos';
  const encoded = filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `${base.replace(/\/$/, '')}/${encoded}`;
}

export const NORM_STATUS_LABELS: Record<NormStatus, { label: string; tone: 'green' | 'amber' | 'red' | 'slate' | 'blue' }> = {
  vigente: { label: 'Vigente', tone: 'green' },
  vigente_modificada: { label: 'Vigente con modificatorias', tone: 'blue' },
  derogada: { label: 'Derogada / Histórica', tone: 'red' },
  referencia_tecnica: { label: 'Referencia técnica internacional', tone: 'slate' },
  en_transposicion: { label: 'En transposición', tone: 'amber' },
};

export const STANDARD_NATURE_LABELS: Record<StandardNature, { label: string; short: string; tone: 'green' | 'blue' | 'amber' | 'slate' | 'red' }> = {
  obligatorio_legal: { label: 'Estándar legalmente obligatorio', short: 'Obligatorio legal', tone: 'green' },
  valor_guia_internacional: { label: 'Valor guía internacional (OMS)', short: 'Valor guía OMS', tone: 'blue' },
  valor_recomendado: { label: 'Valor recomendado / referencia', short: 'Recomendado', tone: 'slate' },
  valor_objetivo: { label: 'Valor objetivo regulatorio', short: 'Valor objetivo', tone: 'amber' },
  limite_sectorial: { label: 'Límite sectorial de emisiones (LMP)', short: 'Límite sectorial', tone: 'green' },
  referencial_historico: { label: 'Referencial / Histórico derogado', short: 'Histórico', tone: 'red' },
  instrumento_tecnico: { label: 'Instrumento / Lineamiento técnico', short: 'Instrumento técnico', tone: 'slate' },
};

export const RELATION_LABELS: Record<NormRelationType, string> = {
  deroga: 'Deroga a',
  modifica: 'Modifica a',
  complementa: 'Complementa a',
  reglamenta: 'Reglamenta a',
  sustituye: 'Sustituye a',
};

export const POLLUTANT_GROUP_LABELS: Record<PollutantGroup, string> = {
  material_particulado: 'Material particulado',
  gases: 'Gases',
  metales: 'Metales y metaloides',
  cov: 'Compuestos orgánicos volátiles (COV)',
  inorganicos: 'Compuestos inorgánicos',
  otros: 'Otros contaminantes regulados',
};
