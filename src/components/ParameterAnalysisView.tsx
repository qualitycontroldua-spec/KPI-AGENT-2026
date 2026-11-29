import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { MonthlyPivotRow, ParameterStats } from '../types/kpi';
import { formatMetricValue } from '../utils/kpiParser';
import { EditableText } from './EditableText';

interface ParameterAnalysisViewProps {
  parameterStats: ParameterStats[];
  monthlyPivot: MonthlyPivotRow[];
  activeParameter: string;
  onSelectParameter: (parameter: string) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateParameterLabel: (parameterKey: string, label: string) => void;
}

export function ParameterAnalysisView({
  parameterStats,
  monthlyPivot,
  activeParameter,
  onSelectParameter,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateParameterLabel,
}: ParameterAnalysisViewProps) {
  const stat =
    parameterStats.find((s) => s.parameter === activeParameter) ?? parameterStats[0];
  const statLabel = texts.parameterLabels[stat.parameter] ?? stat.label;

  const rows = monthlyPivot.map((m) => ({
    bulan: m.bulan,
    shortLabel: m.shortLabel,
    entry: m.metrics[stat.parameter],
  }));

  const maxBarScale = (() => {
    const values = rows
      .map((r) => r.entry?.actualValue)
      .filter((v): v is number => v !== null && v !== undefined);
    const maxActual =
      values.length > 0 ? Math.max(...values, stat.targetValue) : stat.targetValue;
    if (stat.unit === '%' || stat.unit === 'Pts') return 100;
    if (stat.comparisonMode === 'max') return Math.max(stat.targetValue * 1.25, maxActual);
    return Math.ceil((maxActual * 1.1) / 10) * 10;
  })();

  return (
    <div className="space-y-6">
      {/* Parameter selector tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
        <div className="space-y-1">
          <div>
            <EditableText
              as="h2"
              value={texts.kpiParameterTitle}
              onChange={(v) => onUpdateText('kpiParameterTitle', v)}
              isEditing={isEditMode}
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
              ariaLabel="Edit judul Analisis Parameter"
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1">
            <EditableText
              value={texts.kpiParameterSubtitlePrefix}
              onChange={(v) => onUpdateText('kpiParameterSubtitlePrefix', v)}
              isEditing={isEditMode}
              ariaLabel="Edit subjudul Analisis Parameter"
            />
            <span>{stat.targetDisplay}.</span>
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/80 rounded-lg"
          role="tablist"
          aria-label="Pilih parameter analisis"
        >
          {parameterStats.map((item) => {
            const active = item.parameter === stat.parameter;
            const itemLabel = texts.parameterLabels[item.parameter] ?? item.label;

            if (isEditMode) {
              return (
                <div
                  key={item.parameter}
                  onClick={() => onSelectParameter(item.parameter)}
                  className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    active ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <EditableText
                    value={itemLabel}
                    onChange={(v) => onUpdateParameterLabel(item.parameter, v)}
                    isEditing={true}
                    className="text-xs font-medium"
                    ariaLabel={`Edit label parameter ${itemLabel}`}
                  />
                </div>
              );
            }

            return (
              <button
                key={item.parameter}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectParameter(item.parameter)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {itemLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 key summary figures */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Rata-rata 2026</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {stat.averageDisplay}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Target {stat.targetDisplay}
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {stat.comparisonMode === 'min' ? 'Capaian Tertinggi' : 'Catatan Terbaik'}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {stat.comparisonMode === 'min'
              ? formatMetricValue(stat.max, stat.unit, stat.unit === '/ Day' ? 0 : 2)
              : formatMetricValue(stat.min, stat.unit, 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Bulan:{' '}
            <span className="font-medium text-slate-700 dark:text-slate-200">{stat.bestMonth ?? '—'}</span>
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {stat.comparisonMode === 'min'
              ? 'Capaian Terendah'
              : 'Keterlambatan Tertinggi'}
          </p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {stat.comparisonMode === 'min'
              ? formatMetricValue(stat.min, stat.unit, stat.unit === '/ Day' ? 0 : 2)
              : formatMetricValue(stat.max, stat.unit, 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Bulan:{' '}
            <span className="font-medium text-slate-700 dark:text-slate-200">{stat.lowestMonth ?? '—'}</span>
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tingkat Kepatuhan</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {stat.complianceRate !== null ? `${stat.complianceRate}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {stat.metCount} dari {stat.filledCount} bulan terisi lulus
          </p>
        </div>
      </div>

      {/* Horizontal bar comparison table */}
      <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex flex-wrap items-center gap-1.5">
            <EditableText
              value={texts.kpiParameterComparisonPrefix}
              onChange={(v) => onUpdateText('kpiParameterComparisonPrefix', v)}
              isEditing={isEditMode}
              ariaLabel="Edit judul perbandingan bulanan"
            />
            <span>—</span>
            <span>{statLabel}</span>
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Garis target: {stat.targetDisplay}
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {rows.map(({ bulan, entry }) => {
            const val = entry?.actualValue ?? null;
            const status = entry?.status ?? 'pending';
            const barWidthPct =
              val !== null && maxBarScale > 0
                ? Math.min(100, Math.max(2, (val / maxBarScale) * 100))
                : 0;
            const targetLinePct =
              maxBarScale > 0
                ? Math.min(100, (stat.targetValue / maxBarScale) * 100)
                : 0;

            return (
              <div
                key={bulan}
                className="px-5 py-3 grid grid-cols-1 md:grid-cols-12 items-center gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <div className="md:col-span-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                  {bulan}
                </div>

                <div className="md:col-span-5">
                  <div className="relative h-5 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    {val !== null ? (
                      <div
                        className={`h-full rounded transition-all duration-200 ${
                          status === 'missed' ? 'bg-red-600' : 'bg-blue-600'
                        }`}
                        style={{ width: `${val === 0 ? 1.5 : barWidthPct}%` }}
                      />
                    ) : (
                      <div className="h-full w-full flex items-center px-2 text-[11px] text-slate-400 dark:text-slate-500">
                        Belum diisi
                      </div>
                    )}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-teal-700 dark:bg-teal-400"
                      style={{ left: `${targetLinePct}%` }}
                      title={`Target: ${stat.targetDisplay}`}
                    />
                  </div>
                </div>

                <div className="md:col-span-2 text-right font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {entry?.actualDisplay ?? '—'}
                </div>

                <div className="md:col-span-2 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                  {entry?.deltaDisplay ?? '—'}
                </div>

                <div className="md:col-span-1 flex md:justify-end">
                  {status === 'met' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lulus</span>
                    </span>
                  ) : status === 'missed' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-400">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lewat</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kosong</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
