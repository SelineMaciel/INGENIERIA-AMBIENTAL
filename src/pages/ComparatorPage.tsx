import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../components/ui/Badge';
import { usePlatform } from '../context/PlatformContext';
import type { PeriodKey } from '../types/normativa';
import { STANDARD_NATURE_LABELS } from '../utils/normalize';

const PERIOD_LABELS: Record<PeriodKey, string> = {
  anual: 'Anual',
  '24h': '24 horas',
  '8h': '8 horas',
  '1h': '1 hora',
  mensual: 'Mensual',
  '3m_movil': 'Media móvil 3 meses',
  estacion_pico: 'Estación pico (6 meses)',
};

const JURISDICTION_COLORS: Record<string, string> = {
  peru: '#14452F',
  oms: '#1D4E89',
  'usa-epa': '#8C3B2B',
  ue: '#5B5F97',
  canada: '#4A6D7C',
};

export function ComparatorPage() {
  const { dataset } = usePlatform();

  const [selectedPollutantId, setSelectedPollutantId] = useState<string>('pm25');
  const [selectedPeriodKey, setSelectedPeriodKey] = useState<PeriodKey>('24h');
  const [selectedUnit, setSelectedUnit] = useState<string>('µg/m³');
  const [selectedJurisdictions, setSelectedJurisdictions] = useState<string[]>([
    'peru',
    'oms',
    'usa-epa',
    'ue',
  ]);
  const [includeHistorical, setIncludeHistorical] = useState<boolean>(false);

  const selectedPollutant = useMemo(
    () => dataset.pollutants.find((p) => p.id === selectedPollutantId) ?? dataset.pollutants[0],
    [dataset.pollutants, selectedPollutantId],
  );

  // All standards for the selected pollutant
  const pollutantStandards = useMemo(
    () => dataset.standards.filter((s) => s.pollutantId === selectedPollutantId),
    [dataset.standards, selectedPollutantId],
  );

  // Available periods for this pollutant
  const availablePeriods = useMemo(() => {
    const keys = Array.from(new Set(pollutantStandards.map((s) => s.periodKey)));
    return keys;
  }, [pollutantStandards]);

  // Keep period valid when switching pollutant
  const effectivePeriodKey: PeriodKey = availablePeriods.includes(selectedPeriodKey)
    ? selectedPeriodKey
    : availablePeriods[0] ?? '24h';

  // Available units for pollutant + period
  const availableUnits = useMemo(() => {
    const units = Array.from(
      new Set(
        pollutantStandards
          .filter((s) => s.periodKey === effectivePeriodKey)
          .map((s) => s.unit),
      ),
    );
    return units;
  }, [pollutantStandards, effectivePeriodKey]);

  const effectiveUnit = availableUnits.includes(selectedUnit)
    ? selectedUnit
    : availableUnits[0] ?? 'µg/m³';

  // Strictly comparable standards: SAME pollutant, SAME averaging period, SAME unit, selected jurisdictions
  const comparableStandards = useMemo(() => {
    return pollutantStandards
      .filter((s) => {
        if (!selectedJurisdictions.includes(s.jurisdictionId)) return false;
        if (!includeHistorical && !s.isCurrent) return false;
        return s.periodKey === effectivePeriodKey && s.unit === effectiveUnit;
      })
      .sort((a, b) => a.value - b.value);
  }, [pollutantStandards, selectedJurisdictions, includeHistorical, effectivePeriodKey, effectiveUnit]);

  // Incompatible standards (different period OR different unit) — quarantined to prevent invalid comparisons!
  const incompatibleStandards = useMemo(() => {
    return pollutantStandards.filter((s) => {
      if (!selectedJurisdictions.includes(s.jurisdictionId)) return false;
      if (!includeHistorical && !s.isCurrent) return false;
      return s.periodKey !== effectivePeriodKey || s.unit !== effectiveUnit;
    });
  }, [pollutantStandards, selectedJurisdictions, includeHistorical, effectivePeriodKey, effectiveUnit]);

  // Strictest standard & percentage gap calculations
  const strictestStandard = comparableStandards[0] ?? null;

  const chartData = useMemo(() => {
    return comparableStandards.map((s) => {
      const jur = dataset.jurisdictions.find((j) => j.id === s.jurisdictionId);
      const norm = dataset.norms.find((n) => n.id === s.normId);
      const pctDiff =
        strictestStandard && strictestStandard.value > 0
          ? ((s.value - strictestStandard.value) / strictestStandard.value) * 100
          : 0;
      return {
        id: s.id,
        label: `${jur?.name ?? s.jurisdictionId} (${s.effectiveYear})`,
        shortLabel: `${jur?.code ?? s.jurisdictionId} ${s.effectiveYear}`,
        value: s.value,
        unit: s.unit,
        jurisdictionId: s.jurisdictionId,
        standardType: s.standardType,
        normCode: norm?.code ?? s.normId,
        pctDiff,
        ratio: strictestStandard && strictestStandard.value > 0 ? s.value / strictestStandard.value : 1,
        sourceReference: s.sourceReference,
        evaluationCriteria: s.evaluationCriteria,
      };
    });
  }, [comparableStandards, dataset.jurisdictions, dataset.norms, strictestStandard]);

  // Historical evolution for Peru (same pollutant, same period, same unit across years)
  const peruHistoricalData = useMemo(() => {
    return pollutantStandards
      .filter(
        (s) =>
          s.jurisdictionId === 'peru' &&
          s.periodKey === effectivePeriodKey &&
          s.unit === effectiveUnit,
      )
      .sort((a, b) => a.effectiveYear - b.effectiveYear)
      .map((s) => ({
        year: String(s.effectiveYear),
        value: s.value,
        norm: dataset.norms.find((n) => n.id === s.normId)?.code ?? s.normId,
        status: s.isCurrent ? 'Vigente' : 'Histórico / Derogado',
      }));
  }, [pollutantStandards, effectivePeriodKey, effectiveUnit, dataset.norms]);

  const toggleJurisdiction = (id: string) => {
    setSelectedJurisdictions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-graphite-200 pb-4">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-institutional-700 mb-1">
          Módulo 3 · Análisis Comparativo Técnico
        </div>
        <h1 className="text-2xl font-bold text-graphite-950 font-serif">
          Comparador de Normativa Nacional e Internacional
        </h1>
        <p className="text-sm text-graphite-600 mt-1 max-w-3xl">
          Contrasta los Estándares de Calidad Ambiental (ECA) del Perú frente a las guías sanitarias de la OMS (2021), los NAAQS de US EPA y las directivas de la Unión Europea. La plataforma impide comparar directamente valores con distinto periodo de evaluación o unidad de medida.
        </p>
      </div>

      {/* Dynamic Filters Panel */}
      <section className="editorial-panel p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="form-label" htmlFor="cmp-pollutant">Contaminante</label>
            <select
              id="cmp-pollutant"
              value={selectedPollutantId}
              onChange={(e) => setSelectedPollutantId(e.target.value)}
              className="form-input"
            >
              {dataset.pollutants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.chemicalFormula} — {p.commonName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="cmp-period">Periodo de evaluación</label>
            <select
              id="cmp-period"
              value={effectivePeriodKey}
              onChange={(e) => setSelectedPeriodKey(e.target.value as PeriodKey)}
              className="form-input"
            >
              {availablePeriods.map((pk) => (
                <option key={pk} value={pk}>
                  {PERIOD_LABELS[pk]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="cmp-unit">Unidad de medida</label>
            <select
              id="cmp-unit"
              value={effectiveUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="form-input"
            >
              {availableUnits.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <label className="inline-flex items-center gap-2 text-xs text-graphite-800 border border-graphite-300 px-3 py-2 cursor-pointer bg-graphite-50">
              <input
                type="checkbox"
                checked={includeHistorical}
                onChange={(e) => setIncludeHistorical(e.target.checked)}
                className="accent-institutional-800"
              />
              Incluir normas derogadas / históricas
            </label>
          </div>
        </div>

        {/* Jurisdiction multi-select */}
        <div className="pt-3 border-t border-graphite-100 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-graphite-600">
            Jurisdicciones / Organismos:
          </span>
          {['peru', 'oms', 'usa-epa', 'ue'].map((jurId) => {
            const jur = dataset.jurisdictions.find((j) => j.id === jurId);
            if (!jur) return null;
            const active = selectedJurisdictions.includes(jurId);
            return (
              <button
                key={jurId}
                type="button"
                onClick={() => toggleJurisdiction(jurId)}
                className={`px-3 py-1 text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-institutional-800 text-white border-institutional-900'
                    : 'bg-white text-graphite-700 border-graphite-300 hover:bg-graphite-50'
                }`}
              >
                {jur.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Strictness highlight banner */}
      {strictestStandard && (
        <section className="bg-institutional-50 border border-institutional-600/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-institutional-800 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-institutional-950">
                Referencia más estricta para {selectedPollutant.commonName} ({PERIOD_LABELS[effectivePeriodKey]}, {effectiveUnit}):
              </span>{' '}
              <span className="font-mono font-bold text-institutional-900">
                {strictestStandard.value} {strictestStandard.unit}
              </span>{' '}
              — {dataset.jurisdictions.find((j) => j.id === strictestStandard.jurisdictionId)?.name} (
              {dataset.norms.find((n) => n.id === strictestStandard.normId)?.code})
            </div>
          </div>
          <Badge tone={STANDARD_NATURE_LABELS[strictestStandard.standardType].tone}>
            {STANDARD_NATURE_LABELS[strictestStandard.standardType].label}
          </Badge>
        </section>
      )}

      {/* Charts grid: Bar Comparison + Historical Evolution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="editorial-panel p-5 lg:col-span-7">
          <div className="editorial-section-header">
            <div>
              <h2 className="text-base font-semibold text-graphite-900">
                Comparación directa: {selectedPollutant.chemicalFormula} ({PERIOD_LABELS[effectivePeriodKey]})
              </h2>
              <p className="text-xs text-graphite-500">
                Unidad estricta: <strong className="font-mono">{effectiveUnit}</strong> · Menor valor indica mayor exigencia protectora
              </p>
            </div>
          </div>

          {chartData.length === 0 ? (
            <div className="py-12 text-center text-sm text-graphite-600">
              No existen estándares comparables con el periodo y unidad seleccionados. Ajusta los filtros superiores.
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#E4E7EB" vertical={false} />
                  <XAxis dataKey="shortLabel" tick={{ fontSize: 11, fill: '#323F4B' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#52606D' }}
                    label={{ value: effectiveUnit, angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: '#52606D' } }}
                  />
                  <Tooltip
                    contentStyle={{ border: '1px solid #CBD2D9', borderRadius: 0, fontSize: 12 }}
                    formatter={(value: number) => [`${value} ${effectiveUnit}`, 'Límite / Guía']}
                  />
                  <Bar dataKey="value" name={`Valor (${effectiveUnit})`} barSize={42}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.id}
                        fill={JURISDICTION_COLORS[entry.jurisdictionId] ?? '#3E4C59'}
                        fillOpacity={entry.standardType === 'referencial_historico' ? 0.55 : 1}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-graphite-100 text-[11px] text-graphite-500 flex flex-wrap justify-between gap-2">
            <span>Periodo: {PERIOD_LABELS[effectivePeriodKey]} · Unidad: {effectiveUnit}</span>
            <span>Fuentes: D.S. 003-2017 / 011-2023-MINAM, OMS (2021), US EPA NAAQS, Dir. UE 2008/50/CE</span>
          </div>
        </section>

        <section className="editorial-panel p-5 lg:col-span-5">
          <div className="editorial-section-header">
            <div>
              <h2 className="text-base font-semibold text-graphite-900">
                Evolución histórica en el Perú ({selectedPollutant.chemicalFormula})
              </h2>
              <p className="text-xs text-graphite-500">
                Trayectoria del estándar peruano ({PERIOD_LABELS[effectivePeriodKey]}, {effectiveUnit})
              </p>
            </div>
          </div>

          {peruHistoricalData.length < 2 ? (
            <div className="py-10 px-4 bg-graphite-50 border border-graphite-200 text-xs text-graphite-600 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-graphite-800">
                <Info className="w-4 h-4 text-institutional-800" />
                Serie histórica de punto único para este filtro
              </div>
              <p>
                Para {selectedPollutant.commonName} en periodo <strong>{PERIOD_LABELS[effectivePeriodKey]}</strong> ({effectiveUnit}) se registra {peruHistoricalData.length === 1 ? `un único valor normativo en el Perú (${peruHistoricalData[0].value} ${effectiveUnit} — ${peruHistoricalData[0].norm}, ${peruHistoricalData[0].year})` : 'ausencia de serie histórica comparable en el Perú'}. Prueba con <strong>SO2 (24h)</strong>, <strong>PM10 (24h)</strong>, <strong>PM2.5 (24h/Anual)</strong>, <strong>O3 (8h)</strong> o <strong>As (24h)</strong> para observar la evolución temporal peruana.
              </p>
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={peruHistoricalData} margin={{ top: 12, right: 24, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#E4E7EB" />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#323F4B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#52606D' }} />
                  <Tooltip
                    contentStyle={{ border: '1px solid #CBD2D9', borderRadius: 0, fontSize: 12 }}
                    formatter={(val: number) => [`${val} ${effectiveUnit}`, 'ECA Perú']}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#14452F"
                    strokeWidth={2.5}
                    dot={{ r: 5, fill: '#14452F', strokeWidth: 2, stroke: '#ffffff' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-3 pt-3 border-t border-graphite-100 text-[11px] text-graphite-500">
            Incluye antecedentes verificados (R.M. 315-96-EM/VMM Anexo 3, D.S. 074-2001-PCM) y normas vigentes (D.S. 003-2017-MINAM, D.S. 011-2023-MINAM).
          </div>
        </section>
      </div>

      {/* Warning box for non-comparable standards (different period or unit) */}
      {incompatibleStandards.length > 0 && (
        <section className="bg-amber-50 border border-amber-300 p-4 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950">
              <h3 className="font-semibold">
                Estándares excluidos del gráfico por diferencia de periodo de evaluación o unidad ({incompatibleStandards.length})
              </h3>
              <p className="mt-0.5 text-amber-900">
                Por rigor técnico, estos valores existen para <strong>{selectedPollutant.commonName}</strong> pero <strong>no deben compararse gráficamente</strong> contra {PERIOD_LABELS[effectivePeriodKey]} en {effectiveUnit} sin conversión termodinámica o equivalencia estadística documentada:
              </p>
            </div>
          </div>
          <div className="overflow-x-auto bg-white border border-amber-200">
            <table className="tech-table text-xs">
              <thead>
                <tr>
                  <th>Jurisdicción</th>
                  <th>Valor</th>
                  <th>Unidad</th>
                  <th>Periodo</th>
                  <th>Naturaleza</th>
                  <th>Motivo de no comparación directa</th>
                </tr>
              </thead>
              <tbody>
                {incompatibleStandards.map((s) => {
                  const jur = dataset.jurisdictions.find((j) => j.id === s.jurisdictionId);
                  const diffPeriod = s.periodKey !== effectivePeriodKey;
                  const diffUnit = s.unit !== effectiveUnit;
                  return (
                    <tr key={s.id}>
                      <td className="font-medium">{jur?.name} ({s.effectiveYear})</td>
                      <td className="font-mono font-semibold tabular-nums">{s.value}</td>
                      <td className="font-mono">{s.unit}</td>
                      <td>{s.averagingPeriod}</td>
                      <td>
                        <Badge tone={STANDARD_NATURE_LABELS[s.standardType].tone}>
                          {STANDARD_NATURE_LABELS[s.standardType].short}
                        </Badge>
                      </td>
                      <td className="text-amber-900">
                        {[
                          diffPeriod ? `Periodo distinto (${s.averagingPeriod} vs. ${PERIOD_LABELS[effectivePeriodKey]})` : null,
                          diffUnit ? `Unidad distinta (${s.unit} vs. ${effectiveUnit})` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Comparative technical table with percentage gaps */}
      <section className="editorial-panel p-5">
        <div className="editorial-section-header">
          <div>
            <h2 className="text-base font-semibold text-graphite-900">
              Tabla comparativa y brechas porcentuales ({selectedPollutant.commonName})
            </h2>
            <p className="text-xs text-graphite-500">
              Comparación verificada en {PERIOD_LABELS[effectivePeriodKey]} ({effectiveUnit}) con distinción jurídica
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="tech-table">
            <thead>
              <tr>
                <th>Jurisdicción / Organismo</th>
                <th>Norma fuente</th>
                <th>Año</th>
                <th>Naturaleza jurídica</th>
                <th className="text-right">Valor ({effectiveUnit})</th>
                <th className="text-right">Brecha vs. más estricto</th>
                <th>Criterio de evaluación y referencia</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((row, idx) => {
                const nature = STANDARD_NATURE_LABELS[row.standardType];
                return (
                  <tr key={row.id}>
                    <td className="font-semibold text-graphite-900">
                      {row.label}
                      {idx === 0 && (
                        <span className="ml-2 text-[10px] uppercase font-bold text-institutional-800 bg-institutional-50 border border-institutional-600/30 px-1.5 py-0.5">
                          Más estricto
                        </span>
                      )}
                    </td>
                    <td className="font-mono text-xs">{row.normCode}</td>
                    <td className="font-mono text-xs tabular-nums">{row.label.match(/\((\d{4})\)/)?.[1]}</td>
                    <td>
                      <Badge tone={nature.tone}>{nature.label}</Badge>
                    </td>
                    <td className="text-right font-mono font-bold tabular-nums text-graphite-950">
                      {row.value} {row.unit}
                    </td>
                    <td className="text-right font-mono text-xs tabular-nums">
                      {idx === 0 ? (
                        <span className="text-institutional-800 font-semibold">Referencia base (0%)</span>
                      ) : (
                        <span>
                          +{row.pctDiff.toFixed(0)}% ({row.ratio.toFixed(2)}×)
                        </span>
                      )}
                    </td>
                    <td className="text-xs text-graphite-600">
                      <div>{row.evaluationCriteria}</div>
                      <div className="text-[11px] text-graphite-500 mt-0.5">{row.sourceReference}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
