import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import {
  AttainmentStatus,
  MonthlyPivotRow,
  ParameterStats,
} from '../types/kpi';
import { EditableText } from './EditableText';

interface KpiSummaryStripProps {
  parameterStats: ParameterStats[];
  selectedMonthRow: MonthlyPivotRow | null;
  activeParameter: string;
  onSelectParameter: (parameter: string) => void;
  parameterLabels: Record<string, string>;
  isEditMode: boolean;
  onUpdateParameterLabel: (parameterKey: string, label: string) => void;
}

function StatusLabel({ status }: { status: AttainmentStatus }) {
  if (status === 'met') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Tercapai</span>
      </span>
    );
  }
  if (status === 'missed') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-400">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Di Bawah Target</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Belum Diisi</span>
    </span>
  );
}

export function KpiSummaryStrip({
  parameterStats,
  selectedMonthRow,
  activeParameter,
  onSelectParameter,
  parameterLabels,
  isEditMode,
  onUpdateParameterLabel,
}: KpiSummaryStripProps) {
  return (
    <section aria-label="Ringkasan lima indikator KPI utama">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {parameterStats.map((stat) => {
          const monthEntry = selectedMonthRow
            ? selectedMonthRow.metrics[stat.parameter]
            : undefined;
          const isSelected = activeParameter === stat.parameter;
          const displayLabel = parameterLabels[stat.parameter] ?? stat.label;

          const displayValue = selectedMonthRow
            ? (monthEntry?.actualDisplay ?? 'Belum diisi')
            : stat.averageDisplay;

          const targetLabel = selectedMonthRow
            ? (monthEntry?.targetDisplay ?? stat.targetDisplay)
            : stat.targetDisplay;

          let status: AttainmentStatus = 'pending';
          if (selectedMonthRow) {
            status = monthEntry?.status ?? 'pending';
          } else if (stat.average !== null) {
            status =
              stat.comparisonMode === 'min'
                ? stat.average >= stat.targetValue
                  ? 'met'
                  : 'missed'
                : stat.average <= stat.targetValue
                  ? 'met'
                  : 'missed';
          }

          let subDetail = '';
          if (selectedMonthRow) {
            subDetail = monthEntry?.deltaDisplay ?? 'Menunggu input';
          } else if (stat.average !== null) {
            const diff =
              stat.comparisonMode === 'min'
                ? stat.average - stat.targetValue
                : stat.targetValue - stat.average;
            if (stat.comparisonMode === 'max') {
              subDetail =
                stat.average === 0
                  ? '0 Mnt rata-rata'
                  : `Sisa batas ${diff.toFixed(1)} Mnt`;
            } else {
              const sign = diff >= 0 ? '+' : '';
              subDetail =
                stat.unit === '%'
                  ? `${sign}${diff.toFixed(2)}% vs target`
                  : stat.unit === '/ Day'
                    ? `${sign}${diff.toFixed(1)} / Day vs target`
                    : `${sign}${diff.toFixed(2)} vs target`;
            }
          } else {
            subDetail = 'Belum ada data';
          }

          const cardClass = `text-left rounded-xl p-4 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border shadow-2xs transition-colors ${
            isSelected
              ? 'border-blue-600 ring-1 ring-blue-600/20'
              : 'border-white/75 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600'
          }`;

          const cardBody = (
            <>
              <div className="flex items-center justify-between gap-2">
                {isEditMode ? (
                  <EditableText
                    value={displayLabel}
                    onChange={(v) => onUpdateParameterLabel(stat.parameter, v)}
                    isEditing={true}
                    className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                    ariaLabel={`Edit label indikator ${displayLabel}`}
                  />
                ) : (
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                    {displayLabel}
                  </span>
                )}
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap">
                  {selectedMonthRow
                    ? selectedMonthRow.shortLabel
                    : `${stat.filledCount}/${stat.totalCount} bln`}
                </span>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <span
                  className={`text-2xl font-bold tracking-tight font-mono tabular-nums ${
                    displayValue === 'Belum diisi'
                      ? 'text-slate-400 dark:text-slate-500 text-lg'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {displayValue}
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                <span className="whitespace-nowrap">Target {targetLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{subDetail}</span>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <StatusLabel status={status} />
                {!selectedMonthRow && stat.complianceRate !== null && (
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {stat.metCount}/{stat.filledCount} bln lulus
                  </span>
                )}
              </div>
            </>
          );

          if (isEditMode) {
            return (
              <div
                key={stat.parameter}
                onClick={() => onSelectParameter(stat.parameter)}
                className={`${cardClass} cursor-pointer`}
              >
                {cardBody}
              </div>
            );
          }

          return (
            <button
              key={stat.parameter}
              type="button"
              onClick={() => onSelectParameter(stat.parameter)}
              aria-pressed={isSelected}
              className={`${cardClass} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600`}
            >
              {cardBody}
            </button>
          );
        })}
      </div>
    </section>
  );
}
