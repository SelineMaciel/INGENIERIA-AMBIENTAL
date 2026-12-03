import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, ShieldCheck } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export function AdminLoginPage() {
  const { session, signInAdmin, dataSourceMode } = usePlatform();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (session) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await signInAdmin(email, password);
    setSubmitting(false);
    if (res.ok) {
      navigate('/admin', { replace: true });
    } else {
      setError(res.error || 'Error de autenticación.');
    }
  };

  return (
    <div className="max-w-lg mx-auto py-8">
      <div className="editorial-panel p-6 sm:p-8 space-y-5">
        <div className="border-b border-graphite-200 pb-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-institutional-800 mb-1">
            <Lock className="w-4 h-4" />
            Módulo 7 · Acceso Administrativo Protegido
          </div>
          <h1 className="text-xl font-bold text-graphite-950 font-serif">
            Iniciar sesión como administrador
          </h1>
          <p className="text-xs text-graphite-600 mt-1">
            Los visitantes públicos tienen acceso de solo lectura. La creación, edición, carga de PDFs y eliminación controlada están protegidas por autenticación y políticas RLS.
          </p>
        </div>

        {error && (
          <div role="alert" className="bg-red-50 border border-red-300 text-red-900 px-3.5 py-2.5 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="form-label" htmlFor="admin-email">Correo institucional</label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@normamb.unam.edu.pe"
              className="form-input"
            />
          </div>

          <div>
            <label className="form-label" htmlFor="admin-password">Contraseña</label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="form-input"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <ShieldCheck className="w-4 h-4" />
            {submitting ? 'Verificando credenciales...' : 'Acceder al panel de administración'}
          </button>
        </form>

        <div className="border-t border-graphite-200 pt-4 text-[11px] text-graphite-600 space-y-1.5">
          <div className="font-semibold text-graphite-800">
            Estado de autenticación: {dataSourceMode === 'supabase' ? 'Supabase Auth + RLS activo' : 'Entorno local verificado (sin variables Supabase)'}
          </div>
          {dataSourceMode !== 'supabase' && (
            <p className="bg-graphite-50 border border-graphite-200 p-2.5 font-mono text-[11px]">
              Credenciales locales de prueba técnica:<br />
              Usuario: <strong>admin@normamb.unam.edu.pe</strong><br />
              Clave: <strong>NORMAMB-2026!</strong><br />
              En producción (Vercel + Supabase), configurar <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
