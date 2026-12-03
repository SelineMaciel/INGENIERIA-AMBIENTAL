import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  FilePlus2,
  FlaskConical,
  LogOut,
  Plus,
  Scale,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { usePlatform } from '../context/PlatformContext';
import type { NormStatus, PeriodKey, PollutantGroup, StandardNature } from '../types/normativa';
import { NORM_STATUS_LABELS } from '../utils/normalize';

type AdminTab = 'normas' | 'contaminantes' | 'documentos' | 'usuarios' | 'auditoria';

export function AdminDashboardPage() {
  const {
    dataset,
    session,
    signOutAdmin,
    addNorm,
    updateNorm,
    deleteNorm,
    addPollutant,
    updateStandardValue,
    addDocument,
    addCategory,
    toggleUserRole,
    auditLogs,
    users,
    isOnline,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<AdminTab>('normas');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Norm form state
  const [normCode, setNormCode] = useState('');
  const [normTitle, setNormTitle] = useState('');
  const [normEntity, setNormEntity] = useState('Ministerio del Ambiente (MINAM)');
  const [normCategory, setNormCategory] = useState('eca');
  const [normYear, setNormYear] = useState('2026');
  const [normDate, setNormDate] = useState('2026-01-15');
  const [normStatus, setNormStatus] = useState<NormStatus>('vigente');
  const [normSummary, setNormSummary] = useState('');
  const [normUrl, setNormUrl] = useState('https://www.gob.pe/minam');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Pollutant form state
  const [polName, setPolName] = useState('');
  const [polFormula, setPolFormula] = useState('');
  const [polCas, setPolCas] = useState('');
  const [polGroup, setPolGroup] = useState<PollutantGroup>('gases');
  const [polDesc, setPolDesc] = useState('');
  const [polToxSource, setPolToxSource] = useState('');

  // Standard update form
  const [stdPollutant, setStdPollutant] = useState('pm25');
  const [stdJurisdiction, setStdJurisdiction] = useState('peru');
  const [stdPeriod, setStdPeriod] = useState<PeriodKey>('24h');
  const [stdValue, setStdValue] = useState('');
  const [stdUnit, setStdUnit] = useState('µg/m³');
  const [stdType, setStdType] = useState<StandardNature>('obligatorio_legal');
  const [stdNormId, setStdNormId] = useState('ds-003-2017-minam');
  const [stdSource, setStdSource] = useState('');

  // Document PDF upload & Category state
  const [docNumber, setDocNumber] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docEntity, setDocEntity] = useState('MINAM');
  const [docCat, setDocCat] = useState('eca');
  const [docYear, setDocYear] = useState('2026');
  const [docDesc, setDocDesc] = useState('');
  const [docUrl, setDocUrl] = useState('https://www.gob.pe/minam');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  if (!session) {
    return <Navigate to="/admin/login" replace />;
  }

  const notify = (res: { ok: boolean; error?: string }, successMsg: string) => {
    if (res.ok) {
      setFeedback({ type: 'ok', text: successMsg });
    } else {
      setFeedback({ type: 'err', text: res.error || 'No se pudo completar la operación.' });
    }
  };

  const handleCreateNorm = (e: React.FormEvent) => {
    e.preventDefault();
    const yr = Number(normYear);
    if (!normCode.trim() || !normTitle.trim() || !normSummary.trim() || Number.isNaN(yr) || yr < 1970 || yr > 2035) {
      setFeedback({ type: 'err', text: 'Completa todos los campos obligatorios con un año válido (1970–2035).' });
      return;
    }
    const id = normCode.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const res = addNorm({
      id: `${id}-${Date.now().toString(36)}`,
      code: normCode.trim(),
      officialTitle: normTitle.trim(),
      shortTitle: normTitle.trim().slice(0, 90),
      categoryId: normCategory,
      jurisdictionId: normCategory === 'internacional' ? 'oms' : 'peru',
      issuingEntity: normEntity.trim(),
      publicationDate: normDate,
      year: yr,
      status: normStatus,
      standardNature: normCategory === 'lmp' ? 'limite_sectorial' : 'obligatorio_legal',
      summary: normSummary.trim(),
      scope: 'Ámbito nacional — registrado desde panel administrativo.',
      officialUrl: normUrl.trim(),
      pollutantIds: [],
    });
    notify(res, `Norma ${normCode.trim()} registrada correctamente.`);
    if (res.ok) {
      setNormCode('');
      setNormTitle('');
      setNormSummary('');
    }
  };

  const handleCreatePollutant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!polName.trim() || !polFormula.trim() || !polCas.trim() || !polDesc.trim()) {
      setFeedback({ type: 'err', text: 'Completa nombre, fórmula química, código CAS y descripción.' });
      return;
    }
    const id = polFormula.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const res = addPollutant({
      id,
      commonName: polName.trim(),
      chemicalFormula: polFormula.trim(),
      casNumber: polCas.trim(),
      synonyms: [polFormula.trim(), polName.trim()],
      group: polGroup,
      classification: 'Contaminante atmosférico registrado por administración',
      description: polDesc.trim(),
      emissionSources: ['Fuentes documentadas en expediente normativo'],
      environmentalEffects: 'Pendiente de ampliación técnica respaldada por fuentes.',
      toxicologySummary: 'Consultar referencia toxicológica oficial adjunta.',
      toxicologySource: polToxSource.trim() || 'Fuente oficial por especificar',
      measurementParameters: ['Concentración en aire ambiente (µg/m³)'],
      monitoringMethods: ['Método normalizado acreditado'],
      protocolIds: ['prot-010-2019'],
      consultCount: 0,
    });
    notify(res, `Contaminante ${polName.trim()} (${polFormula.trim()}) registrado.`);
    if (res.ok) {
      setPolName('');
      setPolFormula('');
      setPolCas('');
      setPolDesc('');
      setPolToxSource('');
    }
  };

  const handleUpdateStandard = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(stdValue);
    if (Number.isNaN(numeric) || numeric <= 0 || !stdSource.trim()) {
      setFeedback({ type: 'err', text: 'Ingresa un valor numérico positivo y una fuente normativa verificable.' });
      return;
    }
    const periodLabels: Record<PeriodKey, string> = {
      '1h': '1 hora',
      '8h': '8 horas',
      '24h': '24 horas',
      mensual: 'Mensual',
      '3m_movil': 'Media móvil 3 meses',
      estacion_pico: 'Estación pico',
      anual: 'Anual',
    };
    const res = updateStandardValue({
      id: `std-${stdJurisdiction}-${stdPollutant}-${stdPeriod}-${Date.now().toString(36)}`,
      pollutantId: stdPollutant,
      jurisdictionId: stdJurisdiction,
      normId: stdNormId,
      parameterLabel: `${stdPollutant.toUpperCase()} (${periodLabels[stdPeriod]})`,
      value: numeric,
      unit: stdUnit,
      averagingPeriod: periodLabels[stdPeriod],
      periodKey: stdPeriod,
      standardType: stdType,
      evaluationCriteria: 'Registrado y verificado por administración',
      analysisMethod: 'Según protocolo y norma de referencia',
      effectiveYear: new Date().getFullYear(),
      isCurrent: true,
      sourceReference: stdSource.trim(),
    });
    notify(res, `Valor normativo (${numeric} ${stdUnit}) guardado correctamente.`);
    if (res.ok) {
      setStdValue('');
      setStdSource('');
    }
  };

  const handleUploadDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNumber.trim() || !docTitle.trim() || !docDesc.trim() || !docUrl.trim()) {
      setFeedback({ type: 'err', text: 'No se permite registrar documentos sin metadatos obligatorios completos.' });
      return;
    }
    if (selectedFile) {
      const isPdfMime = selectedFile.type === 'application/pdf' || selectedFile.name.toLowerCase().endsWith('.pdf');
      if (!isPdfMime) {
        setFeedback({ type: 'err', text: 'Archivo rechazado: solo se admiten documentos en formato PDF válido.' });
        return;
      }
      if (selectedFile.size > 25 * 1024 * 1024) {
        setFeedback({ type: 'err', text: 'Archivo rechazado: el tamaño máximo permitido por PDF es 25 MB.' });
        return;
      }
    }
    const objectUrl = selectedFile ? URL.createObjectURL(selectedFile) : undefined;
    const res = addDocument({
      id: `doc-admin-${Date.now().toString(36)}`,
      categoryId: docCat,
      documentNumber: docNumber.trim(),
      title: docTitle.trim(),
      issuingEntity: docEntity.trim(),
      year: Number(docYear) || undefined,
      description: docDesc.trim(),
      validityStatus: 'vigente',
      validityLabel: 'Vigente',
      fileType: selectedFile ? 'PDF' : 'URL',
      storageUrl: objectUrl,
      officialSourceUrl: docUrl.trim(),
      fileSizeMb: selectedFile ? Number((selectedFile.size / (1024 * 1024)).toFixed(2)) : undefined,
      pollutantIds: [],
    });
    notify(res, `Documento ${docNumber.trim()} incorporado al repositorio.`);
    if (res.ok) {
      setDocNumber('');
      setDocTitle('');
      setDocDesc('');
      setSelectedFile(null);
    }
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim() || !newCatDesc.trim()) {
      setFeedback({ type: 'err', text: 'Ingresa el nombre y descripción de la categoría.' });
      return;
    }
    const slug = newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const res = addCategory({
      id: slug,
      slug,
      name: newCatName.trim(),
      description: newCatDesc.trim(),
      displayOrder: dataset.categories.length + 1,
    });
    notify(res, `Categoría "${newCatName.trim()}" creada correctamente.`);
    if (res.ok) {
      setNewCatName('');
      setNewCatDesc('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-graphite-200 pb-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-institutional-700 mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Módulo 7 · Administración Protegida ({session.mode === 'supabase' ? 'Supabase RLS' : 'Modo Local Verificado'})
          </div>
          <h1 className="text-2xl font-bold text-graphite-950 font-serif">Panel de Administración Normativa</h1>
          <p className="text-xs text-graphite-600 mt-1">
            Sesión autenticada: <strong>{session.fullName}</strong> ({session.email})
          </p>
        </div>
        <button type="button" onClick={signOutAdmin} className="btn-secondary text-xs">
          <LogOut className="w-3.5 h-3.5" />
          Cerrar sesión
        </button>
      </div>

      {!isOnline && (
        <div className="bg-amber-50 border border-amber-300 px-4 py-2.5 text-xs text-amber-950">
          Modo sin conexión detectado: los cambios administrativos locales no se sincronizarán con PostgreSQL/Supabase hasta restablecer la conexión.
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`px-4 py-2.5 text-xs border flex items-center justify-between ${
            feedback.type === 'ok'
              ? 'bg-institutional-50 border-institutional-600/30 text-institutional-950'
              : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {feedback.text}
          </span>
          <button type="button" onClick={() => setFeedback(null)} className="underline text-[11px]">
            Cerrar
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-graphite-200">
        {[
          { id: 'normas' as const, label: 'Normas', icon: Scale },
          { id: 'contaminantes' as const, label: 'Contaminantes y Valores', icon: FlaskConical },
          { id: 'documentos' as const, label: 'PDFs y Categorías', icon: FilePlus2 },
          { id: 'usuarios' as const, label: 'Usuarios y Roles', icon: Users },
          { id: 'auditoria' as const, label: `Auditoría (${auditLogs.length})`, icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                active
                  ? 'border-institutional-800 text-institutional-900 bg-white'
                  : 'border-transparent text-graphite-600 hover:text-graphite-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: NORMAS */}
      {activeTab === 'normas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateNorm} className="editorial-panel p-5 lg:col-span-5 space-y-3">
            <h2 className="text-sm font-semibold text-graphite-950 border-b border-graphite-200 pb-2">
              Registrar nueva norma
            </h2>
            <div>
              <label className="form-label">Número / código oficial *</label>
              <input value={normCode} onChange={(e) => setNormCode(e.target.value)} placeholder="Ej. D.S. N.° 015-2026-MINAM" className="form-input" required />
            </div>
            <div>
              <label className="form-label">Denominación oficial *</label>
              <input value={normTitle} onChange={(e) => setNormTitle(e.target.value)} placeholder="Título oficial completo" className="form-input" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Categoría</label>
                <select value={normCategory} onChange={(e) => setNormCategory(e.target.value)} className="form-input">
                  {dataset.categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Estado de vigencia</label>
                <select value={normStatus} onChange={(e) => setNormStatus(e.target.value as NormStatus)} className="form-input">
                  {(Object.keys(NORM_STATUS_LABELS) as NormStatus[]).map((st) => (
                    <option key={st} value={st}>{NORM_STATUS_LABELS[st].label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Año *</label>
                <input type="number" min={1970} max={2035} value={normYear} onChange={(e) => setNormYear(e.target.value)} className="form-input" required />
              </div>
              <div>
                <label className="form-label">Fecha publicación</label>
                <input type="date" value={normDate} onChange={(e) => setNormDate(e.target.value)} className="form-input" />
              </div>
            </div>
            <div>
              <label className="form-label">Entidad emisora *</label>
              <input value={normEntity} onChange={(e) => setNormEntity(e.target.value)} className="form-input" required />
            </div>
            <div>
              <label className="form-label">Enlace oficial verificable *</label>
              <input type="url" value={normUrl} onChange={(e) => setNormUrl(e.target.value)} className="form-input" required />
            </div>
            <div>
              <label className="form-label">Descripción técnica *</label>
              <textarea rows={3} value={normSummary} onChange={(e) => setNormSummary(e.target.value)} className="form-input" required />
            </div>
            <button type="submit" className="btn-primary w-full text-xs">
              <Plus className="w-3.5 h-3.5" /> Guardar norma verificada
            </button>
          </form>

          <section className="editorial-panel p-5 lg:col-span-7 overflow-x-auto">
            <h2 className="text-sm font-semibold text-graphite-950 border-b border-graphite-200 pb-2 mb-3">
              Normas registradas ({dataset.norms.length})
            </h2>
            <table className="tech-table text-xs">
              <thead>
                <tr>
                  <th>Código / Año</th>
                  <th>Estado</th>
                  <th>Cambiar estado</th>
                  <th className="text-right">Control</th>
                </tr>
              </thead>
              <tbody>
                {dataset.norms.map((n) => (
                  <tr key={n.id}>
                    <td>
                      <div className="font-mono font-semibold text-institutional-900">{n.code}</div>
                      <div className="text-graphite-600 line-clamp-1">{n.shortTitle} ({n.year})</div>
                    </td>
                    <td>
                      <Badge tone={NORM_STATUS_LABELS[n.status].tone}>{NORM_STATUS_LABELS[n.status].label}</Badge>
                    </td>
                    <td>
                      <select
                        aria-label={`Estado de ${n.code}`}
                        value={n.status}
                        onChange={(e) => {
                          const res = updateNorm({ ...n, status: e.target.value as NormStatus });
                          notify(res, `Estado de ${n.code} actualizado.`);
                        }}
                        className="form-input py-1 text-xs"
                      >
                        {(Object.keys(NORM_STATUS_LABELS) as NormStatus[]).map((st) => (
                          <option key={st} value={st}>{NORM_STATUS_LABELS[st].label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="text-right whitespace-nowrap">
                      {confirmDeleteId === n.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              const res = deleteNorm(n.id);
                              setConfirmDeleteId(null);
                              notify(res, `Norma ${n.code} eliminada.`);
                            }}
                            className="btn-danger py-1 px-2 text-[11px]"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="btn-secondary py-1 px-2 text-[11px]"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(n.id)}
                          className="btn-danger py-1 px-2 text-[11px]"
                          title="Eliminar mediante confirmación controlada"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}

      {/* TAB 2: CONTAMINANTES Y ESTÁNDARES */}
      {activeTab === 'contaminantes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleCreatePollutant} className="editorial-panel p-5 space-y-3">
            <h2 className="text-sm font-semibold text-graphite-950 border-b border-graphite-200 pb-2">
              Registrar nuevo contaminante
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Nombre común *</label>
                <input value={polName} onChange={(e) => setPolName(e.target.value)} placeholder="Ej. Amoníaco" className="form-input" required />
              </div>
              <div>
                <label className="form-label">Fórmula química *</label>
                <input value={polFormula} onChange={(e) => setPolFormula(e.target.value)} placeholder="Ej. NH3" className="form-input" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Código CAS *</label>
                <input value={polCas} onChange={(e) => setPolCas(e.target.value)} placeholder="Ej. 7664-41-7" className="form-input" required />
              </div>
              <div>
                <label className="form-label">Grupo / Categoría</label>
                <select value={polGroup} onChange={(e) => setPolGroup(e.target.value as PollutantGroup)} className="form-input">
                  <option value="material_particulado">Material particulado</option>
                  <option value="gases">Gases</option>
                  <option value="metales">Metales</option>
                  <option value="cov">COV</option>
                  <option value="inorganicos">Compuestos inorgánicos</option>
                  <option value="otros">Otros</option>
                </select>
              </div>
            </div>
            <div>
              <label className="form-label">Descripción técnica *</label>
              <textarea rows={3} value={polDesc} onChange={(e) => setPolDesc(e.target.value)} className="form-input" required />
            </div>
            <div>
              <label className="form-label">Fuente toxicológica verificable</label>
              <input value={polToxSource} onChange={(e) => setPolToxSource(e.target.value)} placeholder="Ej. WHO / ATSDR / IARC" className="form-input" />
            </div>
            <button type="submit" className="btn-primary text-xs">
              <Plus className="w-3.5 h-3.5" /> Registrar contaminante
            </button>
          </form>

          <form onSubmit={handleUpdateStandard} className="editorial-panel p-5 space-y-3">
            <h2 className="text-sm font-semibold text-graphite-950 border-b border-graphite-200 pb-2">
              Registrar / actualizar valor normativo (ECA o Internacional)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Contaminante</label>
                <select value={stdPollutant} onChange={(e) => setStdPollutant(e.target.value)} className="form-input">
                  {dataset.pollutants.map((p) => (
                    <option key={p.id} value={p.id}>{p.chemicalFormula} — {p.commonName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Jurisdicción</label>
                <select value={stdJurisdiction} onChange={(e) => setStdJurisdiction(e.target.value)} className="form-input">
                  {dataset.jurisdictions.map((j) => (
                    <option key={j.id} value={j.id}>{j.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="form-label">Valor numérico *</label>
                <input type="number" step="any" min="0" value={stdValue} onChange={(e) => setStdValue(e.target.value)} className="form-input" required />
              </div>
              <div>
                <label className="form-label">Unidad</label>
                <select value={stdUnit} onChange={(e) => setStdUnit(e.target.value)} className="form-input">
                  <option value="µg/m³">µg/m³</option>
                  <option value="mg/m³">mg/m³</option>
                  <option value="ppm">ppm</option>
                  <option value="ppb">ppb</option>
                </select>
              </div>
              <div>
                <label className="form-label">Periodo</label>
                <select value={stdPeriod} onChange={(e) => setStdPeriod(e.target.value as PeriodKey)} className="form-input">
                  <option value="anual">Anual</option>
                  <option value="24h">24 horas</option>
                  <option value="8h">8 horas</option>
                  <option value="1h">1 hora</option>
                  <option value="mensual">Mensual</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Tipo de estándar</label>
                <select value={stdType} onChange={(e) => setStdType(e.target.value as StandardNature)} className="form-input">
                  <option value="obligatorio_legal">Obligatorio legal</option>
                  <option value="valor_guia_internacional">Valor guía internacional</option>
                  <option value="valor_recomendado">Valor recomendado</option>
                  <option value="valor_objetivo">Valor objetivo</option>
                </select>
              </div>
              <div>
                <label className="form-label">Norma fuente</label>
                <select value={stdNormId} onChange={(e) => setStdNormId(e.target.value)} className="form-input">
                  {dataset.norms.map((n) => (
                    <option key={n.id} value={n.id}>{n.code}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="form-label">Referencia verificable *</label>
              <input value={stdSource} onChange={(e) => setStdSource(e.target.value)} placeholder="Ej. D.S. N.° 003-2017-MINAM, Anexo" className="form-input" required />
            </div>
            <button type="submit" className="btn-primary text-xs">
              <Plus className="w-3.5 h-3.5" /> Guardar valor normativo
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: DOCUMENTOS PDF Y CATEGORÍAS */}
      {activeTab === 'documentos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleUploadDocument} className="editorial-panel p-5 lg:col-span-7 space-y-3">
            <h2 className="text-sm font-semibold text-graphite-950 border-b border-graphite-200 pb-2">
              Cargar documento PDF con metadatos obligatorios
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Número de documento *</label>
                <input value={docNumber} onChange={(e) => setDocNumber(e.target.value)} placeholder="Ej. R.M. N.° 210-2026-MINAM" className="form-input" required />
              </div>
              <div>
                <label className="form-label">Categoría</label>
                <select value={docCat} onChange={(e) => setDocCat(e.target.value)} className="form-input">
                  {dataset.categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="form-label">Título del documento *</label>
              <input value={docTitle} onChange={(e) => setDocTitle(e.target.value)} className="form-input" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Entidad emisora *</label>
                <input value={docEntity} onChange={(e) => setDocEntity(e.target.value)} className="form-input" required />
              </div>
              <div>
                <label className="form-label">Año</label>
                <input type="number" min={1970} max={2035} value={docYear} onChange={(e) => setDocYear(e.target.value)} className="form-input" />
              </div>
            </div>
            <div>
              <label className="form-label">Enlace a fuente oficial *</label>
              <input type="url" value={docUrl} onChange={(e) => setDocUrl(e.target.value)} className="form-input" required />
            </div>
            <div>
              <label className="form-label">Descripción técnica *</label>
              <textarea rows={2} value={docDesc} onChange={(e) => setDocDesc(e.target.value)} className="form-input" required />
            </div>
            <div>
              <label className="form-label">Archivo PDF (máx. 25 MB, validación MIME estricta)</label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                className="form-input text-xs"
              />
            </div>
            <button type="submit" className="btn-primary text-xs">
              <FilePlus2 className="w-3.5 h-3.5" /> Registrar documento en repositorio
            </button>
          </form>

          <form onSubmit={handleCreateCategory} className="editorial-panel p-5 lg:col-span-5 space-y-3">
            <h2 className="text-sm font-semibold text-graphite-950 border-b border-graphite-200 pb-2">
              Administrar categorías ({dataset.categories.length})
            </h2>
            <div>
              <label className="form-label">Nueva categoría *</label>
              <input value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="Ej. Guías Técnicas" className="form-input" required />
            </div>
            <div>
              <label className="form-label">Descripción *</label>
              <textarea rows={2} value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} className="form-input" required />
            </div>
            <button type="submit" className="btn-secondary text-xs">
              <Plus className="w-3.5 h-3.5" /> Añadir categoría
            </button>

            <ul className="divide-y divide-graphite-100 pt-3 border-t border-graphite-200 text-xs">
              {dataset.categories.map((c) => (
                <li key={c.id} className="py-2">
                  <div className="font-semibold text-graphite-900">{c.name}</div>
                  <div className="text-graphite-500">{c.description}</div>
                </li>
              ))}
            </ul>
          </form>
        </div>
      )}

      {/* TAB 4: USUARIOS */}
      {activeTab === 'usuarios' && (
        <section className="editorial-panel p-5 overflow-x-auto">
          <h2 className="text-sm font-semibold text-graphite-950 border-b border-graphite-200 pb-2 mb-3">
            Gestión de usuarios y permisos (RBAC / Supabase RLS)
          </h2>
          <table className="tech-table text-xs">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Institución</th>
                <th>Rol actual</th>
                <th className="text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="font-semibold text-graphite-900">{u.fullName}</td>
                  <td className="font-mono">{u.email}</td>
                  <td>{u.institution}</td>
                  <td>
                    <Badge tone={u.role === 'admin' ? 'green' : 'slate'}>
                      {u.role === 'admin' ? 'Administrador' : 'Consulta (Viewer)'}
                    </Badge>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => {
                        const res = toggleUserRole(u.id);
                        notify(res, `Rol de ${u.email} actualizado.`);
                      }}
                      className="btn-secondary py-1 px-2.5 text-xs"
                    >
                      Cambiar rol
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* TAB 5: AUDITORÍA */}
      {activeTab === 'auditoria' && (
        <section className="editorial-panel p-5 overflow-x-auto">
          <h2 className="text-sm font-semibold text-graphite-950 border-b border-graphite-200 pb-2 mb-3">
            Registro de actividad y trazabilidad de modificaciones
          </h2>
          <table className="tech-table text-xs">
            <thead>
              <tr>
                <th>Fecha / Hora</th>
                <th>Actor</th>
                <th>Acción</th>
                <th>Entidad</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="font-mono whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString('es-PE')}
                  </td>
                  <td className="font-mono">{log.actorEmail}</td>
                  <td>
                    <Badge tone={log.action === 'DELETE' ? 'red' : log.action === 'CREATE' ? 'green' : 'blue'}>
                      {log.action}
                    </Badge>
                  </td>
                  <td className="font-mono">{log.entityType}</td>
                  <td>{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
