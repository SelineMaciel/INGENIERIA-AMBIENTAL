import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { usePlatform } from '../context/PlatformContext';
import type { PollutantGroup } from '../types/normativa';
import { matchesQuery, POLLUTANT_GROUP_LABELS } from '../utils/normalize';

const GROUP_FILTERS: Array<{ id: 'all' | PollutantGroup; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'material_particulado', label: 'Material particulado' },
  { id: 'gases', label: 'Gases' },
  { id: 'metales', label: 'Metales' },
  { id: 'cov', label: 'Compuestos orgánicos volátiles' },
  { id: 'inorganicos', label: 'Compuestos inorgánicos' },
  { id: 'otros', label: 'Otros' },
];

export function PollutantsPage() {
  const { dataset } = usePlatform();
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'all' | PollutantGroup>('all');
  const [normFilter, setNormFilter] = useState<string>('all');

  const filteredPollutants = useMemo(() => {
    return dataset.pollutants.filter((p) => {
      if (groupFilter !== 'all' && p.group !== groupFilter) return false;
      const relatedNorms = dataset.norms.filter((n) => n.pollutantIds.includes(p.id));
      if (normFilter !== 'all' && !relatedNorms.some((n) => n.id === normFilter)) return false;

      return matchesQuery(
        [
          p.commonName,
          p.chemicalFormula,
          p.casNumber,
          p.classification,
          p.description,
          ...p.synonyms,
          ...p.emissionSources,
          ...relatedNorms.map((n) => `${n.code} ${n.shortTitle}`),
        ],
        query,
      );
    });
  }, [dataset.pollutants, dataset.norms, groupFilter, normFilter, query]);

  return (
    <div className="space-y-6">
      <div className="border-b border-graphite-200 pb-4">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-institutional-700 mb-1">
          Módulo 4 · Explorador Técnico Central
        </div>
        <h1 className="text-2xl font-bold text-graphite-950 font-serif">
          Explorador y Buscador de Contaminantes Atmosféricos
        </h1>
        <p className="text-sm text-graphite-600 mt-1 max-w-3xl">
          Consulta por nombre común, fórmula química, código CAS, sinónimos, fuente de emisión o norma aplicable. Cada ficha centraliza los ECA, LMP, estándares internacionales, métodos de ensayo, toxicología y PDFs vinculados.
        </p>
      </div>

      {/* Search & filters */}
      <section className="editorial-panel p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label className="form-label" htmlFor="pol-search">
              Búsqueda avanzada (nombre, fórmula, CAS, sinónimo, fuente o norma)
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-graphite-400 absolute left-2.5 top-2.5" />
              <input
                id="pol-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej. PM2.5, 7446-09-5, anhídrido sulfuroso, fundición, C6H6, D.S. 011-2023..."
                className="form-input pl-8"
              />
            </div>
          </div>
          <div>
            <label className="form-label" htmlFor="pol-norm">Filtrar por norma relacionada</label>
            <select
              id="pol-norm"
              value={normFilter}
              onChange={(e) => setNormFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">Todas las normas</option>
              {dataset.norms
                .filter((n) => n.pollutantIds.length > 0)
                .map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.code} ({n.year})
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-graphite-100">
          <div className="flex flex-wrap gap-1.5">
            {GROUP_FILTERS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroupFilter(g.id)}
                className={`px-3 py-1 text-xs font-medium border transition-colors ${
                  groupFilter === g.id
                    ? 'bg-institutional-800 text-white border-institutional-900'
                    : 'bg-white text-graphite-700 border-graphite-300 hover:bg-graphite-50'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs text-graphite-600">
            {filteredPollutants.length} de {dataset.pollutants.length} contaminantes
          </span>
        </div>
      </section>

      {/* Structured directory table */}
      <section className="editorial-panel overflow-x-auto">
        {filteredPollutants.length === 0 ? (
          <div className="p-8 text-center text-sm text-graphite-600">
            No se encontraron contaminantes para los criterios indicados.
          </div>
        ) : (
          <table className="tech-table">
            <thead>
              <tr>
                <th>Fórmula</th>
                <th>Contaminante y sinónimos</th>
                <th>Código CAS</th>
                <th>Categoría</th>
                <th>ECA Perú vigente</th>
                <th>Normas / PDFs</th>
                <th className="text-right">Ficha técnica</th>
              </tr>
            </thead>
            <tbody>
              {filteredPollutants.map((p) => {
                const peEca = dataset.standards.filter(
                  (s) => s.pollutantId === p.id && s.jurisdictionId === 'peru' && s.isCurrent,
                );
                const normCount = dataset.norms.filter((n) => n.pollutantIds.includes(p.id)).length;
                const docCount = dataset.documents.filter((d) => d.pollutantIds.includes(p.id)).length;
                return (
                  <tr key={p.id}>
                    <td>
                      <span className="font-mono text-xs font-bold bg-institutional-50 text-institutional-900 border border-institutional-600/30 px-2 py-0.5 inline-block">
                        {p.chemicalFormula}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/contaminantes/${p.id}`}
                        className="font-semibold text-graphite-950 hover:text-institutional-800 hover:underline block"
                      >
                        {p.commonName}
                      </Link>
                      <span className="text-[11px] text-graphite-500">
                        {p.synonyms.slice(0, 3).join(', ')}
                      </span>
                    </td>
                    <td className="font-mono text-xs text-graphite-700 whitespace-nowrap">{p.casNumber}</td>
                    <td>
                      <Badge tone="slate">{POLLUTANT_GROUP_LABELS[p.group]}</Badge>
                    </td>
                    <td className="text-xs font-mono">
                      {peEca.length > 0 ? (
                        <div className="space-y-0.5">
                          {peEca.map((s) => (
                            <div key={s.id}>
                              <span className="text-graphite-500">{s.averagingPeriod}:</span>{' '}
                              <strong className="text-graphite-950">
                                {s.value} {s.unit}
                              </strong>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-graphite-500">Sin ECA directo</span>
                      )}
                    </td>
                    <td className="text-xs text-graphite-600 whitespace-nowrap">
                      {normCount} normas · {docCount} docs
                    </td>
                    <td className="text-right whitespace-nowrap">
                      <Link
                        to={`/contaminantes/${p.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-institutional-800 hover:underline"
                      >
                        Abrir ficha <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
