import type { GlobalSearchResult, NormambDataset } from '../types/normativa';
import { matchesQuery, NORM_STATUS_LABELS, POLLUTANT_GROUP_LABELS } from '../utils/normalize';

export function executeGlobalSearch(dataset: NormambDataset, query: string): GlobalSearchResult[] {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const results: GlobalSearchResult[] = [];

  for (const p of dataset.pollutants) {
    const relatedNormCodes = dataset.norms
      .filter((n) => n.pollutantIds.includes(p.id))
      .map((n) => n.code);
    if (
      matchesQuery(
        [
          p.commonName,
          p.chemicalFormula,
          p.casNumber,
          p.classification,
          p.description,
          ...p.synonyms,
          ...p.emissionSources,
          ...relatedNormCodes,
        ],
        trimmed,
      )
    ) {
      results.push({
        id: `pollutant-${p.id}`,
        type: 'contaminante',
        title: `${p.commonName} (${p.chemicalFormula})`,
        subtitle: `CAS: ${p.casNumber} · ${POLLUTANT_GROUP_LABELS[p.group]}`,
        description: p.description,
        route: `/contaminantes/${p.id}`,
        badge: p.chemicalFormula,
      });
    }
  }

  for (const n of dataset.norms) {
    const cat = dataset.categories.find((c) => c.id === n.categoryId)?.name ?? n.categoryId;
    if (
      matchesQuery([n.code, n.officialTitle, n.shortTitle, n.issuingEntity, n.summary, n.scope, String(n.year), cat], trimmed)
    ) {
      results.push({
        id: `norm-${n.id}`,
        type: 'norma',
        title: `${n.code} — ${n.shortTitle}`,
        subtitle: `${n.issuingEntity} · ${n.year} · ${cat}`,
        description: n.summary,
        route: `/linea-tiempo?norm=${encodeURIComponent(n.id)}`,
        badge: NORM_STATUS_LABELS[n.status].label,
      });
    }
  }

  for (const prot of dataset.protocols) {
    if (matchesQuery([prot.title, prot.entity, prot.objective, prot.scope, String(prot.year)], trimmed)) {
      results.push({
        id: `protocol-${prot.id}`,
        type: 'protocolo',
        title: prot.title,
        subtitle: `${prot.entity} · ${prot.year}`,
        description: prot.objective,
        route: `/repositorio?q=${encodeURIComponent(prot.title)}`,
        badge: 'Protocolo / Lineamiento',
      });
    }
  }

  for (const doc of dataset.documents) {
    if (matchesQuery([doc.documentNumber, doc.title, doc.issuingEntity, doc.description, doc.validityLabel], trimmed)) {
      results.push({
        id: `doc-${doc.id}`,
        type: 'documento',
        title: `${doc.documentNumber} — ${doc.title}`,
        subtitle: `${doc.issuingEntity} · ${doc.year ?? 'Sin año'} · ${doc.fileType}`,
        description: doc.description,
        route: `/repositorio?doc=${encodeURIComponent(doc.id)}`,
        badge: doc.fileType,
      });
    }
  }

  for (const sec of dataset.sectors) {
    const limits = dataset.emissionLimits.filter((e) => e.sectorId === sec.id);
    if (
      matchesQuery(
        [sec.name, sec.description, sec.authority, ...limits.map((l) => `${l.industrialActivity} ${l.parameterName}`)],
        trimmed,
      )
    ) {
      results.push({
        id: `sector-${sec.id}`,
        type: 'sector',
        title: sec.name,
        subtitle: `Autoridad: ${sec.authority}`,
        description: sec.description,
        route: `/emisiones?sector=${encodeURIComponent(sec.id)}`,
        badge: 'Control de emisiones',
      });
    }
  }

  return results.slice(0, 30);
}
