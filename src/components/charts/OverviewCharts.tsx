import { useEffect, useMemo, useState } from 'react';
import { DivisionId } from '../../data/divisionsConfig';
import {
  AgeBucketItem,
  MonthlyMultiSeriesPoint,
  OverviewSliceItem,
} from '../../utils/overviewResume';
import { AnimatedCountUp, useAnimationMode } from '../DashboardMotion';

interface InteractiveDonutChartProps {
  slices: OverviewSliceItem[];
  centerValue: string | number;
  centerLabel: string;
  emptyText?: string;
}

export function InteractiveDonutChart({
  slices,
  centerValue,
  centerLabel,
  emptyText = 'Menunggu sinkronisasi data sheet...',
}: InteractiveDonutChartProps) {
  const { animationEnabled } = useAnimationMode();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [sweepReady, setSweepReady] = useState<boolean>(() => !animationEnabled);

  useEffect(() => {
    if (!animationEnabled) {
      setSweepReady(true);
      return;
    }
    setSweepReady(false);
    const raf = window.requestAnimationFrame(() => {
      setSweepReady(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [animationEnabled, slices.length]);

  const totalCount = useMemo(
    () => slices.reduce((sum, s) => sum + s.count, 0),
    [slices]
  );

  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    if (totalCount <= 0) return [];
    let offset = 0;
    const gapPx = slices.length > 1 ? 2.5 : 0;
    return slices.map((slice, idx) => {
      const rawLength = (slice.count / totalCount) * circumference;
      const strokeLength = Math.max(2, rawLength - gapPx);
      const seg = {
        ...slice,
        idx,
        dashArray: `${strokeLength} ${circumference}`,
        dashOffset: -offset,
      };
      offset += rawLength;
      return seg;
    });
  }, [slices, totalCount, circumference]);

  if (totalCount === 0 || slices.length === 0) {
    return (
      <div className="flex items-center justify-center py-10 text-xs text-slate-400 dark:text-slate-500 text-center">
        {emptyText}
      </div>
    );
  }

  const activeSlice =
    hoveredIdx !== null && slices[hoveredIdx] ? slices[hoveredIdx] : null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative h-[168px] w-[168px] shrink-0">
        <svg
          viewBox="0 0 180 180"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Diagram proporsi ${centerLabel}`}
        >
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            className="stroke-slate-200/80 dark:stroke-slate-700/70"
            strokeWidth="22"
          />
          {segments.map((seg) => {
            const isActive = hoveredIdx === seg.idx;
            const isDimmed = hoveredIdx !== null && hoveredIdx !== seg.idx;
            const activeDashArray =
              !animationEnabled || sweepReady
                ? seg.dashArray
                : `0 ${circumference}`;
            return (
              <circle
                key={seg.label}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? 26 : 22}
                strokeDasharray={activeDashArray}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
                style={{
                  opacity: isDimmed ? 0.35 : 1,
                  transition: animationEnabled
                    ? 'stroke-dasharray 520ms cubic-bezier(0.16, 1, 0.3, 1), opacity 150ms ease, stroke-width 150ms ease'
                    : 'none',
                  cursor: 'pointer',
                }}
                onMouseEnter={() => setHoveredIdx(seg.idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 leading-none">
            {activeSlice ? (
              activeSlice.count
            ) : typeof centerValue === 'number' ? (
              <AnimatedCountUp value={centerValue} />
            ) : (
              centerValue
            )}
          </span>
          <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight max-w-[92px] truncate">
            {activeSlice ? `${activeSlice.pct}%` : centerLabel}
          </span>
          {activeSlice && (
            <span className="mt-0.5 text-[10px] font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[96px]">
              {activeSlice.label}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 min-w-0 w-full space-y-1.5">
        {slices.map((slice, idx) => {
          const isActive = hoveredIdx === idx;
          return (
            <button
              key={slice.label}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              onClick={() =>
                setHoveredIdx((prev) => (prev === idx ? null : idx))
              }
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                isActive
                  ? 'bg-slate-200/70 dark:bg-slate-800'
                  : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: slice.color }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                  {slice.label}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {slice.count}
                </span>
                <span className="text-slate-500 dark:text-slate-400 w-11 text-right">
                  {slice.pct.toFixed(1)}%
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface AgeDistributionColumnChartProps {
  buckets: AgeBucketItem[];
  avgAgeYears: number | null;
  minAgeYears: number | null;
  maxAgeYears: number | null;
  ageValidCount: number;
}

export function AgeDistributionColumnChart({
  buckets,
  avgAgeYears,
  minAgeYears,
  maxAgeYears,
  ageValidCount,
}: AgeDistributionColumnChartProps) {
  const { animationEnabled } = useAnimationMode();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [barsRevealed, setBarsRevealed] = useState<boolean>(() => !animationEnabled);

  useEffect(() => {
    if (!animationEnabled) {
      setBarsRevealed(true);
      return;
    }
    setBarsRevealed(false);
    const raf = window.requestAnimationFrame(() => {
      setBarsRevealed(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [animationEnabled, ageValidCount]);

  const maxBucketCount = Math.max(1, ...buckets.map((b) => b.count));

  const dominantIdx = useMemo(() => {
    let bestIdx = 0;
    let bestCount = -1;
    buckets.forEach((b, i) => {
      if (b.count > bestCount) {
        bestCount = b.count;
        bestIdx = i;
      }
    });
    return bestIdx;
  }, [buckets]);

  if (ageValidCount === 0) {
    return (
      <div className="flex items-center justify-center py-10 text-xs text-slate-400 dark:text-slate-500 text-center">
        Data tanggal lahir SDM belum tersedia.
      </div>
    );
  }

  const inspectedBucket =
    buckets[selectedIdx ?? dominantIdx] ?? buckets[0];

  return (
    <div className="space-y-3">
      {/* Selected / Dominant Bucket Readout */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-100/75 dark:bg-slate-800/75 border border-slate-200/80 dark:border-slate-700/60 text-xs">
        <div className="min-w-0">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Kelompok {inspectedBucket.label}
          </span>
          <span className="text-slate-400 dark:text-slate-500 mx-1.5">·</span>
          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200 font-semibold">
            {inspectedBucket.count} org ({inspectedBucket.pct.toFixed(1)}%)
          </span>
        </div>
        <div className="flex items-center gap-2.5 shrink-0 font-mono tabular-nums text-[11px]">
          <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-300 font-medium">
            <span className="h-2 w-2 rounded-xs bg-blue-600 dark:bg-blue-400" aria-hidden="true" />
            L: {inspectedBucket.maleCount}
          </span>
          <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-medium">
            <span className="h-2 w-2 rounded-xs bg-rose-500 dark:bg-rose-400" aria-hidden="true" />
            P: {inspectedBucket.femaleCount}
          </span>
        </div>
      </div>

      {/* Column Bars */}
      <div className="grid grid-cols-5 gap-2 pt-2">
        {buckets.map((bucket, idx) => {
          const totalHeightPct = Math.round(
            (bucket.count / maxBucketCount) * 100
          );
          const maleSharePct =
            bucket.count > 0
              ? Math.round((bucket.maleCount / bucket.count) * 100)
              : 0;
          const femaleSharePct =
            bucket.count > 0
              ? Math.max(0, 100 - maleSharePct)
              : 0;
          const isInspected = (selectedIdx ?? dominantIdx) === idx;

          return (
            <button
              key={bucket.label}
              type="button"
              onMouseEnter={() => setSelectedIdx(idx)}
              onFocus={() => setSelectedIdx(idx)}
              onClick={() => setSelectedIdx(idx)}
              aria-label={`Kelompok usia ${bucket.label}: ${bucket.count} orang (${bucket.maleCount} Laki-Laki, ${bucket.femaleCount} Perempuan)`}
              className={`group flex flex-col items-center rounded-lg px-1 py-1.5 transition-colors ${
                isInspected
                  ? 'bg-blue-50/80 dark:bg-blue-950/50'
                  : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="text-[11px] font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100 mb-1.5">
                {bucket.count}
              </span>
              <div className="h-28 w-full max-w-[38px] rounded-md bg-slate-200/70 dark:bg-slate-800 flex flex-col justify-end overflow-hidden border border-slate-200/80 dark:border-slate-700/70">
                {bucket.count > 0 && (
                  <div
                    className={`w-full flex flex-col justify-end ${
                      animationEnabled ? 'transition-all duration-500 ease-out' : ''
                    }`}
                    style={{
                      height:
                        !animationEnabled || barsRevealed
                          ? `${Math.max(10, totalHeightPct)}%`
                          : '0%',
                    }}
                  >
                    {femaleSharePct > 0 && (
                      <div
                        className="w-full bg-rose-500"
                        style={{ height: `${femaleSharePct}%` }}
                      />
                    )}
                    {maleSharePct > 0 && (
                      <div
                        className="w-full bg-blue-600"
                        style={{ height: `${maleSharePct}%` }}
                      />
                    )}
                  </div>
                )}
              </div>
              <span
                className={`mt-1.5 text-[10px] font-medium leading-tight text-center ${
                  isInspected
                    ? 'text-blue-800 dark:text-blue-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {bucket.label.replace(' Thn', '')}
              </span>
              <span className="text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                {bucket.pct.toFixed(0)}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Footer Summary */}
      <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-700/60 grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Rata-Rata
          </p>
          <p className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {avgAgeYears !== null ? `${avgAgeYears} thn` : '—'}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Termuda
          </p>
          <p className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {minAgeYears !== null ? `${minAgeYears} thn` : '—'}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Tertua
          </p>
          <p className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {maxAgeYears !== null ? `${maxAgeYears} thn` : '—'}
          </p>
        </div>
      </div>
    </div>
  );
}

interface MonthlyComparisonChartProps {
  series: MonthlyMultiSeriesPoint[];
  divisionFilter: 'ALL' | DivisionId;
}

type SeriesKey =
  | 'teamLeaderKpiAvg'
  | 'supervisorKpiAvg'
  | 'supportKpiAvg'
  | 'qadKpiAvg'
  | 'agentKpiCompliance'
  | 'pnpAvg';

const SERIES_META: {
  key: SeriesKey;
  label: string;
  color: string;
  divisionHint?: DivisionId;
}[] = [
  {
    key: 'supervisorKpiAvg',
    label: 'KPI Supervisor',
    color: '#e11d48',
    divisionHint: 'supervisor',
  },
  {
    key: 'teamLeaderKpiAvg',
    label: 'KPI Team Leader',
    color: '#2563eb',
    divisionHint: 'team-leader',
  },
  {
    key: 'supportKpiAvg',
    label: 'KPI Support',
    color: '#0d9488',
    divisionHint: 'support',
  },
  {
    key: 'qadKpiAvg',
    label: 'KPI QAD',
    color: '#4f46e5',
    divisionHint: 'qad',
  },
  {
    key: 'agentKpiCompliance',
    label: 'Kepatuhan KPI Agent',
    color: '#0284c7',
  },
  {
    key: 'pnpAvg',
    label: 'Rata-rata PNP',
    color: '#d97706',
  },
];

export function MonthlyComparisonChart({
  series,
  divisionFilter,
}: MonthlyComparisonChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hiddenSeries, setHiddenSeries] = useState<Record<SeriesKey, boolean>>({
    supervisorKpiAvg: false,
    teamLeaderKpiAvg: false,
    supportKpiAvg: false,
    qadKpiAvg: false,
    agentKpiCompliance: false,
    pnpAvg: false,
  });

  const toggleSeries = (key: SeriesKey) => {
    setHiddenSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const anyLeft = SERIES_META.some((s) => !next[s.key]);
      return anyLeft ? next : prev;
    });
  };

  const activeSeriesList = useMemo(
    () =>
      SERIES_META.filter(
        (meta) =>
          !hiddenSeries[meta.key] &&
          series.some((pt) => pt[meta.key] !== null)
      ),
    [hiddenSeries, series]
  );

  const { minY, maxY, ticks } = useMemo(() => {
    const vals: number[] = [];
    series.forEach((pt) => {
      activeSeriesList.forEach((meta) => {
        const v = pt[meta.key];
        if (v !== null) vals.push(v);
      });
    });
    if (vals.length === 0) {
      return { minY: 0, maxY: 120, ticks: [0, 30, 60, 90, 120] };
    }
    const rawMin = Math.min(...vals, 85);
    const rawMax = Math.max(...vals, 100);
    const low = Math.max(0, Math.floor((rawMin - 5) / 10) * 10);
    const high = Math.ceil((rawMax + 4) / 10) * 10;
    const step = (high - low) / 4;
    return {
      minY: low,
      maxY: high,
      ticks: [low, low + step, low + step * 2, low + step * 3, high],
    };
  }, [series, activeSeriesList]);

  if (series.length === 0) {
    return (
      <div className="py-12 text-center text-xs text-slate-400 dark:text-slate-500">
        Belum ada data tren bulanan pada periode yang dipilih.
      </div>
    );
  }

  const width = 640;
  const height = 228;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (idx: number) =>
    series.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (series.length - 1)) * plotW;

  const getY = (val: number) => {
    const ratio = (val - minY) / Math.max(0.0001, maxY - minY);
    return padTop + plotH - ratio * plotH;
  };

  const inspectedIdx =
    hoveredIdx !== null ? hoveredIdx : Math.max(0, series.length - 1);
  const inspectedPoint = series[inspectedIdx] ?? series[0];

  return (
    <div className="space-y-3">
      {/* Interactive Series Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {SERIES_META.map((meta) => {
            const hasValues = series.some((pt) => pt[meta.key] !== null);
            if (!hasValues) return null;
            const enabled = !hiddenSeries[meta.key];
            const isHighlighted =
              divisionFilter !== 'ALL' && meta.divisionHint === divisionFilter;
            return (
              <button
                key={meta.key}
                type="button"
                aria-pressed={enabled}
                onClick={() => toggleSeries(meta.key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  enabled
                    ? isHighlighted
                      ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-500'
                      : 'bg-white/85 dark:bg-slate-800/85 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
                    : 'bg-slate-100/70 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-200/70 dark:border-slate-700/40'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-xs shrink-0"
                  style={{
                    backgroundColor: enabled ? meta.color : '#64748b',
                  }}
                  aria-hidden="true"
                />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Month Readout */}
        <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-100/75 dark:bg-slate-800/75 border border-slate-200/80 dark:border-slate-700/60 rounded-lg px-3 py-1.5">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {inspectedPoint.bulan}
          </span>
          {activeSeriesList.map((meta) => {
            const val = inspectedPoint[meta.key];
            return (
              <span
                key={meta.key}
                className="inline-flex items-center gap-1 font-mono tabular-nums"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: meta.color }}
                  aria-hidden="true"
                />
                <span className="text-slate-500 dark:text-slate-400">
                  {meta.label.replace('Kepatuhan ', '').replace('Rata-rata ', '')}:
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {val !== null ? `${val}%` : '—'}
                </span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Multi-line SVG */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[460px] h-auto select-none"
          role="img"
          aria-label="Grafik perbandingan tren bulanan KPI dan PNP lintas divisi"
        >
          {ticks.map((tickVal, i) => {
            const y = getY(tickVal);
            return (
              <g key={i}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200/80 dark:stroke-slate-700/60"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-400 text-[10px] font-mono tabular-nums"
                >
                  {Math.round(tickVal)}%
                </text>
              </g>
            );
          })}

          {100 >= minY && 100 <= maxY && (
            <line
              x1={padLeft}
              y1={getY(100)}
              x2={width - padRight}
              y2={getY(100)}
              className="stroke-slate-400 dark:stroke-slate-500"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          )}

          {activeSeriesList.map((meta) => {
            const pts = series
              .map((pt, idx) => ({
                idx,
                val: pt[meta.key],
              }))
              .filter((p): p is { idx: number; val: number } => p.val !== null);

            const poly = pts
              .map((p) => `${getX(p.idx).toFixed(1)},${getY(p.val).toFixed(1)}`)
              .join(' ');

            return (
              <g key={meta.key}>
                {pts.length > 1 && (
                  <polyline
                    fill="none"
                    stroke={meta.color}
                    strokeWidth="2.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={poly}
                  />
                )}
                {pts.map((p) => {
                  const isFocused = inspectedIdx === p.idx;
                  return (
                    <circle
                      key={p.idx}
                      cx={getX(p.idx)}
                      cy={getY(p.val)}
                      r={isFocused ? 4.5 : 3}
                      className={isFocused ? '' : 'fill-white dark:fill-slate-900'}
                      fill={isFocused ? meta.color : undefined}
                      stroke={meta.color}
                      strokeWidth="2"
                    />
                  );
                })}
              </g>
            );
          })}

          {series.map((pt, idx) => {
            const cx = getX(idx);
            const sliceW = plotW / Math.max(1, series.length);
            const isFocused = inspectedIdx === idx;
            return (
              <g
                key={pt.bulan}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setHoveredIdx(idx)}
              >
                <rect
                  x={cx - sliceW / 2}
                  y={padTop}
                  width={sliceW}
                  height={plotH + padBottom}
                  fill="transparent"
                />
                {isFocused && (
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
                <text
                  x={cx}
                  y={height - 8}
                  textAnchor="middle"
                  className={`text-[10px] font-medium ${
                    isFocused
                      ? 'fill-blue-700 dark:fill-sky-300 font-semibold'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {pt.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
