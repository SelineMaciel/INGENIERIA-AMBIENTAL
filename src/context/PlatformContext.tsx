import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_DATASET } from '../data';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import type {
  AdminUserProfile,
  AuditLogEntry,
  Category,
  DocumentRecord,
  NormambDataset,
  NormativeStandard,
  NormRecord,
  Pollutant,
} from '../types/normativa';

interface AuthSession {
  email: string;
  fullName: string;
  role: 'admin';
  mode: 'supabase' | 'local-preview';
}

interface PlatformContextValue {
  dataset: NormambDataset;
  isOnline: boolean;
  lastSyncedAt: string;
  dataSourceMode: 'supabase' | 'local-verified';
  session: AuthSession | null;
  auditLogs: AuditLogEntry[];
  users: AdminUserProfile[];
  incrementPollutantConsult: (pollutantId: string) => void;
  signInAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOutAdmin: () => Promise<void>;
  addNorm: (norm: NormRecord) => { ok: boolean; error?: string };
  updateNorm: (norm: NormRecord) => { ok: boolean; error?: string };
  deleteNorm: (normId: string) => { ok: boolean; error?: string };
  addPollutant: (pollutant: Pollutant) => { ok: boolean; error?: string };
  updateStandardValue: (standard: NormativeStandard) => { ok: boolean; error?: string };
  addDocument: (doc: DocumentRecord) => { ok: boolean; error?: string };
  addCategory: (cat: Category) => { ok: boolean; error?: string };
  toggleUserRole: (userId: string) => { ok: boolean; error?: string };
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const INITIAL_USERS: AdminUserProfile[] = [
  {
    id: 'usr-admin-1',
    email: 'admin@normamb.unam.edu.pe',
    fullName: 'Coordinación Técnica NORMAMB',
    role: 'admin',
    institution: 'Universidad Nacional de Moquegua — Ingeniería Ambiental',
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'usr-editor-2',
    email: 'investigacion@normamb.unam.edu.pe',
    fullName: 'Equipo de Investigación Normativa',
    role: 'viewer',
    institution: 'Universidad Nacional de Moquegua',
    createdAt: '2026-02-04T14:30:00Z',
  },
];

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-init-1',
    actorEmail: 'sistema@normamb.unam.edu.pe',
    action: 'CREATE',
    entityType: 'dataset',
    entityId: 'v2.0-verificado',
    summary: 'Carga inicial verificada: 23 documentos oficiales de PAGINA WEB/, ECA 2001/2017/2023, LMP sectoriales y referencias OMS/EPA/UE/Canadá.',
    createdAt: '2026-03-01T09:00:00Z',
  },
];

const SESSION_STORAGE_KEY = 'normamb_admin_session_v2';

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [dataset, setDataset] = useState<NormambDataset>(INITIAL_DATASET);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(new Date().toISOString());
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [users, setUsers] = useState<AdminUserProfile[]>(INITIAL_USERS);
  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AuthSession) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setLastSyncedAt(new Date().toISOString());
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sincronización con Supabase Auth si está configurado en .env
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.email) {
        setSession({
          email: data.session.user.email,
          fullName: (data.session.user.user_metadata?.full_name as string) || 'Administrador Supabase',
          role: 'admin',
          mode: 'supabase',
        });
      }
    });
  }, []);

  const appendAudit = (action: AuditLogEntry['action'], entityType: string, entityId: string, summary: string) => {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorEmail: session?.email || 'admin@normamb.unam.edu.pe',
      action,
      entityType,
      entityId,
      summary,
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const requireAdmin = (): string | null => {
    if (!session || session.role !== 'admin') {
      return 'Operación denegada: se requiere sesión autenticada de administrador.';
    }
    return null;
  };

  const signInAdmin = async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return { ok: false, error: 'Ingresa tu correo institucional y contraseña.' };
    }

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
      if (error || !data.user) {
        return { ok: false, error: error?.message || 'Credenciales inválidas en Supabase Auth.' };
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', data.user.id)
        .single();
      if (profile?.role !== 'admin') {
        await supabase.auth.signOut();
        return { ok: false, error: 'La cuenta autenticada no posee rol de administrador (RLS).' };
      }
      const nextSession: AuthSession = {
        email: data.user.email || normalizedEmail,
        fullName: profile.full_name || 'Administrador',
        role: 'admin',
        mode: 'supabase',
      };
      setSession(nextSession);
      return { ok: true };
    }

    // Modo de validación local controlado (solo cuando VITE_SUPABASE_URL no está configurado)
    if (normalizedEmail === 'admin@normamb.unam.edu.pe' && password === 'NORMAMB-2026!') {
      const nextSession: AuthSession = {
        email: normalizedEmail,
        fullName: 'Coordinación Técnica NORMAMB',
        role: 'admin',
        mode: 'local-preview',
      };
      setSession(nextSession);
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      return { ok: true };
    }

    return {
      ok: false,
      error: 'Credenciales incorrectas. En entorno local sin Supabase, utiliza la cuenta administrativa de evaluación documentada.',
    };
  };

  const signOutAdmin = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    setSession(null);
  };

  const incrementPollutantConsult = (pollutantId: string) => {
    setDataset((prev) => ({
      ...prev,
      pollutants: prev.pollutants.map((p) => (p.id === pollutantId ? { ...p, consultCount: p.consultCount + 1 } : p)),
    }));
  };

  const addNorm = (norm: NormRecord) => {
    const err = requireAdmin();
    if (err) return { ok: false, error: err };
    if (dataset.norms.some((n) => n.code.toLowerCase() === norm.code.trim().toLowerCase())) {
      return { ok: false, error: `Ya existe una norma registrada con el código ${norm.code}.` };
    }
    setDataset((prev) => ({ ...prev, norms: [norm, ...prev.norms] }));
    appendAudit('CREATE', 'norm', norm.id, `Registró la norma ${norm.code} (${norm.year}).`);
    return { ok: true };
  };

  const updateNorm = (norm: NormRecord) => {
    const err = requireAdmin();
    if (err) return { ok: false, error: err };
    setDataset((prev) => ({
      ...prev,
      norms: prev.norms.map((n) => (n.id === norm.id ? norm : n)),
    }));
    appendAudit('UPDATE', 'norm', norm.id, `Actualizó la norma ${norm.code} (estado: ${norm.status}).`);
    return { ok: true };
  };

  const deleteNorm = (normId: string) => {
    const err = requireAdmin();
    if (err) return { ok: false, error: err };
    const existing = dataset.norms.find((n) => n.id === normId);
    if (!existing) return { ok: false, error: 'Norma no encontrada.' };
    setDataset((prev) => ({
      ...prev,
      norms: prev.norms.filter((n) => n.id !== normId),
      relations: prev.relations.filter((r) => r.sourceNormId !== normId && r.targetNormId !== normId),
    }));
    appendAudit('DELETE', 'norm', normId, `Eliminó la norma ${existing.code} mediante procedimiento controlado.`);
    return { ok: true };
  };

  const addPollutant = (pollutant: Pollutant) => {
    const err = requireAdmin();
    if (err) return { ok: false, error: err };
    if (dataset.pollutants.some((p) => p.id === pollutant.id || p.chemicalFormula.toLowerCase() === pollutant.chemicalFormula.toLowerCase())) {
      return { ok: false, error: `El contaminante ${pollutant.chemicalFormula} ya se encuentra registrado.` };
    }
    setDataset((prev) => ({ ...prev, pollutants: [...prev.pollutants, pollutant] }));
    appendAudit('CREATE', 'pollutant', pollutant.id, `Registró el contaminante ${pollutant.commonName} (${pollutant.chemicalFormula}).`);
    return { ok: true };
  };

  const updateStandardValue = (standard: NormativeStandard) => {
    const err = requireAdmin();
    if (err) return { ok: false, error: err };
    setDataset((prev) => {
      const exists = prev.standards.some((s) => s.id === standard.id);
      return {
        ...prev,
        standards: exists
          ? prev.standards.map((s) => (s.id === standard.id ? standard : s))
          : [...prev.standards, standard],
      };
    });
    appendAudit('UPDATE', 'standard', standard.id, `Actualizó estándar ${standard.parameterLabel}: ${standard.value} ${standard.unit}.`);
    return { ok: true };
  };

  const addDocument = (doc: DocumentRecord) => {
    const err = requireAdmin();
    if (err) return { ok: false, error: err };
    if (dataset.documents.some((d) => d.documentNumber.toLowerCase() === doc.documentNumber.trim().toLowerCase() && d.title.toLowerCase() === doc.title.trim().toLowerCase())) {
      return { ok: false, error: 'El documento ya existe en el repositorio.' };
    }
    setDataset((prev) => ({ ...prev, documents: [doc, ...prev.documents] }));
    appendAudit('UPLOAD', 'document', doc.id, `Incorporó el documento ${doc.documentNumber} — ${doc.title}.`);
    return { ok: true };
  };

  const addCategory = (cat: Category) => {
    const err = requireAdmin();
    if (err) return { ok: false, error: err };
    if (dataset.categories.some((c) => c.slug === cat.slug || c.name.toLowerCase() === cat.name.toLowerCase())) {
      return { ok: false, error: `La categoría "${cat.name}" ya existe.` };
    }
    setDataset((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
    appendAudit('CREATE', 'category', cat.id, `Creó la categoría documental "${cat.name}".`);
    return { ok: true };
  };

  const toggleUserRole = (userId: string) => {
    const err = requireAdmin();
    if (err) return { ok: false, error: err };
    const target = users.find((u) => u.id === userId);
    if (!target) return { ok: false, error: 'Usuario no encontrado.' };
    const nextRole = target.role === 'admin' ? 'viewer' : 'admin';
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
    appendAudit('ROLE_CHANGE', 'user', userId, `Cambió el rol de ${target.email} a "${nextRole}".`);
    return { ok: true };
  };

  const value = useMemo<PlatformContextValue>(
    () => ({
      dataset,
      isOnline,
      lastSyncedAt,
      dataSourceMode: isSupabaseConfigured ? 'supabase' : 'local-verified',
      session,
      auditLogs,
      users,
      incrementPollutantConsult,
      signInAdmin,
      signOutAdmin,
      addNorm,
      updateNorm,
      deleteNorm,
      addPollutant,
      updateStandardValue,
      addDocument,
      addCategory,
      toggleUserRole,
    }),
    [dataset, isOnline, lastSyncedAt, session, auditLogs, users],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform debe utilizarse dentro de PlatformProvider');
  return ctx;
}
