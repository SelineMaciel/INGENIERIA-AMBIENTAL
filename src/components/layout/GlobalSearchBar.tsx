import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Factory, FileText, FlaskConical, Scale, Search, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { executeGlobalSearch } from '../../services/searchService';
import type { GlobalSearchResult } from '../../types/normativa';

const TYPE_META: Record<GlobalSearchResult['type'], { label: string; icon: typeof Search }> = {
  contaminante: { label: 'Contaminante', icon: FlaskConical },
  norma: { label: 'Norma', icon: Scale },
  protocolo: { label: 'Protocolo / Lineamiento', icon: BookOpen },
  documento: { label: 'Documento', icon: FileText },
  sector: { label: 'Sector emisor', icon: Factory },
};

export function GlobalSearchBar() {
  const { dataset } = usePlatform();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => executeGlobalSearch(dataset, query), [dataset, query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSelect = (item: GlobalSearchResult) => {
    setOpen(false);
    setQuery('');
    navigate(item.route);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-graphite-500 absolute left-3 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Buscar norma, contaminante (PM2.5, SO2, C6H6, CAS), sector o protocolo..."
          aria-label="Buscador global de normativa ambiental"
          className="w-full bg-white border border-graphite-300 pl-9 pr-8 py-1.5 text-sm text-graphite-900 placeholder:text-graphite-400 focus:outline-none focus:border-institutional-800 focus:ring-1 focus:ring-institutional-800"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            className="absolute right-2.5 text-graphite-400 hover:text-graphite-700"
            aria-label="Limpiar búsqueda"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-graphite-300 shadow-lg z-40 max-h-[70vh] overflow-y-auto">
          <div className="px-3 py-1.5 bg-graphite-50 border-b border-graphite-200 flex items-center justify-between text-[11px] text-graphite-600">
            <span>Resultados globales ({results.length})</span>
            <span>Insensible a tildes, mayúsculas y subíndices</span>
          </div>
          {results.length === 0 ? (
            <div className="p-4 text-sm text-graphite-600">
              No se encontraron coincidencias para <strong>"{query}"</strong>. Prueba con fórmulas (PM2.5, SO2, NO2, Pb, As), números de decreto (003-2017, 315-96) o sectores (minería, cemento, termoeléctrica).
            </div>
          ) : (
            <ul className="divide-y divide-graphite-100">
              {results.map((item) => {
                const meta = TYPE_META[item.type];
                const Icon = meta.icon;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item)}
                      className="w-full text-left px-3 py-2.5 hover:bg-institutional-50 flex items-start gap-2.5 transition-colors"
                    >
                      <Icon className="w-4 h-4 text-institutional-800 mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-graphite-900 truncate">{item.title}</span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 bg-graphite-100 text-graphite-700 shrink-0">
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-graphite-600 truncate">{item.subtitle}</p>
                        <p className="text-xs text-graphite-500 line-clamp-1 mt-0.5">{item.description}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
