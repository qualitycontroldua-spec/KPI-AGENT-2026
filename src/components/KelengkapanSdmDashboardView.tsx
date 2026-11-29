import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  Lock,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { MODULE_THEMES } from '../data/moduleThemes';
import {
  KELENGKAPAN_SDM_SHEET_URL,
  SDM_MANDATORY_FIELD_LABELS,
  SdmEmployeeRecord,
  SdmMandatoryFieldKey,
  SdmSheetDataset,
} from '../services/sdmSheetParser';
import { EditableText } from './EditableText';

interface KelengkapanSdmDashboardViewProps {
  dataset: SdmSheetDataset | null;
  loading: boolean;
  error: string | null;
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
  onRequestOpenSheetUrl: (url: string) => void;
}

type SdmSortKey = 'no' | 'completeness-asc' | 'completeness-desc' | 'name';
type SdmStatusFilter = 'ALL' | 'lengkap' | 'perlu-lengkapi';
type BreakdownTab = 'posisi' | 'pendidikan' | 'bank';

export function KelengkapanSdmDashboardView({
  dataset,
  loading,
  error,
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
  onRequestOpenSheetUrl,
}: KelengkapanSdmDashboardViewProps) {
  const theme = MODULE_THEMES.divisions;
  const [search, setSearch] = useState('');
  const [posisiFilter, setPosisiFilter] = useState<string>('ALL');
  const [pendidikanFilter, setPendidikanFilter] = useState<string>('ALL');
  const [bankFilter, setBankFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<SdmStatusFilter>('ALL');
  const [missingFieldFilter, setMissingFieldFilter] = useState<
    SdmMandatoryFieldKey | 'ALL'
  >('ALL');
  const [sortBy, setSortBy] = useState<SdmSortKey>('no');
  const [breakdownTab, setBreakdownTab] = useState<BreakdownTab>('posisi');
  const [selectedPersonNo, setSelectedPersonNo] = useState<number | null>(null);

  const alreadyReturningToDivisions = backLabel.includes(
    texts.moduleTitles.divisions
  );

  const cohortRecords = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();

    return dataset.records.filter((rec) => {
      if (posisiFilter !== 'ALL' && rec.namaPosisi !== posisiFilter) return false;
      if (
        pendidikanFilter !== 'ALL' &&
        rec.levelPendidikan !== pendidikanFilter
      ) {
        return false;
      }
      if (bankFilter !== 'ALL' && rec.bankName !== bankFilter) return false;
      if (
        missingFieldFilter !== 'ALL' &&
        !rec.missingFields.includes(missingFieldFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        rec.nama.toLowerCase().includes(q) ||
        rec.namaPosisi.toLowerCase().includes(q) ||
        rec.kota.toLowerCase().includes(q) ||
        rec.noKtp.toLowerCase().includes(q) ||
        rec.email.toLowerCase().includes(q) ||
        rec.jurusan.toLowerCase().includes(q) ||
        rec.instansiPendidikan.toLowerCase().includes(q)
      );
    });
  }, [
    dataset,
    posisiFilter,
    pendidikanFilter,
    bankFilter,
    missingFieldFilter,
    search,
  ]);

  const filteredRecords = useMemo(() => {
    const list =
      statusFilter === 'ALL'
        ? cohortRecords
        : cohortRecords.filter((rec) => rec.status === statusFilter);

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.nama.localeCompare(b.nama);
      if (sortBy === 'completeness-asc') {
        return a.completenessPct - b.completenessPct || a.no - b.no;
      }
      if (sortBy === 'completeness-desc') {
        return b.completenessPct - a.completenessPct || a.no - b.no;
      }
      return a.no - b.no;
    });
  }, [cohortRecords, statusFilter, sortBy]);

  const summary = useMemo(() => {
    const total = cohortRecords.length;
    if (total === 0) {
      return {
        total: 0,
        ready: 0,
        incomplete: 0,
        avgPct: 0,
        agentCount: 0,
        nonAgentCount: 0,
      };
    }
    const ready = cohortRecords.filter((r) => r.status === 'lengkap').length;
    const incomplete = total - ready;
    const avgPct = Number(
      (
        cohortRecords.reduce((sum, r) => sum + r.completenessPct, 0) / total
      ).toFixed(1)
    );
    const agentCount = cohortRecords.filter(
      (r) => r.namaPosisi.toLowerCase() === 'agent'
    ).length;
    return {
      total,
      ready,
      incomplete,
      avgPct,
      agentCount,
      nonAgentCount: total - agentCount,
    };
  }, [cohortRecords]);

  const sortedFieldCompleteness = useMemo(() => {
    if (!dataset) return [];
    return [...dataset.fieldCompleteness].sort(
      (a, b) => a.pct - b.pct || b.missingCount - a.missingCount
    );
  }, [dataset]);

  const activeBreakdownItems = useMemo(() => {
    if (!dataset) return [];
    if (breakdownTab === 'pendidikan') return dataset.pendidikanStats;
    if (breakdownTab === 'bank') return dataset.bankStats;
    return dataset.posisiStats;
  }, [dataset, breakdownTab]);

  const maxBreakdownCount = useMemo(
    () => Math.max(1, ...activeBreakdownItems.map((i) => i.count)),
    [activeBreakdownItems]
  );

  const selectedPerson: SdmEmployeeRecord | null = useMemo(() => {
    if (!dataset || selectedPersonNo === null) return null;
    return dataset.records.find((r) => r.no === selectedPersonNo) ?? null;
  }, [dataset, selectedPersonNo]);

  const hasActiveFilter =
    posisiFilter !== 'ALL' ||
    pendidikanFilter !== 'ALL' ||
    bankFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    missingFieldFilter !== 'ALL' ||
    search.trim().length > 0;

  const clearAllFilters = () => {
    setPosisiFilter('ALL');
    setPendidikanFilter('ALL');
    setBankFilter('ALL');
    setStatusFilter('ALL');
    setMissingFieldFilter('ALL');
    setSearch('');
  };

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) return;
    onRequireOwner(
      'Export CSV hanya dapat dilakukan oleh admin / pemilik email dashboard.',
      () => {
        const headers = [
          'NO',
          'NAMA',
          'POSISI',
          'JENIS_KELAMIN',
          'TGL_LAHIR',
          'KOTA',
          'NO_HP',
          'EMAIL',
          'NO_KTP',
          'NO_KK',
          'NO_NPWP',
          'BPJS_KESEHATAN',
          'NO_JAMSOSTEK',
          'KODE_FASKES',
          'PENDIDIKAN',
          'JURUSAN',
          'INSTANSI',
          'BANK',
          'NO_REKENING',
          'KELENGKAPAN_PCT',
          'FIELD_KURANG',
        ];
        const esc = (v: string | number) => {
          const s = String(v ?? '');
          return s.includes(',') || s.includes('"') || s.includes('\n')
            ? `"${s.replace(/"/g, '""')}"`
            : s;
        };

        const lines = [
          headers.join(','),
          ...filteredRecords.map((r) =>
            [
              r.no,
              r.nama,
              r.namaPosisi,
              r.jenisKelamin,
              r.tanggalLahir,
              r.kota,
              r.noHp,
              r.email,
              r.noKtp,
              r.noKk,
              r.noNpwp,
              r.noBpjsKesehatan,
              r.noJamsostek,
              r.kodeFaskes,
              r.levelPendidikan,
              r.jurusan,
              r.instansiPendidikan,
              r.bankName,
              r.noRekening,
              `${r.completenessPct}%`,
              r.missingFields.map((k) => SDM_MANDATORY_FIELD_LABELS[k]).join('; '),
            ]
              .map(esc)
              .join(',')
          ),
        ].join('\n');

        const blob = new Blob([lines], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'kelengkapan-data-sdm-qc2-2026.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Module Hero Header */}
      <section
        className={`${theme.headerSurfaceClass} border ${theme.headerBorderClass} rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-2xs`}
      >
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div
            className={`h-10 w-10 rounded-xl ${theme.iconBoxClass} flex items-center justify-center shrink-0 mt-0.5`}
          >
            <FileCheck2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <p className={`text-xs font-semibold ${theme.eyebrowTextClass}`}>
              {contextEyebrow}
            </p>
            <div>
              <EditableText
                as="h2"
                value={texts.sdmSectionTitle}
                onChange={(v) => onUpdateText('sdmSectionTitle', v)}
                isEditing={isEditMode}
                className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
                ariaLabel="Edit judul Kelengkapan Data SDM QC2"
              />
            </div>
            <div>
              <EditableText
                as="p"
                multiline
                value={texts.sdmSectionSubtitle}
                onChange={(v) => onUpdateText('sdmSectionSubtitle', v)}
                isEditing={isEditMode}
                className="text-xs text-slate-600 dark:text-slate-300"
                ariaLabel="Edit subjudul Kelengkapan Data SDM QC2"
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums pt-0.5">
              {dataset
                ? `${dataset.totalPersonnel} personel terdaftar · ${dataset.readyCount} siap Create NIK · ${dataset.incompleteCount} perlu dilengkapi`
                : 'Memuat data SDM...'}
              {lastSyncedAt ? ` · Live Google Sheets (${lastSyncedAt})` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          {!alreadyReturningToDivisions && (
            <button
              type="button"
              onClick={onOpenDivisions}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-rose-200/90 dark:border-rose-500/40 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-rose-800 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors whitespace-nowrap"
            >
              <span>05. {texts.moduleTitles.divisions}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onRequestOpenSheetUrl(KELENGKAPAN_SDM_SHEET_URL)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-colors whitespace-nowrap"
          >
            {!isOwnerVerified && (
              <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            )}
            <span>Buka File SDM</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg ${theme.primaryButtonClass} text-xs font-semibold transition-colors whitespace-nowrap`}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{loading ? 'Memuat...' : 'Muat Ulang'}</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-500/40 bg-red-50/90 dark:bg-red-950/50 px-4 py-3 text-xs text-red-800 dark:text-red-300 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRefresh}
            className="px-3 py-1.5 rounded-md bg-red-700 text-white font-medium hover:bg-red-800 shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {loading && !dataset ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-28 rounded-xl border border-white/75 dark:border-slate-700/60 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md animate-pulse p-4"
            />
          ))}
        </div>
      ) : dataset ? (
        <>
          {/* Section 1: 4 Interactive KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4 hover:border-rose-300 dark:hover:border-rose-500/50 hover:shadow-sm transition-all">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Personel Terdata (Create NIK)</span>
                <Users className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summary.total}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                Agent: {summary.agentCount} · Non-Agent: {summary.nonAgentCount}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) =>
                  prev === 'lengkap' ? 'ALL' : 'lengkap'
                )
              }
              aria-pressed={statusFilter === 'lengkap'}
              className={`text-left rounded-xl p-4 border backdrop-blur-md shadow-2xs transition-all ${
                statusFilter === 'lengkap'
                  ? 'bg-emerald-50/90 dark:bg-emerald-500/15 border-emerald-500 ring-1 ring-emerald-500/30 shadow-xs'
                  : 'bg-white/75 dark:bg-slate-900/72 border-white/75 dark:border-slate-700/60 hover:border-emerald-300 dark:hover:border-emerald-500/50 hover:bg-emerald-50/40 dark:hover:bg-emerald-500/10 hover:shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Siap Create NIK (100%)</span>
                <CheckCircle2
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                {summary.ready}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {summary.total > 0
                  ? `${Math.round((summary.ready / summary.total) * 100)}% dokumen lengkap`
                  : '0%'}
                {' · '}
                {statusFilter === 'lengkap' ? 'Filter aktif' : 'Klik filter'}
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) =>
                  prev === 'perlu-lengkapi' ? 'ALL' : 'perlu-lengkapi'
                )
              }
              aria-pressed={statusFilter === 'perlu-lengkapi'}
              className={`text-left rounded-xl p-4 border backdrop-blur-md shadow-2xs transition-all ${
                statusFilter === 'perlu-lengkapi'
                  ? 'bg-amber-50/90 dark:bg-amber-500/15 border-amber-500 ring-1 ring-amber-500/30 shadow-xs'
                  : 'bg-white/75 dark:bg-slate-900/72 border-white/75 dark:border-slate-700/60 hover:border-amber-300 dark:hover:border-amber-500/50 hover:bg-amber-50/40 dark:hover:bg-amber-500/10 hover:shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Perlu Dilengkapi</span>
                <AlertTriangle
                  className="h-4 w-4 text-amber-600 dark:text-amber-400"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-300">
                {summary.incomplete}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {statusFilter === 'perlu-lengkapi'
                  ? 'Klik lagi untuk tampilkan semua'
                  : 'Klik untuk lihat personel kurang data'}
              </p>
            </button>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4 hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-sm transition-all">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Rata-Rata Kelengkapan</span>
                <FileCheck2
                  className="h-4 w-4 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summary.avgPct}%
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                14 field wajib · NIK terbit: {dataset.nikCreatedCount}/
                {dataset.totalPersonnel}
              </p>
            </div>
          </div>

          {/* Section Divider */}
          <div className="flex items-center gap-3 pt-1">
            <span className="h-1.5 w-6 rounded-full bg-rose-600 dark:bg-rose-400 shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Audit Kelengkapan Field &amp; Sebaran SDM
            </h3>
            <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
          </div>

          {/* Section 2: Interactive Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Chart A: Field Completeness Audit (clickable to filter missing field) */}
            <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Audit 14 Dokumen Wajib Create NIK
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Klik baris dengan data kosong untuk menyaring personel terkait.
                  </p>
                </div>
                {missingFieldFilter !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setMissingFieldFilter('ALL')}
                    className="text-xs font-medium text-rose-700 dark:text-rose-400 hover:underline shrink-0"
                  >
                    Reset Field
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                {sortedFieldCompleteness.map((field) => {
                  const isSelected = missingFieldFilter === field.key;
                  const hasGap = field.missingCount > 0;
                  const barColor =
                    field.pct < 90
                      ? 'bg-rose-600 dark:bg-rose-500'
                      : field.pct < 100
                        ? 'bg-amber-500 dark:bg-amber-400'
                        : 'bg-emerald-600 dark:bg-emerald-500';

                  return (
                    <button
                      key={field.key}
                      type="button"
                      disabled={!hasGap}
                      onClick={() =>
                        setMissingFieldFilter((prev) =>
                          prev === field.key ? 'ALL' : field.key
                        )
                      }
                      className={`w-full text-left rounded-lg px-2.5 py-2 border transition-all ${
                        isSelected
                          ? 'bg-rose-50/90 dark:bg-rose-500/15 border-rose-400 dark:border-rose-500/50'
                          : hasGap
                            ? 'border-transparent hover:bg-slate-50/80 dark:hover:bg-slate-800/60 hover:border-slate-200 dark:hover:border-slate-700 cursor-pointer'
                            : 'border-transparent opacity-90 cursor-default'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {field.label}
                        </span>
                        <span className="font-mono tabular-nums whitespace-nowrap text-slate-600 dark:text-slate-400">
                          {field.filledCount}/{dataset.totalPersonnel} ({field.pct}%)
                          {hasGap && (
                            <span className="text-amber-700 dark:text-amber-400 font-semibold">
                              {' '}
                              · {field.missingCount} kosong
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded transition-all ${barColor}`}
                          style={{ width: `${Math.max(4, field.pct)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Chart B: Breakdown by Posisi / Pendidikan / Bank */}
            <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Sebaran Personel QC2
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Klik bar untuk memfilter tabel karyawan di bawah.
                  </p>
                </div>

                <div
                  className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/80 rounded-lg shrink-0"
                  role="tablist"
                  aria-label="Pilih kategori grafik sebaran SDM"
                >
                  {(
                    [
                      ['posisi', 'Posisi'],
                      ['pendidikan', 'Pendidikan'],
                      ['bank', 'Bank'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={breakdownTab === key}
                      onClick={() => setBreakdownTab(key)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        breakdownTab === key
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {activeBreakdownItems.map((item) => {
                  const isActive =
                    (breakdownTab === 'posisi' && posisiFilter === item.name) ||
                    (breakdownTab === 'pendidikan' &&
                      pendidikanFilter === item.name) ||
                    (breakdownTab === 'bank' && bankFilter === item.name);

                  const handleClickBar = () => {
                    if (breakdownTab === 'posisi') {
                      setPosisiFilter((p) => (p === item.name ? 'ALL' : item.name));
                    } else if (breakdownTab === 'pendidikan') {
                      setPendidikanFilter((p) =>
                        p === item.name ? 'ALL' : item.name
                      );
                    } else {
                      setBankFilter((p) => (p === item.name ? 'ALL' : item.name));
                    }
                  };

                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={handleClickBar}
                      className={`w-full text-left rounded-lg px-2.5 py-2 border transition-all ${
                        isActive
                          ? 'bg-rose-50/90 dark:bg-rose-500/15 border-rose-400 dark:border-rose-500/50'
                          : 'border-transparent hover:bg-slate-50/80 dark:hover:bg-slate-800/60 hover:border-slate-200 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {item.name}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {item.count} org · {item.readyCount} lengkap · avg{' '}
                          {item.avgCompletenessPct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded transition-all ${
                            isActive ? 'bg-rose-600 dark:bg-rose-400' : 'bg-[#0f295c] dark:bg-blue-500'
                          }`}
                          style={{
                            width: `${Math.max(6, Math.round((item.count / maxBreakdownCount) * 100))}%`,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Section Divider */}
          <div className="flex items-center gap-3 pt-1">
            <span className="h-1.5 w-6 rounded-full bg-[#0f295c] dark:bg-blue-400 shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Direktori Kelengkapan Data SDM ({filteredRecords.length} Personel)
            </h3>
            <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
          </div>

          {/* Section 3: Filter & Directory Table */}
          <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Data Karyawan Format Create NIK ({filteredRecords.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Klik baris karyawan untuk melihat detail identitas, BPJS, pendidikan, rekening bank, dan daftar data yang belum lengkap.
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
                    placeholder="Cari nama, kota, KTP, jurusan..."
                    aria-label="Cari karyawan SDM"
                    className="h-8 pl-8 pr-3 text-xs border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-rose-600 dark:focus:border-rose-400"
                  />
                </div>

                <select
                  value={posisiFilter}
                  onChange={(e) => setPosisiFilter(e.target.value)}
                  aria-label="Filter posisi SDM"
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200"
                >
                  <option value="ALL">Semua Posisi</option>
                  {dataset.posisiStats.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} ({p.count})
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as SdmStatusFilter)
                  }
                  aria-label="Filter status kelengkapan SDM"
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="lengkap">Siap Create NIK (100%)</option>
                  <option value="perlu-lengkapi">Perlu Dilengkapi</option>
                </select>

                <select
                  value={pendidikanFilter}
                  onChange={(e) => setPendidikanFilter(e.target.value)}
                  aria-label="Filter jenjang pendidikan"
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200"
                >
                  <option value="ALL">Semua Pendidikan</option>
                  {dataset.pendidikanStats.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} ({p.count})
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SdmSortKey)}
                  aria-label="Urutkan data SDM"
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200"
                >
                  <option value="no">Urut No Sheet</option>
                  <option value="completeness-asc">Kelengkapan Terendah</option>
                  <option value="completeness-desc">Kelengkapan Tertinggi</option>
                  <option value="name">Nama A–Z</option>
                </select>

                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="h-8 px-2.5 rounded-md border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/15 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/25 whitespace-nowrap"
                  >
                    Reset
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#173a7d] dark:hover:bg-blue-500 whitespace-nowrap"
                >
                  {!isOwnerVerified && (
                    <Lock className="h-3 w-3 text-blue-200" aria-hidden="true" />
                  )}
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[540px]">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 z-10">
                  <tr className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <th className="py-2.5 px-4 whitespace-nowrap">No</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Nama &amp; Email</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Posisi</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Domisili &amp; Kontak</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Pendidikan &amp; Bank</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">BPJS &amp; NPWP</th>
                    <th className="py-2.5 px-4 whitespace-nowrap text-right">
                      Kelengkapan
                    </th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-10 text-center text-slate-500 dark:text-slate-400"
                      >
                        Tidak ada personel yang sesuai dengan filter saat ini.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((rec) => (
                      <tr
                        key={rec.no}
                        onClick={() => setSelectedPersonNo(rec.no)}
                        className="hover:bg-rose-50/40 dark:hover:bg-rose-500/10 cursor-pointer transition-colors"
                      >
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {rec.no}
                        </td>
                        <td className="py-2.5 px-4 min-w-[200px]">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            {rec.nama}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
                            {rec.email || 'Email kosong'}
                          </p>
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {rec.namaPosisi}
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <p className="text-slate-800 dark:text-slate-200 font-medium">{rec.kota}</p>
                          <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {rec.noHp || '—'}
                          </p>
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <p className="text-slate-800 dark:text-slate-200">
                            {rec.levelPendidikan} · {rec.jurusan || '—'}
                          </p>
                          <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {rec.bankName} · {rec.noRekening || '—'}
                          </p>
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap font-mono tabular-nums">
                          <p
                            className={
                              rec.noBpjsKesehatan && rec.noJamsostek
                                ? 'text-slate-700 dark:text-slate-300'
                                : 'text-amber-700 dark:text-amber-400 font-semibold'
                            }
                          >
                            BPJS: {rec.noBpjsKesehatan ? 'Ada' : 'Kosong'} · JSK:{' '}
                            {rec.noJamsostek ? 'Ada' : 'Kosong'}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            NPWP: {rec.noNpwp ? 'Ada' : 'Kosong'} · Faskes:{' '}
                            {rec.kodeFaskes ? 'Ada' : 'Kosong'}
                          </p>
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap font-mono tabular-nums">
                          <div className="inline-flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded ${
                                  rec.status === 'lengkap'
                                    ? 'bg-emerald-600 dark:bg-emerald-500'
                                    : 'bg-amber-500 dark:bg-amber-400'
                                }`}
                                style={{ width: `${rec.completenessPct}%` }}
                              />
                            </div>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {rec.completenessPct}%
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          {rec.status === 'lengkap' ? (
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                              Siap Create NIK
                            </span>
                          ) : (
                            <span className="text-amber-700 dark:text-amber-400 font-semibold">
                              Kurang {rec.missingFields.length}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}

      {/* Employee Detail Modal / Slide-over Drawer */}
      {selectedPerson && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail SDM ${selectedPerson.nama}`}
          onClick={() => setSelectedPersonNo(null)}
        >
          <div
            className="w-full max-w-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md h-full shadow-xl border-l border-slate-200 dark:border-slate-700 overflow-y-auto p-5 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                  Profil &amp; Checklist Create NIK · No {selectedPerson.no}
                </p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {selectedPerson.nama}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedPerson.namaPosisi} · {selectedPerson.jenisKelamin} ·{' '}
                  {selectedPerson.kota}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPersonNo(null)}
                aria-label="Tutup detail personel SDM"
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Completeness Summary */}
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/80 dark:bg-slate-800/60 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Skor Kelengkapan Dokumen Wajib
                </span>
                <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                  {selectedPerson.filledMandatoryCount}/
                  {selectedPerson.totalMandatoryCount} (
                  {selectedPerson.completenessPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className={`h-full rounded ${
                    selectedPerson.status === 'lengkap'
                      ? 'bg-emerald-600 dark:bg-emerald-500'
                      : 'bg-amber-500 dark:bg-amber-400'
                  }`}
                  style={{ width: `${selectedPerson.completenessPct}%` }}
                />
              </div>
              {selectedPerson.missingFields.length > 0 ? (
                <p className="text-xs text-amber-800 dark:text-amber-300 font-medium">
                  Perlu dilengkapi:{' '}
                  {selectedPerson.missingFields
                    .map((k) => SDM_MANDATORY_FIELD_LABELS[k])
                    .join(', ')}
                </p>
              ) : (
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  Seluruh 14 field wajib Create NIK sudah terisi lengkap.
                </p>
              )}
            </div>

            {/* Identity & Contact */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Identitas &amp; Kontak
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 rounded-xl p-4">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">NIK HR</span>
                  <p className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {selectedPerson.nik || 'Belum diterbitkan'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Tempat, Tgl Lahir</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.kotaLahir}, {selectedPerson.tanggalLahir}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">No KTP ({selectedPerson.masaBerlakuKtp})</span>
                  <p className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.noKtp || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">No Kartu Keluarga (KK)</span>
                  <p className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.noKk || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">No NPWP</span>
                  <p
                    className={`font-mono tabular-nums font-medium ${
                      selectedPerson.noNpwp ? 'text-slate-900 dark:text-slate-100' : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {selectedPerson.noNpwp || 'Belum diisi'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Agama / Suku / Gol. Darah</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.agama} · {selectedPerson.suku} ·{' '}
                    {selectedPerson.golonganDarah}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Status Nikah &amp; Anak</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.statusNikah} ({selectedPerson.jumlahAnak}{' '}
                    anak)
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Nama Ibu Kandung</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.namaIbu || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">No HP</span>
                  <p className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.noHp || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Email</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100 break-all">
                    {selectedPerson.email || '—'}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400">Alamat Domisili</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.alamat}, {selectedPerson.kota}
                  </p>
                </div>
              </div>
            </div>

            {/* BPJS, Pendidikan, Rekening */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                BPJS, Pendidikan &amp; Rekening Payroll
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 rounded-xl p-4">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">BPJS Kesehatan</span>
                  <p
                    className={`font-mono tabular-nums font-medium ${
                      selectedPerson.noBpjsKesehatan
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {selectedPerson.noBpjsKesehatan || 'Belum diisi'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">No Jamsostek</span>
                  <p
                    className={`font-mono tabular-nums font-medium ${
                      selectedPerson.noJamsostek
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {selectedPerson.noJamsostek || 'Belum diisi'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Kode Faskes / Gigi</span>
                  <p
                    className={`font-mono tabular-nums font-medium ${
                      selectedPerson.kodeFaskes
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {selectedPerson.kodeFaskes || 'Belum diisi'}
                    {selectedPerson.kodeFaskesGigi
                      ? ` / ${selectedPerson.kodeFaskesGigi}`
                      : ''}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Pendidikan</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.levelPendidikan} · {selectedPerson.jurusan} (
                    {selectedPerson.tahunLulus})
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 dark:text-slate-400">Instansi Pendidikan</span>
                  <p
                    className={`font-medium ${
                      selectedPerson.instansiPendidikan
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {selectedPerson.instansiPendidikan || 'Belum diisi'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Bank &amp; No Rekening</span>
                  <p className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {selectedPerson.bankName} · {selectedPerson.noRekening || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Kantor Cabang Bank</span>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {selectedPerson.kantorCabangBank}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
