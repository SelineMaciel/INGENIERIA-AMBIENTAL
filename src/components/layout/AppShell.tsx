import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  BarChart3,
  Clock,
  Database,
  Factory,
  FileArchive,
  FlaskConical,
  LayoutDashboard,
  Lock,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { ACADEMIC_TEAM } from '../../data';
import { GlobalSearchBar } from './GlobalSearchBar';
import { OfflineAndPwaBanner } from './OfflineAndPwaBanner';

const NAV_ITEMS = [
  { to: '/', label: 'Panel principal', sub: 'Indicadores y resumen', icon: LayoutDashboard, end: true },
  { to: '/linea-tiempo', label: 'Línea de tiempo', sub: 'Evolución 1996–2026', icon: Clock },
  { to: '/comparador', label: 'Comparador normativo', sub: 'Perú vs. OMS, EPA y UE', icon: BarChart3 },
  { to: '/contaminantes', label: 'Contaminantes', sub: 'Explorador y fichas técnicas', icon: FlaskConical },
  { to: '/repositorio', label: 'Repositorio documental', sub: 'ECA, LMP, protocolos y PDF', icon: FileArchive },
  { to: '/emisiones', label: 'Control de emisiones', sub: 'LMP por sector productivo', icon: Factory },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { session, dataSourceMode, isOnline } = usePlatform();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-graphite-50 text-graphite-900">
      {/* Top institutional utility strip */}
      <div className="bg-institutional-950 text-institutional-100 text-[11px] px-4 py-1.5 border-b border-institutional-800">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="tracking-wide">
            SISTEMA TÉCNICO DE CONSULTA NORMATIVA AMBIENTAL · CALIDAD DEL AIRE Y EMISIONES ATMOSFÉRICAS (PERÚ)
          </span>
          <div className="flex items-center gap-3 font-mono">
            <span className="inline-flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              {isOnline ? 'En línea' : 'Sin conexión'}
            </span>
            <span className="hidden sm:inline text-institutional-100/70">|</span>
            <span className="hidden sm:inline">
              Fuente: {dataSourceMode === 'supabase' ? 'PostgreSQL / Supabase' : 'Catálogo verificado local'}
            </span>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="bg-white border-b border-graphite-200 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-1.5 border border-graphite-300 text-graphite-700 hover:bg-graphite-50"
              aria-label="Abrir menú de navegación"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 bg-institutional-800 text-white flex items-center justify-center font-serif font-bold text-sm border border-institutional-950">
                NA
              </div>
              <div className="leading-tight">
                <div className="font-bold text-base text-graphite-950 tracking-tight">NORMAMB</div>
                <div className="text-[11px] text-graphite-600 hidden sm:block">
                  Normativa de Calidad del Aire y Emisiones
                </div>
              </div>
            </Link>
          </div>

          <div className="flex-1 hidden md:flex justify-center">
            <GlobalSearchBar />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={session ? '/admin' : '/admin/login'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors ${
                session
                  ? 'bg-institutional-50 border-institutional-600/40 text-institutional-900'
                  : 'bg-white border-graphite-300 text-graphite-700 hover:bg-graphite-50'
              }`}
            >
              {session ? <ShieldCheck className="w-3.5 h-3.5 text-institutional-700" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{session ? 'Administración' : 'Acceso admin'}</span>
            </Link>
          </div>
        </div>

        {/* Mobile global search */}
        <div className="px-4 pb-3 md:hidden">
          <GlobalSearchBar />
        </div>
      </header>

      <OfflineAndPwaBanner />

      {/* Workspace grid: Sidebar + Main Content */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-graphite-200">
          <nav aria-label="Navegación principal" className="p-3 space-y-1 flex-1">
            <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-graphite-500">
              Módulos técnicos
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-start gap-2.5 px-2.5 py-2 border-l-2 transition-colors ${
                      isActive
                        ? 'border-institutional-800 bg-institutional-50 text-institutional-950'
                        : 'border-transparent text-graphite-700 hover:bg-graphite-50 hover:text-graphite-950'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                  <div className="leading-tight">
                    <div className="text-sm font-medium">{item.label}</div>
                    <div className="text-[11px] text-graphite-500">{item.sub}</div>
                  </div>
                </NavLink>
              );
            })}

            <div className="pt-4 mt-4 border-t border-graphite-200">
              <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-graphite-500">
                Gestión y control
              </div>
              <NavLink
                to={session ? '/admin' : '/admin/login'}
                className={({ isActive }) =>
                  `flex items-start gap-2.5 px-2.5 py-2 border-l-2 transition-colors ${
                    isActive
                      ? 'border-institutional-800 bg-institutional-50 text-institutional-950'
                      : 'border-transparent text-graphite-700 hover:bg-graphite-50 hover:text-graphite-950'
                  }`
                }
              >
                <Database className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="leading-tight">
                  <div className="text-sm font-medium">Panel de administración</div>
                  <div className="text-[11px] text-graphite-500">
                    {session ? 'Sesión activa (admin)' : 'Acceso restringido'}
                  </div>
                </div>
              </NavLink>
            </div>
          </nav>

          <div className="p-3 border-t border-graphite-200 bg-graphite-50 text-[11px] text-graphite-600 space-y-1">
            <div className="font-semibold text-graphite-800">{ACADEMIC_TEAM.university}</div>
            <div>{ACADEMIC_TEAM.program}</div>
            <div className="text-graphite-500 pt-1">
              Alcance exclusivo: calidad del aire y emisiones atmosféricas.
            </div>
          </div>
        </aside>

        {/* Mobile drawer navigation */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div className="w-72 bg-white border-r border-graphite-200 h-full overflow-y-auto p-3 flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-graphite-200">
                <span className="font-bold text-sm text-institutional-900">Módulos NORMAMB</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-graphite-600"
                  aria-label="Cerrar menú"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-1 flex-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-start gap-2.5 px-2.5 py-2 border-l-2 ${
                          isActive
                            ? 'border-institutional-800 bg-institutional-50 text-institutional-950'
                            : 'border-transparent text-graphite-700'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-medium">{item.label}</div>
                        <div className="text-[11px] text-graphite-500">{item.sub}</div>
                      </div>
                    </NavLink>
                  );
                })}
                <NavLink
                  to={session ? '/admin' : '/admin/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-start gap-2.5 px-2.5 py-2 border-l-2 border-transparent text-graphite-700 mt-3 pt-3 border-t border-graphite-200"
                >
                  <Database className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-medium">Panel de administración</div>
                    <div className="text-[11px] text-graphite-500">Acceso restringido</div>
                  </div>
                </NavLink>
              </nav>
            </div>
            <div className="flex-1 bg-graphite-950/40" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Main view container */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Editorial institutional footer */}
      <footer className="bg-white border-t border-graphite-200 mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-graphite-600">
          <div>
            <div className="font-semibold text-graphite-900 mb-1">NORMAMB — Marco Normativo Atmosférico</div>
            <p className="leading-relaxed">
              Plataforma técnica de consulta, comparación y trazabilidad jurídica sobre calidad ambiental del aire y control de emisiones atmosféricas.
            </p>
          </div>
          <div>
            <div className="font-semibold text-graphite-900 mb-1">Aclaración técnica y jurídica</div>
            <p className="leading-relaxed">
              La información compila documentos oficiales verificados (MINAM, MINEM, MTC, PRODUCE, INACAL, OMS, US EPA, UE y Canadá). Antes de utilizar disposiciones en expedientes legales o auditorías, verifique el texto vigente en el Diario Oficial El Peruano o la entidad competente.
            </p>
          </div>
          <div>
            <div className="font-semibold text-graphite-900 mb-1">Créditos académicos</div>
            <p>{ACADEMIC_TEAM.university} · {ACADEMIC_TEAM.program}</p>
            <p className="mt-1">Docente responsable: {ACADEMIC_TEAM.advisor}</p>
            <p className="mt-1 text-graphite-500">
              Equipo: {ACADEMIC_TEAM.members.map((m) => m.name.split(',')[0]).join(' · ')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
