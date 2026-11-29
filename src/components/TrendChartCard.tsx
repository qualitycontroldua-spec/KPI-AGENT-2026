import { useMemo, useState } from 'react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { MonthlyPivotRow, ParameterStats } from '../types/kpi';
import { EditableText } from './EditableText';

interface TrendChartCardProps {
  monthlyPivot: MonthlyPivotRow[];
  parameterStats: ParameterStats[];
  activeParameter: string;
  onSelectParameter: (parameter: string) => void;
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateParameterLabel: (parameterKey: string, label: string) => void;
}

export function TrendChartCard({
  monthlyPivot,
  parameterStats,
  activeParameter,
  onSelectParameter,
  selectedMonth,
  onSelectMonth,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateParameterLabel,
}: TrendChartCardProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeStat =
    parameterStats.find((s) => s.parameter === activeParameter) ?? parameterStats[0];
  const activeStatLabel =
    texts.parameterLabels[activeStat.parameter] ?? activeStat.label;

  const chartData = useMemo(() => {
    return monthlyPivot.map((m, idx) => {
      const entry = m.metrics[activeStat.parameter];
      return {
        index: idx,
        bulan: m.bulan,
        shortLabel: m.shortLabel,
        value: entry?.actualValue ?? null,
        target: entry?.targetValue ?? activeStat.targetValue,
        displayValue: entry?.actualDisplay ?? 'Belum diisi',
        deltaDisplay: entry?.deltaDisplay ?? 'Menunggu input',
        status: entry?.status ?? 'pending',
      };
    });
  }, [monthlyPivot, activeStat]);

  // Compute Y-axis bounds nicely including target reference line
  const { minY, maxY, ticks } = useMemo(() => {
    const filledValues = chartData
      .map((d) => d.value)
      .filter((v): v is number => v !== null);
    const targetVal = activeStat.targetValue;

    if (activeStat.comparisonMode === 'max') {
      const top = Math.max(
        targetVal * 1.15,
        ...(filledValues.length ? filledValues : [targetVal]),
        60
      );
      const roundedTop = Math.ceil(top / 10) * 10;
      return {
        minY: 0,
        maxY: roundedTop,
        ticks: [0, roundedTop * 0.25, roundedTop * 0.5, roundedTop * 0.75, roundedTop],
      };
    }

    const allVals = [...filledValues, targetVal];
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);

    let low = rawMin;
    let high = rawMax;
    if (activeStat.unit === '%' || activeStat.unit === 'Pts') {
      low = Math.max(0, Math.floor((rawMin - 1.5) / 1) * 1);
      high = Math.min(100.5, Math.ceil((rawMax + 0.5) * 2) / 2);
      if (high <= low) high = low + 5;
    } else {
      low = Math.max(0, Math.floor((rawMin - 15) / 10) * 10);
      high = Math.ceil((rawMax + 15) / 10) * 10;
    }

    const step = (high - low) / 4;
    return {
      minY: low,
      maxY: high,
      ticks: [low, low + step, low + step * 2, low + step * 3, high],
    };
  }, [chartData, activeStat]);

  const width = 760;
  const height = 280;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (index: number) =>
    padLeft + (index / Math.max(1, chartData.length - 1)) * plotW;
  const getY = (val: number) => {
    const ratio = (val - minY) / Math.max(0.0001, maxY - minY);
    return padTop + plotH - ratio * plotH;
  };

  const targetY = getY(activeStat.targetValue);

  const linePoints = chartData
    .filter((d) => d.value !== null)
    .map((d) => `${getX(d.index).toFixed(1)},${getY(d.value as number).toFixed(1)}`)
    .join(' ');

  const filledSegments = chartData.filter((d) => d.value !== null);
  const areaPath =
    filledSegments.length > 1
      ? `M ${getX(filledSegments[0].index).toFixed(1)} ${(padTop + plotH).toFixed(1)} ` +
        filledSegments
          .map(
            (d) =>
              `L ${getX(d.index).toFixed(1)} ${getY(d.value as number).toFixed(1)}`
          )
          .join(' ') +
        ` L ${getX(filledSegments[filledSegments.length - 1].index).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const inspectedIndex =
    hoveredIndex !== null
      ? hoveredIndex
      : selectedMonth !== 'ALL'
        ? chartData.findIndex((d) => d.bulan === selectedMonth)
        : filledSegments.length > 0
          ? filledSegments[filledSegments.length - 1].index
          : 0;

  const inspectedPoint = chartData[inspectedIndex] ?? chartData[0];

  return (
    <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex flex-wrap items-center gap-1.5">
            <EditableText
              value={texts.kpiTrendTitlePrefix}
              onChange={(v) => onUpdateText('kpiTrendTitlePrefix', v)}
              isEditing={isEditMode}
              ariaLabel="Edit judul grafik tren bulanan"
            />
            <span>:</span>
            <span>{activeStatLabel}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Target {activeStat.targetDisplay} · Rata-rata terisi{' '}
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200 font-medium">
              {activeStat.averageDisplay}
            </span>{' '}
            · Puncak terbaik{' '}
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200 font-medium">
              {activeStat.bestMonth ?? '—'}
            </span>
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/80 rounded-lg"
          role="tablist"
          aria-label="Pilih parameter grafik tren"
        >
          {parameterStats.map((stat) => {
            const active = stat.parameter === activeStat.parameter;
            const tabLabel = texts.parameterLabels[stat.parameter] ?? stat.label;

            if (isEditMode) {
              return (
                <div
                  key={stat.parameter}
                  onClick={() => onSelectParameter(stat.parameter)}
                  className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    active ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <EditableText
                    value={tabLabel}
                    onChange={(v) => onUpdateParameterLabel(stat.parameter, v)}
                    isEditing={true}
                    className="text-xs font-medium"
                    ariaLabel={`Edit label parameter ${tabLabel}`}
                  />
                </div>
              );
            }

            return (
              <button
                key={stat.parameter}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectParameter(stat.parameter)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live readout bar for hovered / selected month */}
      {inspectedPoint && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-slate-50/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/60 text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {inspectedPoint.bulan}
            </span>
            <span aria-hidden="true">·</span>
            <span>Pencapaian:</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
              {inspectedPoint.displayValue}
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono tabular-nums">
            <span className="text-slate-500 dark:text-slate-400">Selisih:</span>
            <span
              className={
                inspectedPoint.status === 'met'
                  ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                  : inspectedPoint.status === 'missed'
                    ? 'text-red-700 dark:text-red-400 font-medium'
                    : 'text-amber-700 dark:text-amber-400 font-medium'
              }
            >
              {inspectedPoint.deltaDisplay}
            </span>
          </div>
        </div>
      )}

      {/* Responsive SVG Chart */}
      <div className="mt-4 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[560px] h-auto select-none"
          role="img"
          aria-label={`Grafik tren 12 bulan untuk parameter ${activeStatLabel}`}
        >
          <defs>
            <linearGradient id="kpiAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal gridlines & Y labels */}
          {ticks.map((tickVal, idx) => {
            const y = getY(tickVal);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-700/70"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[11px] font-mono tabular-nums"
                >
                  {activeStat.unit === '%'
                    ? `${tickVal.toFixed(1)}%`
                    : Number.isInteger(tickVal)
                      ? tickVal
                      : tickVal.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Target reference line */}
          <line
            x1={padLeft}
            y1={targetY}
            x2={width - padRight}
            y2={targetY}
            className="stroke-teal-700 dark:stroke-teal-400"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <rect
            x={width - padRight - 118}
            y={Math.max(4, targetY - 20)}
            width="118"
            height="18"
            rx="4"
            className="fill-teal-50 dark:fill-teal-950/90 stroke-teal-200 dark:stroke-teal-700"
          />
          <text
            x={width - padRight - 59}
            y={Math.max(16, targetY - 8)}
            textAnchor="middle"
            className="fill-teal-800 dark:fill-teal-300 text-[10px] font-mono font-medium"
          >
            Target: {activeStat.targetDisplay}
          </text>

          {/* Area under line */}
          {areaPath && <path d={areaPath} fill="url(#kpiAreaGradient)" />}

          {/* Trend polyline */}
          {linePoints && (
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={linePoints}
            />
          )}

          {/* Month columns, points, and X-axis labels */}
          {chartData.map((d) => {
            const cx = getX(d.index);
            const isSelected = selectedMonth === d.bulan;
            const isInspected = inspectedIndex === d.index;
            const cy = d.value !== null ? getY(d.value) : padTop + plotH;

            return (
              <g
                key={d.bulan}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(d.index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() =>
                  onSelectMonth(selectedMonth === d.bulan ? 'ALL' : d.bulan)
                }
              >
                <rect
                  x={cx - plotW / 24}
                  y={padTop}
                  width={plotW / 12}
                  height={plotH + padBottom}
                  fill="transparent"
                />

                {isInspected && (
                  <line
                    x1={cx}
                    y1={padTop}
                    x2={cx}
                    y2={padTop + plotH}
                    className="stroke-slate-300 dark:stroke-slate-600"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                )}

                {d.value !== null ? (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isInspected || isSelected ? 5.5 : 4}
                    className={
                      d.status === 'missed'
                        ? 'fill-red-600 stroke-red-600'
                        : isSelected
                          ? 'fill-blue-700 stroke-blue-600'
                          : 'fill-white dark:fill-slate-900 stroke-blue-600 dark:stroke-blue-400'
                    }
                    strokeWidth="2.25"
                  />
                ) : (
                  <circle
                    cx={cx}
                    cy={padTop + plotH - 8}
                    r={3.5}
                    className="fill-amber-100 dark:fill-amber-900/60 stroke-amber-600 dark:stroke-amber-400"
                    strokeWidth="1.5"
                    strokeDasharray="2 1"
                  />
                )}

                <text
                  x={cx}
                  y={height - 12}
                  textAnchor="middle"
                  className={`text-[11px] font-medium ${
                    isSelected || isInspected
                      ? 'fill-blue-700 dark:fill-blue-400 font-semibold'
                      : d.value === null
                        ? 'fill-slate-400 dark:fill-slate-500'
                        : 'fill-slate-600 dark:fill-slate-400'
                  }`}
                >
                  {d.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-blue-600 inline-block" aria-hidden="true" />
          <span>Capaian aktual</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-0.5 w-4 border-t-2 border-dashed border-teal-700 dark:border-teal-400 inline-block"
            aria-hidden="true"
          />
          <span>Batas target ({activeStat.targetDisplay})</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full bg-amber-100 dark:bg-amber-900/60 border border-amber-600 dark:border-amber-400 inline-block"
            aria-hidden="true"
          />
          <span>Bulan belum diisi</span>
        </span>
      </div>
    </section>
  );
}
