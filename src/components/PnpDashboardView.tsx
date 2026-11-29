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
  Users,
  X,
} from 'lucide-react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { PnpRecord, PnpSheetDataset } from '../services/pnpSheetParser';
import { MONTHS_ORDER } from '../types/kpi';
import { getShortMonth } from '../utils/kpiParser';
import { EditableText } from './EditableText';

interface PnpDashboardViewProps {
  dataset: PnpSheetDataset | null;
  loading: boolean;
  error: string | null;
  selectedPeriod: string;
  onSelectMonth: (month: string) => void;
  contextEyebrow: string;
  backLabel: string;
  onBack: () => void;
  onOpenDivisions: () => void;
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

type PnpSortKey = 'no' | 'score-desc' | 'score-asc' | 'name';
type BreakdownMode = 'atasan' | 'posisi';

export function PnpDashboardView({
  dataset,
  loading,
  error,
  selectedPeriod,
  onSelectMonth,
  contextEyebrow,
  backLabel,
  onBack,
  onOpenDivisions,
  onRefresh,
  texts,
  isEditMode,
  onUpdateText,
  lastSyncedAt,
  isOwnerVerified,
  onRequireOwner,
}: PnpDashboardViewProps) {
  const [selectedPosition, setSelectedPosition] = useState<string>('ALL');
  const [selectedSuperior, setSelectedSuperior] = useState<string>('ALL');
  const [breakdownMode, setBreakdownMode] = useState<BreakdownMode>('atasan');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<PnpSortKey>('no');
  const [selectedPersonNo, setSelectedPersonNo] = useState<number | null>(null);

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
      if (selectedPosition !== 'ALL' && rec.posisi !== selectedPosition) return false;
      if (selectedSuperior !== 'ALL' && rec.atasan !== selectedSuperior) return false;
      if (!q) return true;
      return (
        rec.nama.toLowerCase().includes(q) ||
        rec.atasan.toLowerCase().includes(q) ||
        rec.posisi.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.nama.localeCompare(b.nama);
      if (sortBy === 'score-desc' || sortBy === 'score-asc') {
        const av = isSingleMonth
          ? a.months[selectedPeriod]?.scoreVal ?? -1
          : a.avgScore ?? -1;
        const bv = isSingleMonth
          ? b.months[selectedPeriod]?.scoreVal ?? -1
          : b.avgScore ?? -1;
        return sortBy === 'score-desc' ? bv - av : av - bv;
      }
      return a.no - b.no;
    });
  }, [
    dataset,
    selectedPosition,
    selectedSuperior,
    search,
    sortBy,
    isSingleMonth,
    selectedPeriod,
  ]);

  const summaryMetrics = useMemo(() => {
    if (filteredRecords.length === 0) {
      return {
        avgScore: null as number | null,
        passRate: null as number | null,
        perfectCount: 0,
        filledTotal: 0,
        passTotal: 0,
      };
    }

    if (isSingleMonth) {
      const entries = filteredRecords
        .map((r) => r.months[selectedPeriod])
        .filter((m) => m && m.hasData);
      const scores = entries
        .map((m) => m.scoreVal)
        .filter((v): v is number => v !== null);
      const passTotal = entries.filter(
        (m) => m.nilaiVal === 1 || (m.nilaiVal === null && (m.scoreVal ?? 0) >= 95)
      ).length;
      const perfectCount = scores.filter((s) => s >= 100).length;
      return {
        avgScore:
          scores.length > 0
            ? scores.reduce((a, b) => a + b, 0) / scores.length
            : null,
        passRate: entries.length > 0 ? (passTotal / entries.length) * 100 : null,
        perfectCount,
        filledTotal: entries.length,
        passTotal,
      };
    }

    const avgScores = filteredRecords
      .map((r) => r.avgScore)
      .filter((v): v is number => v !== null);
    const passTotal = filteredRecords.reduce((a, b) => a + b.passCount, 0);
    const filledTotal = filteredRecords.reduce(
      (a, b) => a + b.filledMonthsCount,
      0
    );
    const perfectCount = filteredRecords.filter(
      (r) => r.avgScore !== null && r.avgScore >= 100
    ).length;

    return {
      avgScore:
        avgScores.length > 0
          ? avgScores.reduce((a, b) => a + b, 0) / avgScores.length
          : null,
      passRate: filledTotal > 0 ? (passTotal / filledTotal) * 100 : null,
      perfectCount,
      filledTotal,
      passTotal,
    };
  }, [filteredRecords, isSingleMonth, selectedPeriod]);

  const selectedPerson: PnpRecord | null = useMemo(() => {
    if (!dataset || selectedPersonNo === null) return null;
    return dataset.records.find((r) => r.no === selectedPersonNo) ?? null;
  }, [dataset, selectedPersonNo]);

  const breakdownStats = useMemo(() => {
    if (!dataset) return [];
    return breakdownMode === 'atasan'
      ? dataset.atasanStats
      : dataset.positionStats;
  }, [dataset, breakdownMode]);

  const handleExportCsv = () => {
    if (filteredRecords.length === 0 || !dataset) return;
    onRequireOwner(
      'Export CSV hanya dapat dilakukan oleh admin / pemilik email dashboard.',
      () => {
        const escapeCell = (val: string) =>
          val.includes(',') || val.includes('"') || val.includes('\n')
            ? `"${val.replace(/"/g, '""')}"`
            : val;

        const headers = isSingleMonth
          ? ['NO', 'NAMA', 'ATASAN', 'POSISI', 'BULAN', 'SKOR_PNP', 'NILAI', 'RATA_RATA_YTD']
          : [
              'NO',
              'NAMA',
              'ATASAN',
              'POSISI',
              ...dataset.availableMonths,
              'RATA_RATA',
              'LULUS',
              'PERSENTASE_LULUS',
            ];

        const rows = filteredRecords.map((r) => {
          if (isSingleMonth) {
            const m = r.months[selectedPeriod];
            return [
              String(r.no),
              r.nama,
              r.atasan,
              r.posisi,
              selectedPeriod,
              m?.scoreRaw ?? '',
              m?.nilaiRaw ?? '',
              r.avgScore !== null ? String(r.avgScore) : '',
            ];
          }
          return [
            String(r.no),
            r.nama,
            r.atasan,
            r.posisi,
            ...dataset.availableMonths.map((m) => r.months[m]?.scoreRaw ?? ''),
            r.avgScore !== null ? String(r.avgScore) : '',
            `${r.passCount}/${r.filledMonthsCount}`,
            r.passRate !== null ? `${r.passRate}%` : '',
          ];
        });

        const csv = [
          headers.map(escapeCell).join(','),
          ...rows.map((row) => row.map(escapeCell).join(',')),
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = isSingleMonth
          ? `pnp-${selectedPeriod.toLowerCase()}-2026.csv`
          : 'pnp-rekap-2026.csv';
        link.click();
        URL.revokeObjectURL(url);
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">{contextEyebrow}</p>
          <div>
            <EditableText
              as="h2"
              value={texts.pnpSectionTitle}
              onChange={(v) => onUpdateText('pnpSectionTitle', v)}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              ariaLabel="Edit judul halaman PNP"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.pnpSectionSubtitle}
              onChange={(v) => onUpdateText('pnpSectionSubtitle', v)}
              isEditing={isEditMode}
              className="text-xs text-slate-500 dark:text-slate-400"
              ariaLabel="Edit subjudul halaman PNP"
            />
          </div>
          {dataset && (
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums pt-0.5">
              {dataset.records.length} personel · {dataset.positions.length} posisi ·{' '}
              {dataset.availableMonths.length} bulan terisi
              {lastSyncedAt ? ` · Live Google Sheets (${lastSyncedAt})` : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenDivisions}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#173a7d] dark:hover:bg-blue-500 whitespace-nowrap"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>05. {texts.moduleTitles.divisions}</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-red-200 dark:border-red-500/40 rounded-xl shadow-2xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-red-700 dark:text-red-400">
              Gagal memuat sheet &ldquo;PNP&rdquo;
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
        </div>
      )}

      {loading && !dataset && (
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Memuat data hasil PNP dari Google Spreadsheet...
        </div>
      )}

      {dataset && (
        <>
          {/* 4 Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Personel Terdata</span>
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {filteredRecords.length}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                {selectedPosition === 'ALL' && selectedSuperior === 'ALL'
                  ? `${dataset.positions.length} posisi · ${dataset.superiors.length} atasan`
                  : `${selectedPosition !== 'ALL' ? selectedPosition : 'Semua posisi'}${
                      selectedSuperior !== 'ALL' ? ` · ${selectedSuperior}` : ''
                    }`}
              </p>
            </div>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {isSingleMonth
                    ? `Rata-rata Skor ${getShortMonth(selectedPeriod)}`
                    : 'Rata-rata Skor PNP'}
                </span>
                <BarChart3 className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summaryMetrics.avgScore !== null
                  ? summaryMetrics.avgScore.toFixed(2)
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isSingleMonth
                  ? `Bulan ${selectedPeriod} 2026`
                  : `Akumulasi ${dataset.availableMonths.length} bulan`}
              </p>
            </div>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Tingkat Kelulusan</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summaryMetrics.passRate !== null
                  ? `${summaryMetrics.passRate.toFixed(1)}%`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {summaryMetrics.passTotal}/{summaryMetrics.filledTotal} nilai memenuhi
              </p>
            </div>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Skor Sempurna (100)</span>
                <Award className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summaryMetrics.perfectCount}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Personel meraih rata-rata 100
              </p>
            </div>
          </div>

          {/* 2-Column Charts: Monthly Trend & Atasan/Position Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Tren Rata-rata Skor PNP per Bulan
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Klik bulan untuk memfilter tabel dan kartu KPI di atas.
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
                    trend.avgScore !== null
                      ? Math.max(4, Math.min(100, trend.avgScore))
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
                        isActive ? 'bg-blue-50/80 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span
                          className={`font-medium ${
                            isActive ? 'text-blue-700 dark:text-blue-300 font-semibold' : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {trend.bulan}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {trend.avgScore !== null
                            ? trend.avgScore.toFixed(2)
                            : '—'}{' '}
                          · {trend.passCount}/{trend.participantCount} lulus
                        </span>
                      </div>
                      <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded ${
                            isActive ? 'bg-blue-600 dark:bg-blue-400' : 'bg-[#0f295c] dark:bg-blue-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {breakdownMode === 'atasan'
                      ? 'Rata-rata PNP per Atasan'
                      : 'Rata-rata PNP per Posisi'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Klik baris untuk memfilter daftar personel di bawah.
                  </p>
                </div>

                <div className="flex items-center gap-1 p-0.5 bg-slate-100/90 dark:bg-slate-800/80 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setBreakdownMode('atasan')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      breakdownMode === 'atasan'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    Per Atasan
                  </button>
                  <button
                    type="button"
                    onClick={() => setBreakdownMode('posisi')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      breakdownMode === 'posisi'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    Per Posisi
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {breakdownStats.map((group) => {
                  const isActive =
                    breakdownMode === 'atasan'
                      ? selectedSuperior === group.name
                      : selectedPosition === group.name;
                  const pct =
                    group.avgScore !== null
                      ? Math.max(4, Math.min(100, group.avgScore))
                      : 0;

                  return (
                    <button
                      key={group.name}
                      type="button"
                      onClick={() => {
                        if (breakdownMode === 'atasan') {
                          setSelectedSuperior((prev) =>
                            prev === group.name ? 'ALL' : group.name
                          );
                        } else {
                          setSelectedPosition((prev) =>
                            prev === group.name ? 'ALL' : group.name
                          );
                        }
                      }}
                      className={`w-full text-left space-y-1 p-1.5 rounded-lg transition-colors ${
                        isActive ? 'bg-blue-50/80 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span
                          className={`font-medium truncate ${
                            isActive ? 'text-blue-700 dark:text-blue-300 font-semibold' : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {group.name}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                          {group.avgScore !== null
                            ? group.avgScore.toFixed(2)
                            : '—'}{' '}
                          · {group.memberCount} org
                        </span>
                      </div>
                      <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded ${
                            isActive ? 'bg-blue-600 dark:bg-blue-400' : 'bg-blue-500 dark:bg-blue-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Selected Person Detail Drawer */}
          {selectedPerson && (
            <section className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-blue-200 dark:border-blue-500/40 rounded-xl shadow-2xs p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    Rincian Hasil PNP Bulanan · {selectedPerson.posisi} · Atasan:{' '}
                    {selectedPerson.atasan}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedPerson.nama}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    No #{selectedPerson.no} · Rata-rata{' '}
                    {selectedPerson.avgScore !== null
                      ? selectedPerson.avgScore.toFixed(2)
                      : '—'}{' '}
                    · Lulus {selectedPerson.passCount}/
                    {selectedPerson.filledMonthsCount} bulan (
                    {selectedPerson.passRate !== null
                      ? `${selectedPerson.passRate}%`
                      : '—'}
                    )
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPersonNo(null)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 self-start sm:self-auto"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tutup Detail</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
                {dataset.availableMonths.map((bulan) => {
                  const entry = selectedPerson.months[bulan];
                  const isPass = entry?.nilaiVal === 1;
                  const isFail = entry?.nilaiVal === 0;
                  return (
                    <div
                      key={bulan}
                      className="border border-slate-200/80 dark:border-slate-700/60 rounded-lg p-3 bg-slate-50/70 dark:bg-slate-800/60 space-y-1"
                    >
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {getShortMonth(bulan)} 2026
                      </p>
                      <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {entry?.scoreRaw || '—'}
                      </p>
                      <p
                        className={`text-[11px] font-medium ${
                          isPass
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isFail
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {isPass
                          ? 'Nilai: 1 (Lulus)'
                          : isFail
                            ? 'Nilai: 0 (Tidak Lulus)'
                            : 'Belum Ada Nilai'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Searchable, Filterable PNP Leaderboard Table */}
          <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {isSingleMonth
                    ? `Hasil PNP Bulan ${selectedPeriod} 2026`
                    : 'Daftar Lengkap Hasil PNP 2026'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Menampilkan {filteredRecords.length} dari {dataset.records.length}{' '}
                  personel. Klik baris nama untuk rincian tiap bulan.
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
                    placeholder="Cari nama atau atasan..."
                    aria-label="Cari nama atau atasan PNP"
                    className="h-8 pl-8 pr-3 text-xs border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 dark:focus:border-blue-400"
                  />
                </div>

                <select
                  value={selectedPosition}
                  onChange={(e) => setSelectedPosition(e.target.value)}
                  aria-label="Filter posisi PNP"
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
                >
                  <option value="ALL">Semua Posisi</option>
                  {dataset.positions.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedSuperior}
                  onChange={(e) => setSelectedSuperior(e.target.value)}
                  aria-label="Filter atasan PNP"
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
                >
                  <option value="ALL">Semua Atasan</option>
                  {dataset.superiors.map((sup) => (
                    <option key={sup} value={sup}>
                      {sup}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as PnpSortKey)}
                  aria-label="Urutkan hasil PNP"
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
                >
                  <option value="no">Urut: No</option>
                  <option value="score-desc">Urut: Skor Tertinggi</option>
                  <option value="score-asc">Urut: Skor Terendah</option>
                  <option value="name">Urut: Nama A–Z</option>
                </select>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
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
                      <th className="py-2.5 px-4 whitespace-nowrap">No</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Nama</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Atasan</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Posisi</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">
                        Skor {getShortMonth(selectedPeriod)}
                      </th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">
                        Nilai
                      </th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">
                        Rata-rata YTD
                      </th>
                    </tr>
                  ) : (
                    <tr className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-2.5 px-4 whitespace-nowrap">No</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Nama</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Atasan</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Posisi</th>
                      {dataset.availableMonths.map((bulan) => (
                        <th
                          key={bulan}
                          className="py-2.5 px-2.5 text-right whitespace-nowrap"
                        >
                          {getShortMonth(bulan)}
                        </th>
                      ))}
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">
                        Rata-rata
                      </th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">
                        Lulus
                      </th>
                    </tr>
                  )}
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-300">
                  {filteredRecords.map((rec) => {
                    const isSelected = selectedPersonNo === rec.no;
                    if (isSingleMonth) {
                      const entry = rec.months[selectedPeriod];
                      return (
                        <tr
                          key={rec.no}
                          onClick={() => setSelectedPersonNo(rec.no)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-blue-50/70 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {rec.no}
                          </td>
                          <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {rec.nama}
                          </td>
                          <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {rec.atasan}
                          </td>
                          <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {rec.posisi}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {entry?.scoreRaw || '—'}
                          </td>
                          <td
                            className={`py-2.5 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                              entry?.nilaiVal === 1
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : entry?.nilaiVal === 0
                                  ? 'text-red-700 dark:text-red-400'
                                  : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {entry?.nilaiRaw || '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                            {rec.avgScore !== null ? rec.avgScore.toFixed(2) : '—'}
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
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {rec.no}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {rec.nama}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {rec.atasan}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {rec.posisi}
                        </td>
                        {dataset.availableMonths.map((bulan) => {
                          const m = rec.months[bulan];
                          const isLow =
                            m?.scoreVal !== null && m.scoreVal < 100;
                          return (
                            <td
                              key={bulan}
                              className={`py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap ${
                                !m?.hasData
                                  ? 'text-slate-300 dark:text-slate-600'
                                  : m.nilaiVal === 0
                                    ? 'text-red-700 dark:text-red-400 font-semibold'
                                    : isLow
                                      ? 'text-amber-700 dark:text-amber-400 font-medium'
                                      : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {m?.scoreRaw || '—'}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                          {rec.avgScore !== null ? rec.avgScore.toFixed(2) : '—'}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {rec.passCount}/{rec.filledMonthsCount}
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
