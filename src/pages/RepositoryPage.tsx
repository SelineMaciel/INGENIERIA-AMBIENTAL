import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, ExternalLink, Eye, FileText, Search } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { PdfViewerModal } from '../components/ui/PdfViewerModal';
import { usePlatform } from '../context/PlatformContext';
import type { DocumentRecord } from '../types/normativa';
import { buildDocumentUrl, matchesQuery, NORM_STATUS_LABELS } from '../utils/normalize';

export function RepositoryPage() {
  const { dataset } = usePlatform();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialDocId = searchParams.get('doc');

  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [pollutantFilter, setPollutantFilter] = useState<string>('all');
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(() =>
    initialDocId ? dataset.documents.find((d) => d.id === initialDocId) ?? null : null,
  );

  const entities = useMemo(
    () => Array.from(new Set(dataset.documents.map((d) => d.issuingEntity))).sort(),
    [dataset.documents],
  );
  const years = useMemo(
    () =>
      Array.from(new Set(dataset.documents.map((d) => d.year).filter((y): y is number => typeof y === 'number'))).sort(
        (a, b) => b - a,
      ),
    [dataset.documents],
  );

  const filteredDocs = useMemo(() => {
    return dataset.documents
      .filter((doc) => {
        if (categoryFilter !== 'all' && doc.categoryId !== categoryFilter) return false;
        if (entityFilter !== 'all' && doc.issuingEntity !== entityFilter) return false;
        if (yearFilter !== 'all' && String(doc.year ?? '') !== yearFilter) return false;
        if (pollutantFilter !== 'all' && !doc.pollutantIds.includes(pollutantFilter)) return false;
        return matchesQuery(
          [doc.documentNumber, doc.title, doc.issuingEntity, doc.description, doc.validityLabel, String(doc.year ?? '')],
          query,
        );
      })
      .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  }, [dataset.documents, categoryFilter, entityFilter, yearFilter, pollutantFilter, query]);

  return (
    <div className="space-y-6">
      <div className="border-b border-graphite-200 pb-4">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-institutional-700 mb-1">
          Módulo 5 · Biblioteca Normativa y Técnica
        </div>
        <h1 className="text-2xl font-bold text-graphite-950 font-serif">
          Repositorio Normativo y Documental
        </h1>
        <p className="text-sm text-graphite-600 mt-1 max-w-3xl">
          Acervo documental clasificado por materia con metadatos verificados, estado de vigencia, relación con contaminantes regulados, vista previa PDF directa por streaming y descarga del archivo oficial.
        </p>
      </div>

      {/* Category tabs strip */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`px-3 py-1.5 text-xs font-medium border ${
            categoryFilter === 'all'
              ? 'bg-institutional-800 text-white border-institutional-900'
              : 'bg-white text-graphite-700 border-graphite-300 hover:bg-graphite-50'
          }`}
        >
          Todas ({dataset.documents.length})
        </button>
        {dataset.categories.map((cat) => {
          const count = dataset.documents.filter((d) => d.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium border ${
                categoryFilter === cat.id
                  ? 'bg-institutional-800 text-white border-institutional-900'
                  : 'bg-white text-graphite-700 border-graphite-300 hover:bg-graphite-50'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <section className="editorial-panel p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <label className="form-label" htmlFor="repo-search">Buscador documental</label>
            <div className="relative">
              <Search className="w-4 h-4 text-graphite-400 absolute left-2.5 top-2.5" />
              <input
                id="repo-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Número de norma, título, materia o entidad..."
                className="form-input pl-8"
              />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="repo-entity">Entidad emisora</label>
            <select
              id="repo-entity"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">Todas las entidades</option>
              {entities.map((ent) => (
                <option key={ent} value={ent}>{ent}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="repo-year">Año</label>
            <select
              id="repo-year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">Todos los años</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>{y}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="repo-pol">Contaminante vinculado</label>
            <select
              id="repo-pol"
              value={pollutantFilter}
              onChange={(e) => setPollutantFilter(e.target.value)}
              className="form-input"
            >
              <option value="all">Todos los contaminantes</option>
              {dataset.pollutants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.chemicalFormula} — {p.commonName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Documentary Table */}
      <section className="editorial-panel overflow-x-auto">
        <div className="px-4 py-2.5 bg-graphite-50 border-b border-graphite-200 flex items-center justify-between text-xs text-graphite-600">
          <span>Documentos mostrados: <strong className="font-mono">{filteredDocs.length}</strong></span>
          <span>Los archivos PDF se visualizan mediante carga directa por URL (sin base64)</span>
        </div>

        {filteredDocs.length === 0 ? (
          <div className="p-8 text-center text-sm text-graphite-600">
            No se encontraron documentos con los filtros actuales.
          </div>
        ) : (
          <table className="tech-table">
            <thead>
              <tr>
                <th>Documento y título</th>
                <th>Categoría</th>
                <th>Entidad / Año</th>
                <th>Vigencia</th>
                <th>Contaminantes</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.map((doc) => {
                const catName = dataset.categories.find((c) => c.id === doc.categoryId)?.name ?? doc.categoryId;
                const statusInfo = NORM_STATUS_LABELS[doc.validityStatus];
                const fileUrl = buildDocumentUrl(doc.filePath, doc.storageUrl);
                return (
                  <tr key={doc.id}>
                    <td className="max-w-md">
                      <div className="flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-institutional-800 shrink-0" />
                        <span className="font-mono text-xs font-semibold text-institutional-900">
                          {doc.documentNumber}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 bg-graphite-100 border border-graphite-200 text-graphite-700">
                          {doc.fileType}{doc.fileSizeMb ? ` · ${doc.fileSizeMb} MB` : ''}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-graphite-950 mt-0.5">{doc.title}</div>
                      <p className="text-xs text-graphite-600 mt-1 line-clamp-2">{doc.description}</p>
                    </td>
                    <td className="whitespace-nowrap">
                      <Badge tone="slate">{catName}</Badge>
                    </td>
                    <td className="text-xs">
                      <div className="font-medium text-graphite-900">{doc.issuingEntity}</div>
                      <div className="font-mono text-graphite-500 mt-0.5">{doc.year ?? 'Sin año'}</div>
                    </td>
                    <td>
                      <Badge tone={statusInfo.tone}>{doc.validityLabel}</Badge>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1 max-w-[160px]">
                        {doc.pollutantIds.slice(0, 5).map((pid) => {
                          const p = dataset.pollutants.find((item) => item.id === pid);
                          if (!p) return null;
                          return (
                            <Link
                              key={pid}
                              to={`/contaminantes/${pid}`}
                              className="font-mono text-[10px] px-1.5 py-0.5 bg-white border border-graphite-300 hover:border-institutional-800"
                            >
                              {p.chemicalFormula}
                            </Link>
                          );
                        })}
                        {doc.pollutantIds.length > 5 && (
                          <span className="text-[10px] text-graphite-500">+{doc.pollutantIds.length - 5}</span>
                        )}
                      </div>
                    </td>
                    <td className="text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="btn-primary py-1 px-2.5 text-xs"
                          title="Vista previa y ficha"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Ver
                        </button>
                        {fileUrl && (
                          <a
                            href={fileUrl}
                            download
                            className="btn-secondary py-1 px-2 text-xs"
                            title="Descargar documento"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <a
                          href={doc.officialSourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary py-1 px-2 text-xs"
                          title="Enlace oficial"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <PdfViewerModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
