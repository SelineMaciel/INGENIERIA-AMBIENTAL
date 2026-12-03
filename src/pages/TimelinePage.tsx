import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  FileText,
  GitBranch,
  Search,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { PdfViewerModal } from '../components/ui/PdfViewerModal';
import { usePlatform } from '../context/PlatformContext';
import type { DocumentRecord, NormRecord, NormStatus } from '../types/normativa';
import {
  matchesQuery,
  NORM_STATUS_LABELS,
  RELATION_LABELS,
  STANDARD_NATURE_LABELS,
} from '../utils/normalize';

export function TimelinePage() {
  const { dataset } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedIdParam = searchParams.get('norm');

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [scopeFilter, setScopeFilter] = useState<'peru' | 'all'>('peru');
  const [onlyWithRelations, setOnlyWithRelations] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  const yearsAvailable = useMemo(() => {
    const ys = Array.from(new Set(dataset.norms.map((n) => n.year))).sort((a, b) => a - b);
    return ys;
  }, [dataset.norms]);

  const filteredNorms = useMemo(() => {
    return dataset.norms
      .filter((n) => {
        if (scopeFilter === 'peru' && n.jurisdictionId !== 'peru' && n.jurisdictionId !== 'moquegua') {
          return false;
        }
        if (categoryFilter !== 'all' && n.categoryId !== categoryFilter) return false;
        if (statusFilter !== 'all' && n.status !== statusFilter) return false;
        if (yearFilter !== 'all' && String(n.year) !== yearFilter) return false;
        if (onlyWithRelations) {
          const hasRel = dataset.relations.some(
            (r) => r.sourceNormId === n.id || r.targetNormId === n.id,
          );
          if (!hasRel) return false;
        }
        return matchesQuery(
          [n.code, n.officialTitle, n.shortTitle, n.issuingEntity, n.summary, n.scope, String(n.year)],
          query,
        );
      })
      .sort((a, b) => a.year - b.year || a.publicationDate.localeCompare(b.publicationDate));
  }, [dataset.norms, dataset.relations, scopeFilter, categoryFilter, statusFilter, yearFilter, onlyWithRelations, query]);

  const selectedNorm: NormRecord | null = useMemo(() => {
    if (selectedIdParam) {
      const found = dataset.norms.find((n) => n.id === selectedIdParam);
      if (found) return found;
    }
    return filteredNorms[filteredNorms.length - 1] ?? filteredNorms[0] ?? null;
  }, [selectedIdParam, dataset.norms, filteredNorms]);

  const selectNorm = (normId: string) => {
    setSearchParams({ norm: normId });
  };

  const getRelationsFor = (normId: string) => {
    const outgoing = dataset.relations
      .filter((r) => r.sourceNormId === normId)
      .map((r) => ({ ...r, other: dataset.norms.find((n) => n.id === r.targetNormId) }));
    const incoming = dataset.relations
      .filter((r) => r.targetNormId === normId)
      .map((r) => ({ ...r, other: dataset.norms.find((n) => n.id === r.sourceNormId) }));
    return { outgoing, incoming };
  };

  const selectedRelations = selectedNorm ? getRelationsFor(selectedNorm.id) : { outgoing: [], incoming: [] };
  const selectedDocument = selectedNorm?.documentId
    ? dataset.documents.find((d) => d.id === selectedNorm.documentId) ?? null
    : null;

  return (
    <div className="space-y-6">
      <div className="border-b border-graphite-200 pb-4">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-institutional-700 mb-1">
          Módulo 2 · Trazabilidad Jurídica y Técnica
        </div>
        <h1 className="text-2xl font-bold text-graphite-950 font-serif">
          Línea de Tiempo Normativa (1996–2026)
        </h1>
        <p className="text-sm text-graphite-600 mt-1 max-w-3xl">
          Evolución cronológica de la regulación peruana sobre emisiones atmosféricas y calidad del aire, con estado de vigencia verificado, relaciones de modificación o derogación entre normas y acceso directo al documento oficial.
        </p>
      </div>

      {/* Filter bar */}
      <section className="editorial-panel p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <label className="form-label" htmlFor="tl-search">Buscar disposición</label>
            <div className="relative">
              <Search className="w-4 h-4 text-graphite-400 absolute left-2.5 top-2.5" />
              <input
                id="tl-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ej. 003-2017, 315-96, cemento, vehículos, monitoreo..."
                className="form-input pl-8"
              />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="tl-cat">Categoría</label>
            <select
              id="tl-cat"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">Todas las categorías</option>
              {dataset.categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="tl-status">Estado de vigencia</label>
            <select
              id="tl-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">Todos los estados</option>
              {(Object.keys(NORM_STATUS_LABELS) as NormStatus[]).map((st) => (
                <option key={st} value={st}>{NORM_STATUS_LABELS[st].label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="tl-year">Año</label>
            <select
              id="tl-year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">1996 – 2026 (Todos)</option>
              {yearsAvailable.map((y) => (
                <option key={y} value={String(y)}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-graphite-100 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex border border-graphite-300">
              <button
                type="button"
                onClick={() => setScopeFilter('peru')}
                className={`px-3 py-1 font-medium ${scopeFilter === 'peru' ? 'bg-institutional-800 text-white' : 'bg-white text-graphite-700'}`}
              >
                Marco Peruano (1996–2026)
              </button>
              <button
                type="button"
                onClick={() => setScopeFilter('all')}
                className={`px-3 py-1 font-medium ${scopeFilter === 'all' ? 'bg-institutional-800 text-white' : 'bg-white text-graphite-700'}`}
              >
                Incluir hitos internacionales
              </button>
            </div>
            <label className="inline-flex items-center gap-2 text-graphite-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWithRelations}
                onChange={(e) => setOnlyWithRelations(e.target.checked)}
                className="accent-institutional-800"
              />
              Solo normas con modificaciones o derogaciones vinculadas
            </label>
          </div>
          <span className="font-mono text-graphite-600">{filteredNorms.length} disposiciones mostradas</span>
        </div>
      </section>

      {/* Main split: Chronological Spine + Technical Detail Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chronological list */}
        <section className="lg:col-span-7 editorial-panel p-4 sm:p-5">
          {filteredNorms.length === 0 ? (
            <div className="py-10 text-center text-sm text-graphite-600">
              No se encontraron normas con los filtros seleccionados.
            </div>
          ) : (
            <ol className="relative border-l-2 border-graphite-200 ml-3 space-y-4">
              {filteredNorms.map((norm) => {
                const isSelected = selectedNorm?.id === norm.id;
                const statusInfo = NORM_STATUS_LABELS[norm.status];
                const catName = dataset.categories.find((c) => c.id === norm.categoryId)?.name ?? norm.categoryId;
                const rels = getRelationsFor(norm.id);
                const relCount = rels.outgoing.length + rels.incoming.length;

                return (
                  <li key={norm.id} className="ml-5 relative">
                    <span
                      className={`absolute -left-[27px] top-2 w-3 h-3 border-2 ${
                        norm.status === 'derogada'
                          ? 'bg-red-100 border-red-700'
                          : isSelected
                          ? 'bg-institutional-800 border-institutional-950'
                          : 'bg-white border-institutional-700'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => selectNorm(norm.id)}
                      className={`w-full text-left p-3.5 border transition-colors ${
                        isSelected
                          ? 'border-institutional-800 bg-institutional-50/70'
                          : 'border-graphite-200 bg-white hover:border-graphite-400'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold bg-graphite-900 text-white px-1.5 py-0.5 tabular-nums">
                            {norm.year}
                          </span>
                          <span className="font-mono text-xs font-semibold text-institutional-900">
                            {norm.code}
                          </span>
                          <Badge tone="slate">{catName}</Badge>
                        </div>
                        <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
                      </div>

                      <h3 className="text-sm font-semibold text-graphite-950 leading-snug">
                        {norm.shortTitle}
                      </h3>
                      <p className="text-xs text-graphite-600 mt-1 line-clamp-2">{norm.summary}</p>

                      <div className="mt-2 pt-2 border-t border-graphite-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-graphite-500">
                        <span>{norm.issuingEntity}</span>
                        <div className="flex items-center gap-3">
                          {relCount > 0 && (
                            <span className="inline-flex items-center gap-1 text-institutional-800 font-medium">
                              <GitBranch className="w-3 h-3" />
                              {relCount} vínculo(s) jurídico(s)
                            </span>
                          )}
                          {norm.documentId && (
                            <span className="inline-flex items-center gap-1 text-graphite-700 font-medium">
                              <FileText className="w-3 h-3" />
                              PDF archivado
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Technical detail sheet */}
        <aside className="lg:col-span-5 editorial-panel p-5 lg:sticky lg:top-20">
          {!selectedNorm ? (
            <div className="text-sm text-graphite-600">
              Selecciona una disposición en la línea de tiempo para inspeccionar su ficha técnica completa y sus relaciones normativas.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border-b border-graphite-200 pb-3">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="font-mono text-sm font-bold text-institutional-900">{selectedNorm.code}</span>
                  <Badge tone={NORM_STATUS_LABELS[selectedNorm.status].tone}>
                    {NORM_STATUS_LABELS[selectedNorm.status].label}
                  </Badge>
                </div>
                <h2 className="text-base font-bold text-graphite-950 leading-snug">
                  {selectedNorm.officialTitle}
                </h2>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs border-b border-graphite-200 pb-4">
                <div>
                  <dt className="text-graphite-500 uppercase tracking-wider text-[10px] font-semibold">Fecha de publicación</dt>
                  <dd className="font-mono text-graphite-900 mt-0.5">{selectedNorm.publicationDate}</dd>
                </div>
                <div>
                  <dt className="text-graphite-500 uppercase tracking-wider text-[10px] font-semibold">Categoría</dt>
                  <dd className="text-graphite-900 mt-0.5">
                    {dataset.categories.find((c) => c.id === selectedNorm.categoryId)?.name}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-graphite-500 uppercase tracking-wider text-[10px] font-semibold">Entidad emisora</dt>
                  <dd className="text-graphite-900 mt-0.5">{selectedNorm.issuingEntity}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-graphite-500 uppercase tracking-wider text-[10px] font-semibold">Naturaleza del instrumento</dt>
                  <dd className="mt-1">
                    <Badge tone={STANDARD_NATURE_LABELS[selectedNorm.standardNature].tone}>
                      {STANDARD_NATURE_LABELS[selectedNorm.standardNature].label}
                    </Badge>
                  </dd>
                </div>
              </dl>

              <div className="space-y-2 text-xs">
                <h3 className="font-semibold uppercase tracking-wider text-graphite-700 text-[11px]">
                  Descripción y alcance
                </h3>
                <p className="text-graphite-800 leading-relaxed">{selectedNorm.summary}</p>
                <p className="text-graphite-600 leading-relaxed">
                  <strong>Ámbito de aplicación:</strong> {selectedNorm.scope}
                </p>
                {selectedNorm.legalNotes && (
                  <div className="bg-graphite-50 border-l-2 border-institutional-700 p-2.5 text-graphite-700">
                    <strong>Trazabilidad jurídica:</strong> {selectedNorm.legalNotes}
                  </div>
                )}
              </div>

              {/* Directed legal relations */}
              {(selectedRelations.outgoing.length > 0 || selectedRelations.incoming.length > 0) && (
                <div className="space-y-2 border-t border-graphite-200 pt-3">
                  <h3 className="font-semibold uppercase tracking-wider text-graphite-700 text-[11px] flex items-center gap-1.5">
                    <GitBranch className="w-3.5 h-3.5 text-institutional-800" />
                    Relaciones normativas verificadas
                  </h3>
                  <div className="space-y-2">
                    {selectedRelations.outgoing.map((rel) => (
                      <div key={rel.id} className="border border-graphite-200 p-2.5 text-xs bg-graphite-50/70">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-institutional-900">
                            {RELATION_LABELS[rel.relationType]}
                          </span>
                          {rel.other && (
                            <button
                              type="button"
                              onClick={() => selectNorm(rel.other!.id)}
                              className="font-mono font-semibold text-institutional-800 hover:underline inline-flex items-center gap-1"
                            >
                              {rel.other.code} <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <p className="text-graphite-600 mt-1">{rel.description}</p>
                      </div>
                    ))}
                    {selectedRelations.incoming.map((rel) => (
                      <div key={rel.id} className="border border-amber-200 p-2.5 text-xs bg-amber-50/50">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-amber-900">
                            Afectada ({rel.relationType}) por
                          </span>
                          {rel.other && (
                            <button
                              type="button"
                              onClick={() => selectNorm(rel.other!.id)}
                              className="font-mono font-semibold text-institutional-900 hover:underline inline-flex items-center gap-1"
                            >
                              {rel.other.code} <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <p className="text-graphite-700 mt-1">{rel.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Linked pollutants */}
              {selectedNorm.pollutantIds.length > 0 && (
                <div className="border-t border-graphite-200 pt-3">
                  <h3 className="font-semibold uppercase tracking-wider text-graphite-700 text-[11px] mb-2">
                    Contaminantes vinculados
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNorm.pollutantIds.map((pid) => {
                      const p = dataset.pollutants.find((item) => item.id === pid);
                      if (!p) return null;
                      return (
                        <Link
                          key={pid}
                          to={`/contaminantes/${pid}`}
                          className="px-2 py-0.5 text-xs font-mono bg-white border border-graphite-300 hover:border-institutional-800 text-graphite-800"
                        >
                          {p.chemicalFormula} · {p.commonName.split(' ')[0]}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Document & official source actions */}
              <div className="border-t border-graphite-200 pt-3 flex flex-wrap gap-2">
                {selectedDocument && (
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(selectedDocument)}
                    className="btn-primary text-xs flex-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Abrir documento {selectedDocument.fileType}
                  </button>
                )}
                <a
                  href={selectedNorm.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-xs flex-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Fuente oficial verificable
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>

      <PdfViewerModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
