import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Clock,
  ExternalLink,
  Factory,
  FileArchive,
  FlaskConical,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../components/ui/Badge';
import { usePlatform } from '../context/PlatformContext';
import { NORM_STATUS_LABELS } from '../utils/normalize';

export function DashboardPage() {
  const { dataset } = usePlatform();

  const stats = useMemo(() => {
    const totalNorms = dataset.norms.length;
    const activeNorms = dataset.norms.filter(
      (n) => n.status === 'vigente' || n.status === 'vigente_modificada',
    ).length;
    const repealedNorms = dataset.norms.filter((n) => n.status === 'derogada').length;
    const totalPollutants = dataset.pollutants.length;
    const ecaCount = dataset.standards.filter(
      (s) => s.jurisdictionId === 'peru' && s.isCurrent && s.standardType === 'obligatorio_legal',
    ).length;
    const lmpNormsCount = dataset.norms.filter((n) => n.categoryId === 'lmp').length;
    const protocolsCount = dataset.protocols.length;
    const pdfDocsCount = dataset.documents.filter((d) => d.fileType === 'PDF').length;
    return {
      totalNorms,
      activeNorms,
      repealedNorms,
      totalPollutants,
      ecaCount,
      lmpNormsCount,
      protocolsCount,
      pdfDocsCount,
    };
  }, [dataset]);

  const categoryChartData = useMemo(() => {
    return dataset.categories
      .map((cat) => ({
        name: cat.name,
        normas: dataset.norms.filter((n) => n.categoryId === cat.id).length,
        documentos: dataset.documents.filter((d) => d.categoryId === cat.id).length,
      }))
      .filter((d) => d.normas > 0 || d.documentos > 0);
  }, [dataset]);

  const timelineEraData = useMemo(() => {
    const buckets = [
      { period: '1996–2000', min: 1996, max: 2000 },
      { period: '2001–2005', min: 2001, max: 2005 },
      { period: '2006–2010', min: 2006, max: 2010 },
      { period: '2011–2015', min: 2011, max: 2015 },
      { period: '2016–2020', min: 2016, max: 2020 },
      { period: '2021–2026', min: 2021, max: 2026 },
    ];
    return buckets.map((b) => ({
      period: b.period,
      nacionales: dataset.norms.filter(
        (n) => (n.jurisdictionId === 'peru' || n.jurisdictionId === 'moquegua') && n.year >= b.min && n.year <= b.max,
      ).length,
      internacionales: dataset.norms.filter(
        (n) => n.jurisdictionId !== 'peru' && n.jurisdictionId !== 'moquegua' && n.year >= b.min && n.year <= b.max,
      ).length,
    }));
  }, [dataset]);

  const latestNorms = useMemo(() => {
    return [...dataset.norms]
      .filter((n) => n.jurisdictionId === 'peru' || n.jurisdictionId === 'moquegua')
      .sort((a, b) => b.year - a.year || b.publicationDate.localeCompare(a.publicationDate))
      .slice(0, 6);
  }, [dataset.norms]);

  const topPollutants = useMemo(() => {
    return [...dataset.pollutants].sort((a, b) => b.consultCount - a.consultCount).slice(0, 6);
  }, [dataset.pollutants]);

  return (
    <div className="space-y-6">
      {/* Page header — editorial, compact, institutional */}
      <div className="border-b border-graphite-200 pb-4">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-institutional-700 mb-1">
          Sistema Nacional e Internacional · Componente Aire
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-graphite-950 font-serif">
          Panel General de Normativa Atmosférica
        </h1>
        <p className="text-sm text-graphite-600 mt-1.5 max-w-3xl">
          Consulta estructurada, trazabilidad jurídica (1996–2026) y análisis comparativo de Estándares de Calidad Ambiental (ECA), Límites Máximos Permisibles (LMP), protocolos de monitoreo y referencias internacionales sobre calidad del aire y emisiones atmosféricas.
        </p>
      </div>

      {/* Unified institutional KPI strip (no repetitive rounded cards) */}
      <section aria-label="Indicadores del catálogo normativo" className="bg-white border border-graphite-200">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 divide-y sm:divide-y-0 sm:divide-x divide-graphite-200">
          {[
            { label: 'Normas registradas', value: stats.totalNorms, accent: 'text-graphite-950' },
            { label: 'Normas vigentes', value: stats.activeNorms, accent: 'text-institutional-800' },
            { label: 'Normas derogadas', value: stats.repealedNorms, accent: 'text-red-800' },
            { label: 'Contaminantes', value: stats.totalPollutants, accent: 'text-graphite-950' },
            { label: 'Valores ECA Perú', value: stats.ecaCount, accent: 'text-institutional-700' },
            { label: 'Normas LMP', value: stats.lmpNormsCount, accent: 'text-graphite-950' },
            { label: 'Protocolos y guías', value: stats.protocolsCount, accent: 'text-graphite-950' },
          ].map((kpi) => (
            <div key={kpi.label} className="px-4 py-3.5">
              <div className={`text-2xl font-bold font-mono tabular-nums ${kpi.accent}`}>{kpi.value}</div>
              <div className="text-[11px] font-medium text-graphite-600 mt-0.5 leading-snug">{kpi.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick access directory to core modules */}
      <section aria-label="Acceso rápido a módulos">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 border border-graphite-200 bg-white divide-y md:divide-y-0 md:divide-x divide-graphite-200">
          {[
            {
              to: '/linea-tiempo',
              icon: Clock,
              title: 'Línea de tiempo',
              desc: 'Evolución 1996–2026, vigencia y relaciones de derogación o modificación.',
            },
            {
              to: '/comparador',
              icon: BarChart3,
              title: 'Comparador ECA',
              desc: 'Perú frente a OMS 2021, US EPA NAAQS y Unión Europea con control de unidades.',
            },
            {
              to: '/contaminantes',
              icon: FlaskConical,
              title: 'Contaminantes',
              desc: 'Buscador por fórmula, CAS o sinónimos con ficha técnica de 16 secciones.',
            },
            {
              to: '/repositorio',
              icon: FileArchive,
              title: 'Repositorio PDF',
              desc: `${stats.pdfDocsCount} PDFs oficiales verificados con vista previa y descarga.`,
            },
            {
              to: '/emisiones',
              icon: Factory,
              title: 'Control de emisiones',
              desc: 'LMP y métodos de ensayo por sector industrial y tipo de fuente emisora.',
            },
          ].map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="p-4 hover:bg-institutional-50/70 transition-colors flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center gap-2 text-institutional-800 mb-1.5">
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-semibold text-graphite-900 group-hover:text-institutional-900">
                      {mod.title}
                    </span>
                  </div>
                  <p className="text-xs text-graphite-600 leading-relaxed">{mod.desc}</p>
                </div>
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-institutional-800">
                  Acceder <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Statistical charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="editorial-panel p-5">
          <div className="editorial-section-header">
            <div>
              <h2 className="text-base font-semibold text-graphite-900">Distribución por categoría normativa</h2>
              <p className="text-xs text-graphite-500">Cantidad de normas registradas y documentos archivados</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#E4E7EB" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#52606D' }} />
                <YAxis type="category" dataKey="name" width={135} tick={{ fontSize: 11, fill: '#323F4B' }} />
                <Tooltip
                  contentStyle={{ border: '1px solid #CBD2D9', borderRadius: 0, fontSize: 12 }}
                />
                <Bar dataKey="normas" name="Normas" fill="#14452F" barSize={12} />
                <Bar dataKey="documentos" name="Documentos" fill="#4A6D7C" barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="editorial-panel p-5">
          <div className="editorial-section-header">
            <div>
              <h2 className="text-base font-semibold text-graphite-900">Evolución de instrumentos registrados (1996–2026)</h2>
              <p className="text-xs text-graphite-500">Normas peruanas e internacionales por quinquenio</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineEraData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#E4E7EB" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#323F4B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#52606D' }} />
                <Tooltip contentStyle={{ border: '1px solid #CBD2D9', borderRadius: 0, fontSize: 12 }} />
                <Bar dataKey="nacionales" name="Normativa peruana" fill="#14452F" stackId="a" />
                <Bar dataKey="internacionales" name="Referencias internacionales" fill="#2E6F40" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Latest normative updates + Most consulted pollutants */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="editorial-panel p-5 xl:col-span-2">
          <div className="editorial-section-header">
            <div>
              <h2 className="text-base font-semibold text-graphite-900">Últimas actualizaciones normativas (Perú)</h2>
              <p className="text-xs text-graphite-500">Disposiciones recientes incorporadas al marco atmosférico nacional</p>
            </div>
            <Link to="/linea-tiempo" className="text-xs font-semibold text-institutional-800 hover:underline">
              Ver línea de tiempo completa
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="tech-table">
              <thead>
                <tr>
                  <th>Norma</th>
                  <th>Año</th>
                  <th>Entidad</th>
                  <th>Estado</th>
                  <th className="text-right">Enlace</th>
                </tr>
              </thead>
              <tbody>
                {latestNorms.map((norm) => {
                  const st = NORM_STATUS_LABELS[norm.status];
                  return (
                    <tr key={norm.id}>
                      <td>
                        <Link
                          to={`/linea-tiempo?norm=${encodeURIComponent(norm.id)}`}
                          className="font-mono text-xs font-semibold text-institutional-800 hover:underline block"
                        >
                          {norm.code}
                        </Link>
                        <span className="text-xs text-graphite-700">{norm.shortTitle}</span>
                      </td>
                      <td className="font-mono text-xs tabular-nums whitespace-nowrap">{norm.year}</td>
                      <td className="text-xs text-graphite-600">{norm.issuingEntity}</td>
                      <td>
                        <Badge tone={st.tone}>{st.label}</Badge>
                      </td>
                      <td className="text-right whitespace-nowrap">
                        <a
                          href={norm.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-institutional-800 hover:underline"
                        >
                          Fuente <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="editorial-panel p-5">
          <div className="editorial-section-header">
            <div>
              <h2 className="text-base font-semibold text-graphite-900">Contaminantes más consultados</h2>
              <p className="text-xs text-graphite-500">Acceso directo a ECA, LMP y métodos</p>
            </div>
            <Link to="/contaminantes" className="text-xs font-semibold text-institutional-800 hover:underline">
              Explorar todos
            </Link>
          </div>
          <div className="divide-y divide-graphite-100">
            {topPollutants.map((p) => {
              const peStandards = dataset.standards.filter(
                (s) => s.pollutantId === p.id && s.jurisdictionId === 'peru' && s.isCurrent,
              );
              return (
                <Link
                  key={p.id}
                  to={`/contaminantes/${p.id}`}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-institutional-50/50 px-1.5 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-institutional-50 text-institutional-900 border border-institutional-600/25">
                        {p.chemicalFormula}
                      </span>
                      <span className="text-sm font-medium text-graphite-900 truncate">{p.commonName}</span>
                    </div>
                    <div className="text-[11px] text-graphite-500 mt-0.5 truncate">
                      {peStandards.length > 0
                        ? peStandards.map((s) => `${s.averagingPeriod}: ${s.value} ${s.unit}`).join(' · ')
                        : 'Ver ficha técnica'}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-semibold text-graphite-700 tabular-nums">
                      {p.consultCount}
                    </div>
                    <div className="text-[10px] text-graphite-500">consultas</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
