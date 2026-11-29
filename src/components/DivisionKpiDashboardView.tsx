import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  Lock,
  RefreshCw,
  Search,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import {
  DivisionKpiDataset,
  DivisionKpiRecord,
  DivisionKpiType,
} from '../services/divisionKpiParser';
import { MONTHS_ORDER } from '../types/kpi';
import { getShortMonth } from '../utils/kpiParser';
import { EditableText } from './EditableText';

interface DivisionKpiDashboardViewProps {
  dataset: DivisionKpiDataset | null;
  type: DivisionKpiType;
  loading: boolean;
  error: string | null;
  selectedPeriod: string;
  onSelectMonth: (month: string) => void;
  contextEyebrow: string;
  backLabel: string;
  onBack: () => void;
  onOpenKpiOverview: () => void;
  onOpenKpiDetail: () => void;
  onOpenOtherDivisionKpi: () => void;
  otherDivisionKpiLabel: string;
  onRefresh: () => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  lastSyncedAt: string | null;
  isOwnerVerified: boolean;
  onRequireOwner: (reason: string, action: () => void) => void;
}

type SortKey = 'rank' | 'final-desc' | 'name';

const DIVISION_KPI_META: Record<
  DivisionKpiType,
  {
    sheetLabel: string;
    roleLabel: string;
    posisiLabel: string;
    titleKey:
      | 'kpiSupportSectionTitle'
      | 'kpiQadSectionTitle'
      | 'kpiTeamLeaderSectionTitle'
      | 'kpiSupervisorSectionTitle';
    subtitleKey:
      | 'kpiSupportSectionSubtitle'
      | 'kpiQadSectionSubtitle'
      | 'kpiTeamLeaderSectionSubtitle'
      | 'kpiSupervisorSectionSubtitle';
  }
> = {
  'team-leader': {
    sheetLabel: 'KPI_TEAM_LEADER',
    roleLabel: 'Team Leader',
    posisiLabel: 'TEAM LEADER',
    titleKey: 'kpiTeamLeaderSectionTitle',
    subtitleKey: 'kpiTeamLeaderSectionSubtitle',
  },
  supervisor: {
    sheetLabel: 'KPI_SUPERVISOR',
    roleLabel: 'Supervisor',
    posisiLabel: 'SUPERVISOR',
    titleKey: 'kpiSupervisorSectionTitle',
    subtitleKey: 'kpiSupervisorSectionSubtitle',
  },
  support: {
    sheetLabel: 'KPI_SUPPORT',
    roleLabel: 'Support',
    posisiLabel: 'SUPPORT',
    titleKey: 'kpiSupportSectionTitle',
    subtitleKey: 'kpiSupportSectionSubtitle',
  },
  qad: {
    sheetLabel: 'KPI_QAD',
    roleLabel: 'QAD',
    posisiLabel: 'QAD',
    titleKey: 'kpiQadSectionTitle',
    subtitleKey: 'kpiQadSectionSubtitle',
  },
};

export function DivisionKpiDashboardView({
  dataset,
  type,
  loading,
  error,
  selectedPeriod,
  onSelectMonth,
  contextEyebrow,
  backLabel,
  onBack,
  onOpenKpiOverview,
  onOpenKpiDetail,
  onOpenOtherDivisionKpi,
  otherDivisionKpiLabel,
  onRefresh,
  texts,
  isEditMode,
  onUpdateText,
  lastSyncedAt,
  isOwnerVerified,
  onRequireOwner,
}: DivisionKpiDashboardViewProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [selectedPersonNo, setSelectedPersonNo] = useState<number | null>(null);

  const meta = DIVISION_KPI_META[type];
  const { sheetLabel, roleLabel, posisiLabel, titleKey, subtitleKey } = meta;

  const isSingleMonth = useMemo(() => {
    return (
      selectedPeriod !== 'ALL' &&
      !['Q1', 'Q2', 'Q3', 'Q4'].includes(selectedPeriod) &&
      (MONTHS_ORDER as readonly string[]).includes(selectedPeriod)
    );
  }, [selectedPeriod]);

  const filteredRecords = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();

    const list = dataset.records.filter((rec) => {
      if (!q) return true;
      return (
        rec.nama.toLowerCase().includes(q) ||
        rec.perner.toLowerCase().includes(q) ||
        rec.atasan.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.nama.localeCompare(b.nama);
      if (sortBy === 'final-desc') {
        const av = isSingleMonth
          ? a.months[selectedPeriod]?.totalVal ?? -1
          : a.finalVal ?? -1;
        const bv = isSingleMonth
          ? b.months[selectedPeriod]?.totalVal ?? -1
          : b.finalVal ?? -1;
        return bv - av;
      }
      return (a.rank ?? 9999) - (b.rank ?? 9999);
    });
  }, [dataset, search, sortBy, isSingleMonth, selectedPeriod]);

  const summaryMetrics = useMemo(() => {
    if (!dataset || filteredRecords.length === 0) {
      return {
        avgScore: null as number | null,
        topPerson: null as DivisionKpiRecord | null,
        consistencyHits: 0,
        consistencyTotal: 0,
        consistencyPct: null as number | null,
      };
    }

    const scoreVals = filteredRecords
      .map((r) =>
        isSingleMonth
          ? r.months[selectedPeriod]?.totalVal ?? null
          : r.finalVal
      )
      .filter((v): v is number => v !== null);

    const topPerson =
      [...filteredRecords].sort((a, b) => {
        if (!isSingleMonth && (a.rank !== null || b.rank !== null)) {
          return (a.rank ?? 9999) - (b.rank ?? 9999);
        }
        const av = isSingleMonth
          ? a.months[selectedPeriod]?.totalVal ?? -1
          : a.finalVal ?? -1;
        const bv = isSingleMonth
          ? b.months[selectedPeriod]?.totalVal ?? -1
          : b.finalVal ?? -1;
        return bv - av;
      })[0] ?? null;

    const consistencyHits = filteredRecords.reduce(
      (acc, r) => acc + r.consistencyHitCount,
      0
    );
    const consistencyTotal = filteredRecords.reduce(
      (acc, r) => acc + r.consistencyTotalCount,
      0
    );

    return {
      avgScore:
        scoreVals.length > 0
          ? Number(
              (
                scoreVals.reduce((a, b) => a + b, 0) / scoreVals.length
              ).toFixed(2)
            )
          : null,
      topPerson,
      consistencyHits,
      consistencyTotal,
      consistencyPct:
        consistencyTotal > 0
          ? Number(((consistencyHits / consistencyTotal) * 100).toFixed(1))
          : null,
    };
  }, [dataset, filteredRecords, isSingleMonth, selectedPeriod]);

  const parameterBreakdown = useMemo(() => {
    if (!dataset) return [];
    const targetMonths =
      isSingleMonth && dataset.availableMonths.includes(selectedPeriod)
        ? [selectedPeriod]
        : dataset.availableMonths;

    return dataset.parameters
      .filter((p) => !p.isTargetColumn)
      .map((param) => {
        const vals: number[] = [];
        for (const rec of filteredRecords) {
          for (const m of targetMonths) {
            const metric = rec.months[m]?.metrics.find(
              (item) => item.key === param.key
            );
            if (metric && metric.weightedVal !== null) {
              vals.push(metric.weightedVal);
            }
          }
        }
        const avgWeighted =
          vals.length > 0
            ? Number(
                (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)
              )
            : null;
        const weightNum = param.weightLabel
          ? Number.parseFloat(param.weightLabel.replace('%', '').replace(',', '.'))
          : null;
        const achievementPct =
          avgWeighted !== null && weightNum && weightNum > 0
            ? Math.min(100, Math.round((avgWeighted / weightNum) * 100))
            : avgWeighted !== null
              ? Math.min(100, Math.round(avgWeighted))
              : 0;

        return {
          key: param.key,
          label: param.label,
          weightLabel: param.weightLabel,
          avgWeighted,
          achievementPct,
        };
      });
  }, [dataset, filteredRecords, isSingleMonth, selectedPeriod]);

  const selectedPerson: DivisionKpiRecord | null = useMemo(() => {
    if (!dataset || selectedPersonNo === null) return null;
    return dataset.records.find((r) => r.no === selectedPersonNo) ?? null;
  }, [dataset, selectedPersonNo]);

  const handleExportCsv = () => {
    if (!dataset || filteredRecords.length === 0) return;
    onRequireOwner(
      'Export CSV hanya dapat dilakukan oleh admin / pemilik email dashboard.',
      () => {
        const escapeCell = (val: string) =>
          val.includes(',') || val.includes('"') || val.includes('\n')
            ? `"${val.replace(/"/g, '""')}"`
            : val;

        const headers = isSingleMonth
          ? [
              'RANK',
              'NAMA',
              'PERNER',
              'ATASAN',
              'BULAN',
              ...dataset.parameters.map((p) =>
                p.weightLabel ? `${p.label} (${p.weightLabel})` : p.label
              ),
              'TOTAL',
            ]
          : [
              'RANK',
              'NAMA',
              'PERNER',
              'ATASAN',
              ...dataset.availableMonths,
              'FINAL',
              'KONSISTENSI',
            ];

        const rows = filteredRecords.map((r) => {
          if (isSingleMonth) {
            const m = r.months[selectedPeriod];
            return [
              r.rank !== null ? String(r.rank) : String(r.no),
              r.nama,
              r.perner,
              r.atasan,
              selectedPeriod,
              ...dataset.parameters.map((p) => {
                const met = m?.metrics.find((item) => item.key === p.key);
                if (!met) return '';
                return met.weightedRaw && met.weightedRaw !== met.rawValue
                  ? `${met.rawValue} (${met.weightedRaw})`
                  : met.rawValue;
              }),
              m?.totalRaw ?? '',
            ];
          }
          return [
            r.rank !== null ? String(r.rank) : String(r.no),
            r.nama,
            r.perner,
            r.atasan,
            ...dataset.availableMonths.map((m) => r.months[m]?.totalRaw ?? ''),
            r.finalRaw,
            r.consistencyTotalCount > 0
              ? `${r.consistencyHitCount}/${r.consistencyTotalCount}`
              : '—',
          ];
        });

        const csv = [
          headers.map(escapeCell).join(','),
          ...rows.map((row) => row.map(escapeCell).join(',')),
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${sheetLabel.toLowerCase()}-${
          isSingleMonth ? selectedPeriod.toLowerCase() : 'ytd'
        }-2026.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">{contextEyebrow}</p>
          <div>
            <EditableText
              as="h2"
              value={texts[titleKey]}
              onChange={(v) => onUpdateText(titleKey, v)}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              ariaLabel={`Edit judul halaman ${sheetLabel}`}
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts[subtitleKey]}
              onChange={(v) => onUpdateText(subtitleKey, v)}
              isEditing={isEditMode}
              className="text-xs text-slate-500 dark:text-slate-400"
              ariaLabel={`Edit subjudul halaman ${sheetLabel}`}
            />
          </div>
          {dataset && (
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums pt-0.5">
              {dataset.records.length} personel · {dataset.parameters.length}{' '}
              indikator · {dataset.availableMonths.length} bulan terisi
              {lastSyncedAt ? ` · Live Google Sheets (${lastSyncedAt})` : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenKpiOverview}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <span>{texts.kpiBreadcrumbName}</span>
          </button>

          <button
            type="button"
            onClick={onOpenKpiDetail}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <span>{texts.agentBreadcrumbName}</span>
          </button>

          <button
            type="button"
            onClick={onOpenOtherDivisionKpi}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#173a7d] dark:hover:bg-blue-500 whitespace-nowrap"
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{otherDivisionKpiLabel}</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-red-200 dark:border-red-500/40 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-red-700 dark:text-red-400">
              Gagal memuat sheet &ldquo;{sheetLabel}&rdquo;
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
        </div>
      )}

      {loading && !dataset && (
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Memuat data {sheetLabel} dari Google Spreadsheet...
        </div>
      )}

      {dataset && (
        <>
          {/* 4 Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Personel {roleLabel}</span>
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {filteredRecords.length}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                Sheet {sheetLabel} · Posisi {posisiLabel}
              </p>
            </div>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {isSingleMonth
                    ? `Rata-rata ${getShortMonth(selectedPeriod)}`
                    : 'Rata-rata Final KPI'}
                </span>
                <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summaryMetrics.avgScore !== null
                  ? `${summaryMetrics.avgScore.toFixed(2)}%`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isSingleMonth
                  ? `Bulan ${selectedPeriod} 2026`
                  : `Akumulasi ${dataset.availableMonths.length} bulan`}
              </p>
            </div>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Top Performer</span>
                <Award className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {summaryMetrics.topPerson?.nama ?? '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                {summaryMetrics.topPerson
                  ? isSingleMonth
                    ? `${summaryMetrics.topPerson.months[selectedPeriod]?.totalRaw || '—'} · PERNER ${summaryMetrics.topPerson.perner}`
                    : `Rank #${summaryMetrics.topPerson.rank ?? '—'} · ${summaryMetrics.topPerson.finalRaw}`
                  : 'Tidak ada data'}
              </p>
            </div>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Konsistensi Target</span>
                <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summaryMetrics.consistencyPct !== null
                  ? `${summaryMetrics.consistencyPct}%`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {summaryMetrics.consistencyTotal > 0
                  ? `${summaryMetrics.consistencyHits}/${summaryMetrics.consistencyTotal} bulan memenuhi target`
                  : 'Kolom konsistensi belum tersedia di sheet'}
              </p>
            </div>
          </div>

          {/* 2-Column Interactive Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Tren Rata-rata Pencapaian Bulanan
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Klik bulan untuk memfilter kartu KPI dan tabel rincian indikator.
                  </p>
                </div>
                {isSingleMonth && (
                  <button
                    type="button"
                    onClick={() => onSelectMonth('ALL')}
                    className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
                  >
                    Semua Bulan
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {dataset.monthlyTrends.map((trend) => {
                  const pct =
                    trend.avgTotal !== null
                      ? Math.max(4, Math.min(100, trend.avgTotal))
                      : 0;
                  const isActive = selectedPeriod === trend.bulan;
                  return (
                    <button
                      key={trend.bulan}
                      type="button"
                      onClick={() =>
                        onSelectMonth(isActive ? 'ALL' : trend.bulan)
                      }
                      className={`w-full text-left space-y-1 p-1.5 rounded-lg transition-colors ${
                        isActive ? 'bg-blue-50/80 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span
                          className={`font-medium ${
                            isActive
                              ? 'text-blue-700 dark:text-blue-400 font-semibold'
                              : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {trend.bulan}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {trend.avgTotal !== null
                            ? `${trend.avgTotal.toFixed(2)}%`
                            : '—'}{' '}
                          · {trend.participantCount} org
                        </span>
                      </div>
                      <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded ${
                            isActive ? 'bg-blue-600' : 'bg-[#0f295c] dark:bg-blue-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Rata-rata Bobot Indikator{' '}
                  {isSingleMonth
                    ? `(${getShortMonth(selectedPeriod)} 2026)`
                    : '(Rata-rata YTD)'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Kontribusi bobot (%) masing-masing parameter terhadap total skor 100%.
                </p>
              </div>

              <div className="space-y-2.5">
                {parameterBreakdown.map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                        {item.label}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                        {item.avgWeighted !== null
                          ? `${item.avgWeighted.toFixed(2)}%`
                          : '—'}
                        {item.weightLabel ? ` / ${item.weightLabel}` : ''}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded"
                        style={{
                          width: `${Math.max(4, item.achievementPct)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Clickable Person Monthly Breakdown Drawer */}
          {selectedPerson && (
            <section className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-blue-200 dark:border-blue-500/40 rounded-xl p-5 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    Detail Pencapaian Bulanan {sheetLabel} · Atasan:{' '}
                    {selectedPerson.atasan}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedPerson.nama}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Rank #{selectedPerson.rank ?? '—'} · PERNER{' '}
                    {selectedPerson.perner || '—'} · Final{' '}
                    {selectedPerson.finalRaw || '—'} · Konsistensi{' '}
                    {selectedPerson.consistencyHitCount}/
                    {selectedPerson.consistencyTotalCount} bulan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPersonNo(null)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 self-start sm:self-auto"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tutup Detail</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-800/70 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-2 px-3 whitespace-nowrap">Bulan</th>
                      {dataset.parameters.map((param) => (
                        <th
                          key={param.key}
                          className="py-2 px-3 text-right whitespace-nowrap"
                        >
                          {param.label}
                          {param.weightLabel ? ` (${param.weightLabel})` : ''}
                        </th>
                      ))}
                      <th className="py-2 px-3 text-right whitespace-nowrap">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {dataset.availableMonths.map((bulan) => {
                      const m = selectedPerson.months[bulan];
                      return (
                        <tr key={bulan} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                          <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {bulan}
                          </td>
                          {dataset.parameters.map((param) => {
                            const met = m?.metrics.find(
                              (item) => item.key === param.key
                            );
                            return (
                              <td
                                key={param.key}
                                className="py-2 px-3 text-right font-mono tabular-nums whitespace-nowrap"
                              >
                                {met ? (
                                  <span>
                                    <span className="text-slate-900 dark:text-slate-100">
                                      {met.rawValue || '—'}
                                    </span>
                                    {met.weightedRaw &&
                                      met.weightedRaw !== met.rawValue && (
                                        <span className="text-blue-700 dark:text-blue-400 ml-1">
                                          ({met.weightedRaw})
                                        </span>
                                      )}
                                  </span>
                                ) : (
                                  '—'
                                )}
                              </td>
                            );
                          })}
                          <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                            {m?.totalRaw || '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Main Leaderboard Table */}
          <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {isSingleMonth
                    ? `Rincian ${sheetLabel} Bulan ${selectedPeriod} 2026`
                    : `Rekap & Ranking ${sheetLabel} 2026`}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Menampilkan {filteredRecords.length} dari {dataset.records.length}{' '}
                  personel. Klik baris nama untuk rincian seluruh indikator per bulan.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama atau PERNER..."
                    aria-label={`Cari nama atau PERNER ${sheetLabel}`}
                    className="h-8 pl-8 pr-3 text-xs border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  aria-label={`Urutkan ${sheetLabel}`}
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600"
                >
                  <option value="rank">Urut: Ranking</option>
                  <option value="final-desc">Urut: Nilai Tertinggi</option>
                  <option value="name">Urut: Nama A–Z</option>
                </select>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  {!isOwnerVerified && (
                    <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                  )}
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[540px]">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
                  {isSingleMonth ? (
                    <tr className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-2.5 px-4 whitespace-nowrap">Rank</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Nama</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">PERNER</th>
                      {dataset.parameters.map((param) => (
                        <th
                          key={param.key}
                          className="py-2.5 px-3 text-right whitespace-nowrap"
                        >
                          {param.label}
                        </th>
                      ))}
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">
                        Total {getShortMonth(selectedPeriod)}
                      </th>
                    </tr>
                  ) : (
                    <tr className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-2.5 px-4 whitespace-nowrap">Rank</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Nama</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">PERNER</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Atasan</th>
                      {dataset.availableMonths.map((bulan) => (
                        <th
                          key={bulan}
                          className="py-2.5 px-2.5 text-right whitespace-nowrap"
                        >
                          {getShortMonth(bulan)}
                        </th>
                      ))}
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">
                        Final
                      </th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">
                        Konsistensi
                      </th>
                    </tr>
                  )}
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-300">
                  {filteredRecords.map((rec) => {
                    const isSelected = selectedPersonNo === rec.no;
                    if (isSingleMonth) {
                      const m = rec.months[selectedPeriod];
                      return (
                        <tr
                          key={rec.no}
                          onClick={() => setSelectedPersonNo(rec.no)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-blue-50/70 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            #{rec.rank ?? rec.no}
                          </td>
                          <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {rec.nama}
                          </td>
                          <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {rec.perner}
                          </td>
                          {dataset.parameters.map((param) => {
                            const met = m?.metrics.find(
                              (item) => item.key === param.key
                            );
                            return (
                              <td
                                key={param.key}
                                className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap"
                              >
                                {met ? (
                                  <span>
                                    <span>{met.rawValue || '—'}</span>
                                    {met.weightedRaw &&
                                      met.weightedRaw !== met.rawValue && (
                                        <span className="text-slate-400 dark:text-slate-500 ml-1">
                                          ({met.weightedRaw})
                                        </span>
                                      )}
                                  </span>
                                ) : (
                                  '—'
                                )}
                              </td>
                            );
                          })}
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                            {m?.totalRaw || '—'}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr
                        key={rec.no}
                        onClick={() => setSelectedPersonNo(rec.no)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/70 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          #{rec.rank ?? rec.no}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {rec.nama}
                        </td>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {rec.perner}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {rec.atasan}
                        </td>
                        {dataset.availableMonths.map((bulan) => {
                          const m = rec.months[bulan];
                          return (
                            <td
                              key={bulan}
                              className={`py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap ${
                                !m?.hasData
                                  ? 'text-slate-300 dark:text-slate-600'
                                  : (m.totalVal ?? 100) < 100
                                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                                    : 'text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {m?.totalRaw || '—'}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                          {rec.finalRaw || '—'}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {rec.consistencyTotalCount > 0
                            ? `${rec.consistencyHitCount}/${rec.consistencyTotalCount} bln`
                            : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
