import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ExternalLink, Factory, FileText, Search } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { PdfViewerModal } from '../components/ui/PdfViewerModal';
import { usePlatform } from '../context/PlatformContext';
import type { DocumentRecord } from '../types/normativa';
import { matchesQuery, NORM_STATUS_LABELS } from '../utils/normalize';

export function EmissionsPage() {
  const { dataset } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSector = searchParams.get('sector') ?? 'all';

  const [sectorFilter, setSectorFilter] = useState<string>(initialSector);
  const [sourceTypeFilter, setSourceTypeFilter] = useState<'all' | 'fuentes_fijas' | 'fuentes_moviles'>('all');
  const [pollutantFilter, setPollutantFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  const handleSectorSelect = (secId: string) => {
    setSectorFilter(secId);
    if (secId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ sector: secId });
    }
  };

  const filteredLimits = useMemo(() => {
    return dataset.emissionLimits.filter((em) => {
      const sector = dataset.sectors.find((s) => s.id === em.sectorId);
      const norm = dataset.norms.find((n) => n.id === em.normId);
      if (sectorFilter !== 'all' && em.sectorId !== sectorFilter) return false;
      if (sourceTypeFilter !== 'all' && sector?.sourceType !== sourceTypeFilter) return false;
      if (pollutantFilter !== 'all' && em.pollutantId !== pollutantFilter) return false;

      return matchesQuery(
        [
          sector?.name,
          em.industrialActivity,
          em.emissionSourceType,
          em.parameterName,
          em.limitValueDisplay,
          em.unit,
          em.testMethod,
          em.monitoringFrequency,
          norm?.code,
          em.notes,
        ],
        query,
      );
    });
  }, [dataset.emissionLimits, dataset.sectors, dataset.norms, sectorFilter, sourceTypeFilter, pollutantFilter, query]);

  const activeSectorObj = sectorFilter !== 'all' ? dataset.sectors.find((s) => s.id === sectorFilter) : null;

  return (
    <div className="space-y-6">
      <div className="border-b border-graphite-200 pb-4">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-institutional-700 mb-1">
          Módulo 6 · Control en Fuentes Fijas y Móviles
        </div>
        <h1 className="text-2xl font-bold text-graphite-950 font-serif">
          Control de Emisiones Atmosféricas por Sector Productivo
        </h1>
        <p className="text-sm text-graphite-600 mt-1 max-w-3xl">
          Consulta las disposiciones vigentes y antecedentes históricos de Límites Máximos Permisibles (LMP) según actividad industrial, tipo de fuente emisora, parámetro regulado, método de ensayo y frecuencia de monitoreo.
        </p>
      </div>

      {/* Technical caveat banner */}
      <div className="bg-graphite-100 border-l-4 border-institutional-800 px-4 py-3 text-xs text-graphite-800 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-institutional-800 shrink-0 mt-0.5" />
        <p>
          <strong>Criterio de precisión sectorial:</strong> Cada sector productivo posee límites, condiciones de referencia (temperatura, presión, base seca y % O₂) y protocolos propios. Cuando una norma diferencia valores por capacidad instalada, tipo de combustible o categoría vehicular en anexos extensos, se remite directamente al documento oficial sin asumir valores genéricos.
        </p>
      </div>

      {/* Sector Selector Grid */}
      <section aria-label="Sectores productivos regulados" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {dataset.sectors.map((sec) => {
          const isSelected = sectorFilter === sec.id;
          const count = dataset.emissionLimits.filter((e) => e.sectorId === sec.id).length;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleSectorSelect(isSelected ? 'all' : sec.id)}
              className={`text-left p-4 border transition-colors ${
                isSelected
                  ? 'border-institutional-800 bg-institutional-50'
                  : 'border-graphite-200 bg-white hover:border-graphite-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 font-semibold text-sm text-graphite-950">
                  <Factory className="w-4 h-4 text-institutional-800" />
                  {sec.name}
                </span>
                <Badge tone={sec.sourceType === 'fuentes_fijas' ? 'green' : 'blue'}>
                  {sec.sourceType === 'fuentes_fijas' ? 'Fuentes fijas' : 'Fuentes móviles'}
                </Badge>
              </div>
              <p className="text-xs text-graphite-600 line-clamp-2">{sec.description}</p>
              <div className="mt-2 pt-2 border-t border-graphite-100 flex items-center justify-between text-[11px] text-graphite-500">
                <span>Autoridad: {sec.authority}</span>
                <span className="font-mono font-semibold text-graphite-800">{count} disp.</span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Filters bar */}
      <section className="editorial-panel p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <label className="form-label" htmlFor="em-search">Buscar actividad, parámetro, método o norma</label>
            <div className="relative">
              <Search className="w-4 h-4 text-graphite-400 absolute left-2.5 top-2.5" />
              <input
                id="em-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej. craqueo catalítico, CEMS, arsénico, horno, Tier 4, Euro 6..."
                className="form-input pl-8"
              />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="em-source">Tipo de fuente</label>
            <select
              id="em-source"
              value={sourceTypeFilter}
              onChange={(e) => setSourceTypeFilter(e.target.value as 'all' | 'fuentes_fijas' | 'fuentes_moviles')}
              className="form-input"
            >
              <option value="all">Todas las fuentes</option>
              <option value="fuentes_fijas">Fuentes fijas (chimeneas/plantas)</option>
              <option value="fuentes_moviles">Fuentes móviles (vehículos)</option>
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="em-pol">Contaminante</label>
            <select
              id="em-pol"
              value={pollutantFilter}
              onChange={(e) => setPollutantFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">Todos los parámetros</option>
              {dataset.pollutants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.chemicalFormula} — {p.commonName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Matrix table */}
      <section className="editorial-panel overflow-x-auto">
        <div className="px-4 py-2.5 bg-graphite-50 border-b border-graphite-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-graphite-800">
            {activeSectorObj ? `Disposiciones aplicables a: ${activeSectorObj.name}` : 'Matriz multisectorial de control de emisiones'}
          </span>
          <div className="flex items-center gap-3">
            {sectorFilter !== 'all' && (
              <button
                type="button"
                onClick={() => handleSectorSelect('all')}
                className="text-institutional-800 hover:underline font-medium"
              >
                Ver todos los sectores
              </button>
            )}
            <span className="font-mono text-graphite-600">{filteredLimits.length} registros</span>
          </div>
        </div>

        <table className="tech-table">
          <thead>
            <tr>
              <th>Sector y actividad industrial</th>
              <th>Fuente y parámetro</th>
              <th>LMP y unidad</th>
              <th>Condiciones de referencia y método de ensayo</th>
              <th>Frecuencia de monitoreo</th>
              <th>Norma aplicable</th>
            </tr>
          </thead>
          <tbody>
            {filteredLimits.map((em) => {
              const sec = dataset.sectors.find((s) => s.id === em.sectorId);
              const norm = dataset.norms.find((n) => n.id === em.normId);
              const doc = norm?.documentId
                ? dataset.documents.find((d) => d.id === norm.documentId) ?? null
                : null;
              return (
                <tr key={em.id}>
                  <td className="max-w-xs">
                    <div className="font-semibold text-xs text-institutional-900">{sec?.name}</div>
                    <div className="text-xs text-graphite-800 mt-0.5">{em.industrialActivity}</div>
                  </td>
                  <td className="max-w-xs">
                    <div className="font-semibold text-xs text-graphite-950">{em.parameterName}</div>
                    <div className="text-[11px] text-graphite-600 mt-0.5">{em.emissionSourceType}</div>
                    {em.pollutantId && (
                      <Link
                        to={`/contaminantes/${em.pollutantId}`}
                        className="inline-block mt-1 font-mono text-[10px] text-institutional-800 hover:underline"
                      >
                        Ver ficha del contaminante →
                      </Link>
                    )}
                  </td>
                  <td>
                    <div className="font-mono text-xs font-bold text-graphite-950">{em.limitValueDisplay}</div>
                    <div className="font-mono text-[11px] text-graphite-600 mt-0.5">{em.unit}</div>
                  </td>
                  <td className="max-w-sm text-xs text-graphite-700 space-y-1">
                    <div>
                      <strong className="text-graphite-900">Condiciones:</strong> {em.referenceConditions}
                    </div>
                    <div>
                      <strong className="text-graphite-900">Ensayo:</strong> {em.testMethod}
                    </div>
                    {em.notes && <div className="text-[11px] text-graphite-500 italic">{em.notes}</div>}
                  </td>
                  <td className="text-xs text-graphite-700 max-w-[200px]">{em.monitoringFrequency}</td>
                  <td className="whitespace-nowrap">
                    {norm && (
                      <div className="space-y-1.5">
                        <Link
                          to={`/linea-tiempo?norm=${encodeURIComponent(norm.id)}`}
                          className="font-mono text-xs font-semibold text-institutional-800 hover:underline block"
                        >
                          {norm.code}
                        </Link>
                        <Badge tone={NORM_STATUS_LABELS[norm.status].tone}>
                          {NORM_STATUS_LABELS[norm.status].label}
                        </Badge>
                        <div className="flex items-center gap-1.5 pt-1">
                          {doc && (
                            <button
                              type="button"
                              onClick={() => setPreviewDoc(doc)}
                              className="btn-secondary py-0.5 px-2 text-[11px]"
                            >
                              <FileText className="w-3 h-3" /> PDF
                            </button>
                          )}
                          <a
                            href={norm.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary py-0.5 px-2 text-[11px]"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <PdfViewerModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
