import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, ExternalLink, FileText } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { PdfViewerModal } from '../components/ui/PdfViewerModal';
import { usePlatform } from '../context/PlatformContext';
import type { DocumentRecord } from '../types/normativa';
import {
  NORM_STATUS_LABELS,
  POLLUTANT_GROUP_LABELS,
  STANDARD_NATURE_LABELS,
} from '../utils/normalize';

export function PollutantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { dataset, incrementPollutantConsult } = usePlatform();
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  const pollutant = useMemo(
    () => dataset.pollutants.find((p) => p.id === id) ?? null,
    [dataset.pollutants, id],
  );

  useEffect(() => {
    if (id && pollutant) {
      incrementPollutantConsult(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!pollutant) {
    return (
      <div className="editorial-panel p-6 space-y-3">
        <h1 className="text-lg font-semibold text-graphite-900">Contaminante no encontrado</h1>
        <p className="text-sm text-graphite-600">El identificador solicitado no existe en el catálogo normativo.</p>
        <Link to="/contaminantes" className="btn-secondary text-xs">
          <ArrowLeft className="w-3.5 h-3.5" /> Volver al explorador de contaminantes
        </Link>
      </div>
    );
  }

  const peruStandards = dataset.standards.filter(
    (s) => s.pollutantId === pollutant.id && s.jurisdictionId === 'peru',
  );
  const internationalStandards = dataset.standards.filter(
    (s) => s.pollutantId === pollutant.id && s.jurisdictionId !== 'peru',
  );
  const relatedEmissions = dataset.emissionLimits.filter((e) => e.pollutantId === pollutant.id);
  const relatedNationalNorms = dataset.norms.filter(
    (n) => n.pollutantIds.includes(pollutant.id) && (n.jurisdictionId === 'peru' || n.jurisdictionId === 'moquegua'),
  );
  const relatedProtocols = dataset.protocols.filter((pr) => pollutant.protocolIds.includes(pr.id));
  const relatedDocs = dataset.documents.filter((d) => d.pollutantIds.includes(pollutant.id));

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Top actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/contaminantes" className="inline-flex items-center gap-1.5 text-xs font-semibold text-institutional-800 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver al explorador de contaminantes
        </Link>
        <Link to="/comparador" className="btn-secondary text-xs">
          <BarChart3 className="w-3.5 h-3.5" />
          Comparar en módulo gráfico
        </Link>
      </div>

      {/* Technical Header — Sections 1, 2, 3, 5 */}
      <header className="editorial-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="font-mono text-sm font-bold bg-institutional-800 text-white px-2.5 py-0.5">
            {pollutant.chemicalFormula}
          </span>
          <Badge tone="slate">{POLLUTANT_GROUP_LABELS[pollutant.group]}</Badge>
          <span className="font-mono text-xs text-graphite-600 border border-graphite-200 px-2 py-0.5 bg-graphite-50">
            CAS: {pollutant.casNumber}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-graphite-950 font-serif">
          {pollutant.commonName}
        </h1>
        <p className="text-xs text-graphite-600 mt-1">
          <strong>Clasificación:</strong> {pollutant.classification}
        </p>
        <p className="text-xs text-graphite-600 mt-1">
          <strong>Sinónimos registrados:</strong> {pollutant.synonyms.join(' · ')}
        </p>
      </header>

      {/* Sections 4, 6, 7, 8 — Technical & Toxicological Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="editorial-panel p-5 space-y-4">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-institutional-800 mb-1">
              Descripción general
            </h2>
            <p className="text-sm text-graphite-800 leading-relaxed">{pollutant.description}</p>
          </div>
          <div className="border-t border-graphite-200 pt-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-institutional-800 mb-1.5">
              Principales fuentes de emisión
            </h2>
            <ul className="list-disc pl-5 text-sm text-graphite-800 space-y-1">
              {pollutant.emissionSources.map((src) => (
                <li key={src}>{src}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="editorial-panel p-5 space-y-4">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-institutional-800 mb-1">
              Efectos ambientales
            </h2>
            <p className="text-sm text-graphite-800 leading-relaxed">{pollutant.environmentalEffects}</p>
          </div>
          <div className="border-t border-graphite-200 pt-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-institutional-800 mb-1">
              Información toxicológica y efectos en salud
            </h2>
            <p className="text-sm text-graphite-800 leading-relaxed">{pollutant.toxicologySummary}</p>
            <p className="text-[11px] text-graphite-500 mt-2 font-mono">
              Respaldo científico: {pollutant.toxicologySource}
            </p>
          </div>
        </section>
      </div>

      {/* Sections 9 & 15 — Parameters & Monitoring Methods */}
      <section className="editorial-panel p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-institutional-800 mb-2">
            Parámetros de medición
          </h2>
          <ul className="list-disc pl-5 text-sm text-graphite-800 space-y-1">
            {pollutant.measurementParameters.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-institutional-800 mb-2">
            Métodos de medición y ensayo
          </h2>
          <ul className="list-disc pl-5 text-sm text-graphite-800 space-y-1">
            {pollutant.monitoringMethods.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 10 — ECA Aplicables (Perú) */}
      <section className="editorial-panel p-5">
        <div className="editorial-section-header">
          <div>
            <h2 className="text-base font-semibold text-graphite-900">
              Estándares de Calidad Ambiental (ECA) aplicables en el Perú
            </h2>
            <p className="text-xs text-graphite-500">Incluye valores vigentes y antecedentes históricos verificados</p>
          </div>
        </div>
        {peruStandards.length === 0 ? (
          <p className="text-sm text-graphite-600">No se registran valores ECA directos para este parámetro.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="tech-table">
              <thead>
                <tr>
                  <th>Norma</th>
                  <th>Estado</th>
                  <th>Periodo</th>
                  <th className="text-right">Valor</th>
                  <th>Criterio de evaluación</th>
                  <th>Método de análisis</th>
                </tr>
              </thead>
              <tbody>
                {peruStandards.map((s) => {
                  const norm = dataset.norms.find((n) => n.id === s.normId);
                  return (
                    <tr key={s.id}>
                      <td className="font-mono text-xs font-semibold text-institutional-900">
                        {norm?.code ?? s.normId}
                      </td>
                      <td>
                        <Badge tone={s.isCurrent ? 'green' : 'red'}>
                          {s.isCurrent ? 'Vigente' : 'Histórico / Derogado'}
                        </Badge>
                      </td>
                      <td className="text-xs">{s.averagingPeriod}</td>
                      <td className="text-right font-mono font-bold tabular-nums whitespace-nowrap">
                        {s.value} {s.unit}
                      </td>
                      <td className="text-xs text-graphite-700">{s.evaluationCriteria}</td>
                      <td className="text-xs text-graphite-600">{s.analysisMethod}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section 11 — LMP Aplicables */}
      <section className="editorial-panel p-5">
        <div className="editorial-section-header">
          <div>
            <h2 className="text-base font-semibold text-graphite-900">
              Límites Máximos Permisibles (LMP) sectoriales vinculados
            </h2>
            <p className="text-xs text-graphite-500">Control de emisiones en fuente fija o móvil</p>
          </div>
          <Link to="/emisiones" className="text-xs font-semibold text-institutional-800 hover:underline">
            Ir a Control de Emisiones
          </Link>
        </div>
        {relatedEmissions.length === 0 ? (
          <p className="text-sm text-graphite-600">
            No existen LMP sectoriales numéricos específicos cargados para este parámetro en el catálogo actual (consultar anexos sectoriales en el repositorio).
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="tech-table">
              <thead>
                <tr>
                  <th>Sector</th>
                  <th>Actividad / Fuente</th>
                  <th>Valor LMP</th>
                  <th>Unidad</th>
                  <th>Norma</th>
                </tr>
              </thead>
              <tbody>
                {relatedEmissions.map((em) => {
                  const sec = dataset.sectors.find((x) => x.id === em.sectorId);
                  const norm = dataset.norms.find((x) => x.id === em.normId);
                  return (
                    <tr key={em.id}>
                      <td className="font-semibold text-xs">{sec?.name}</td>
                      <td className="text-xs">{em.industrialActivity}</td>
                      <td className="font-mono text-xs font-semibold">{em.limitValueDisplay}</td>
                      <td className="font-mono text-xs">{em.unit}</td>
                      <td className="font-mono text-xs text-institutional-800">{norm?.code}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section 13 — International Standards */}
      <section className="editorial-panel p-5">
        <div className="editorial-section-header">
          <div>
            <h2 className="text-base font-semibold text-graphite-900">
              Estándares y guías internacionales de referencia
            </h2>
            <p className="text-xs text-graphite-500">OMS (2021), US EPA (NAAQS) y Unión Europea (Directiva 2008/50/CE)</p>
          </div>
        </div>
        {internationalStandards.length === 0 ? (
          <p className="text-sm text-graphite-600">
            No existen valores numéricos internacionales en el módulo comparativo actual para este contaminante.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="tech-table">
              <thead>
                <tr>
                  <th>Jurisdicción / Organismo</th>
                  <th>Naturaleza</th>
                  <th>Periodo</th>
                  <th className="text-right">Valor</th>
                  <th>Criterio y fuente</th>
                </tr>
              </thead>
              <tbody>
                {internationalStandards.map((s) => {
                  const jur = dataset.jurisdictions.find((j) => j.id === s.jurisdictionId);
                  const nat = STANDARD_NATURE_LABELS[s.standardType];
                  return (
                    <tr key={s.id}>
                      <td className="font-semibold text-xs">
                        {jur?.name} ({s.effectiveYear})
                      </td>
                      <td>
                        <Badge tone={nat.tone}>{nat.short}</Badge>
                      </td>
                      <td className="text-xs">{s.averagingPeriod}</td>
                      <td className="text-right font-mono font-bold tabular-nums whitespace-nowrap">
                        {s.value} {s.unit}
                      </td>
                      <td className="text-xs text-graphite-600">
                        <div>{s.evaluationCriteria}</div>
                        <div className="text-[11px] text-graphite-500">{s.sourceReference}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Sections 12 & 14 — National Norms & Protocols */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="editorial-panel p-5">
          <h2 className="text-base font-semibold text-graphite-900 border-b border-graphite-200 pb-2 mb-3">
            Normas nacionales relacionadas ({relatedNationalNorms.length})
          </h2>
          <ul className="divide-y divide-graphite-100 text-xs">
            {relatedNationalNorms.map((n) => (
              <li key={n.id} className="py-2.5 flex items-start justify-between gap-3">
                <div>
                  <Link
                    to={`/linea-tiempo?norm=${encodeURIComponent(n.id)}`}
                    className="font-mono font-semibold text-institutional-800 hover:underline"
                  >
                    {n.code} ({n.year})
                  </Link>
                  <div className="text-graphite-700 mt-0.5">{n.shortTitle}</div>
                </div>
                <Badge tone={NORM_STATUS_LABELS[n.status].tone}>{NORM_STATUS_LABELS[n.status].label}</Badge>
              </li>
            ))}
          </ul>
        </section>

        <section className="editorial-panel p-5">
          <h2 className="text-base font-semibold text-graphite-900 border-b border-graphite-200 pb-2 mb-3">
            Protocolos y lineamientos de monitoreo ({relatedProtocols.length})
          </h2>
          {relatedProtocols.length === 0 ? (
            <p className="text-xs text-graphite-600">Consultar el Protocolo Nacional D.S. N.° 010-2019-MINAM.</p>
          ) : (
            <ul className="divide-y divide-graphite-100 text-xs">
              {relatedProtocols.map((pr) => (
                <li key={pr.id} className="py-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-graphite-900">{pr.title}</span>
                    <Badge tone={NORM_STATUS_LABELS[pr.status].tone}>{pr.year}</Badge>
                  </div>
                  <p className="text-graphite-600">{pr.objective}</p>
                  <a
                    href={pr.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-institutional-800 hover:underline font-medium"
                  >
                    Fuente oficial <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Section 16 — Related PDF Documents */}
      <section className="editorial-panel p-5">
        <h2 className="text-base font-semibold text-graphite-900 border-b border-graphite-200 pb-2 mb-3">
          Documentos oficiales y PDFs relacionados ({relatedDocs.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {relatedDocs.map((doc) => (
            <div key={doc.id} className="border border-graphite-200 p-3 flex items-start justify-between gap-3 bg-graphite-50/40">
              <div className="min-w-0">
                <div className="font-mono text-xs font-semibold text-institutional-900">{doc.documentNumber}</div>
                <div className="text-xs font-medium text-graphite-900 mt-0.5">{doc.title}</div>
                <div className="text-[11px] text-graphite-500 mt-0.5">
                  {doc.issuingEntity} {doc.year ? `· ${doc.year}` : ''} {doc.fileSizeMb ? `· ${doc.fileSizeMb} MB` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(doc)}
                className="btn-secondary text-xs py-1 px-2.5 shrink-0"
              >
                <FileText className="w-3.5 h-3.5" />
                Ver {doc.fileType}
              </button>
            </div>
          ))}
        </div>
      </section>

      <PdfViewerModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
