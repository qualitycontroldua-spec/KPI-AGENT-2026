import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  CalendarRange,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import {
  MAX_TUDIN_TUSIF_PER_CATEGORY,
  TUDIN_TUSIF_CATEGORY_LABELS,
  TUDIN_TUSIF_FOLDER_URL,
  TudinTusifCategoryKey,
  TudinTusifCounts,
  TudinTusifDataset,
} from '../services/tudinTusifParser';
import { MONTHS_ORDER } from '../types/kpi';
import { getShortMonth } from '../utils/kpiParser';
import { maskSpreadsheetUrl } from '../utils/urlMasking';
import { EditableText } from './EditableText';

interface TudinTusifDashboardViewProps {
  dataset: TudinTusifDataset | null;
  loading: boolean;
  error: string | null;
  selectedPeriod: string;
  onSelectMonth: (month: string) => void;
  contextEyebrow: string;
  backLabel: string;
  onBack: () => void;
  onOpenAttendance: () => void;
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

type TudinViewTab = 'resume' | 'detail';
type RuleFilter = 'ALL' | 'violation' | 'compliant';
type ResumeSortKey =
  | 'violation-first'
  | 'no'
  | 'total-desc'
  | 'tudin-desc'
  | 'tusift-desc'
  | 'name';
type DetailJenisFilter = 'ALL' | 'TUDIN' | 'TUSIFT';

const CATEGORY_KEYS: TudinTusifCategoryKey[] = [
  'tudinMengajukan',
  'tudinDiajukan',
  'tusiftMengajukan',
  'tusiftDiajukan',
];

function formatExceededCategories(categories: TudinTusifCategoryKey[]): string {
  return categories.map((k) => TUDIN_TUSIF_CATEGORY_LABELS[k]).join(', ');
}

export function TudinTusifDashboardView({
  dataset,
  loading,
  error,
  selectedPeriod,
  onSelectMonth,
  contextEyebrow,
  backLabel,
  onBack,
  onOpenAttendance,
  onRefresh,
  texts,
  isEditMode,
  onUpdateText,
  lastSyncedAt,
  isOwnerVerified,
  onRequireOwner,
  onRequestOpenSheetUrl,
}: TudinTusifDashboardViewProps) {
  const [viewTab, setViewTab] = useState<TudinViewTab>('resume');
  const [search, setSearch] = useState('');
  const [tlFilter, setTlFilter] = useState<string>('ALL');
  const [posisiFilter, setPosisiFilter] = useState<string>('ALL');
  const [ruleFilter, setRuleFilter] = useState<RuleFilter>('ALL');
  const [sortBy, setSortBy] = useState<ResumeSortKey>('violation-first');
  const [jenisFilter, setJenisFilter] = useState<DetailJenisFilter>('ALL');
  const [selectedPersonKey, setSelectedPersonKey] = useState<string | null>(null);

  const activeMonth = useMemo(() => {
    if (!dataset) return 'ALL';
    if (
      selectedPeriod !== 'ALL' &&
      !['Q1', 'Q2', 'Q3', 'Q4'].includes(selectedPeriod) &&
      dataset.availableMonths.includes(selectedPeriod)
    ) {
      return selectedPeriod;
    }
    return 'ALL';
  }, [dataset, selectedPeriod]);

  const activeMonthSummary = useMemo(() => {
    if (!dataset || activeMonth === 'ALL') return null;
    return (
      dataset.monthlySummaries.find((m) => m.month === activeMonth) ?? null
    );
  }, [dataset, activeMonth]);

  // Build normalized rows for Resume table (either single month or Jan-Nov cumulative)
  const resumeTableRows = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();

    interface NormalizedResumeRow {
      personKey: string;
      no: number;
      nama: string;
      tl: string;
      perner: string;
      posisi: string;
      counts: TudinTusifCounts;
      monthlyCategoryPeaks: Record<TudinTusifCategoryKey, number>;
      hasMonthlyViolation: boolean;
      exceededCategoriesAcrossPeriod: TudinTusifCategoryKey[];
      violationMonthsLabel: string;
      highestMonthlyCount: number;
    }

    const rawList: NormalizedResumeRow[] =
      activeMonth !== 'ALL'
        ? (dataset.resumeByMonth[activeMonth] ?? []).map((rec) => ({
            personKey: rec.personKey,
            no: rec.no,
            nama: rec.nama,
            tl: rec.tl,
            perner: rec.perner,
            posisi: rec.posisi,
            counts: rec.counts,
            monthlyCategoryPeaks: {
              tudinMengajukan: rec.counts.tudinMengajukan,
              tudinDiajukan: rec.counts.tudinDiajukan,
              tusiftMengajukan: rec.counts.tusiftMengajukan,
              tusiftDiajukan: rec.counts.tusiftDiajukan,
            },
            hasMonthlyViolation: rec.counts.hasViolation,
            exceededCategoriesAcrossPeriod: rec.counts.exceededCategories,
            violationMonthsLabel: rec.counts.hasViolation
              ? `${getShortMonth(activeMonth)}: ${rec.counts.exceededCategories
                  .map(
                    (c) =>
                      `${TUDIN_TUSIF_CATEGORY_LABELS[c]} (${rec.counts[c]}x)`
                  )
                  .join(', ')}`
              : '',
            highestMonthlyCount: rec.counts.maxCount,
          }))
        : dataset.personSummaries.map((person) => {
            const catSet = new Set<TudinTusifCategoryKey>();
            const peaks: Record<TudinTusifCategoryKey, number> = {
              tudinMengajukan: 0,
              tudinDiajukan: 0,
              tusiftMengajukan: 0,
              tusiftDiajukan: 0,
            };
            for (const mc of Object.values(person.monthlyCounts)) {
              for (const k of CATEGORY_KEYS) {
                if (mc[k] > peaks[k]) peaks[k] = mc[k];
              }
            }
            for (const v of person.violationMonths) {
              for (const c of v.categories) {
                catSet.add(c);
              }
            }
            const monthLabels = person.violationMonths
              .map((v) => `${getShortMonth(v.month)} (${v.maxCount}x)`)
              .join(', ');
            return {
              personKey: person.personKey,
              no: person.no,
              nama: person.nama,
              tl: person.tl,
              perner: person.perner,
              posisi: person.posisi,
              counts: person.cumulative,
              monthlyCategoryPeaks: peaks,
              hasMonthlyViolation: person.hasMonthlyViolation,
              exceededCategoriesAcrossPeriod: Array.from(catSet),
              violationMonthsLabel: monthLabels,
              highestMonthlyCount: person.highestMonthlyCount,
            };
          });

    const filtered = rawList.filter((row) => {
      if (tlFilter !== 'ALL' && row.tl !== tlFilter) return false;
      if (posisiFilter !== 'ALL' && row.posisi !== posisiFilter) return false;
      if (ruleFilter === 'violation' && !row.hasMonthlyViolation) return false;
      if (ruleFilter === 'compliant' && row.hasMonthlyViolation) return false;
      if (!q) return true;
      return (
        row.nama.toLowerCase().includes(q) ||
        row.perner.toLowerCase().includes(q) ||
        row.tl.toLowerCase().includes(q) ||
        row.posisi.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'violation-first') {
        if (a.hasMonthlyViolation !== b.hasMonthlyViolation) {
          return a.hasMonthlyViolation ? -1 : 1;
        }
        if (b.highestMonthlyCount !== a.highestMonthlyCount) {
          return b.highestMonthlyCount - a.highestMonthlyCount;
        }
        return b.counts.totalAll - a.counts.totalAll || a.no - b.no;
      }
      if (sortBy === 'total-desc') {
        return b.counts.totalAll - a.counts.totalAll || a.no - b.no;
      }
      if (sortBy === 'tudin-desc') {
        return b.counts.totalTudin - a.counts.totalTudin || a.no - b.no;
      }
      if (sortBy === 'tusift-desc') {
        return b.counts.totalTusift - a.counts.totalTusift || a.no - b.no;
      }
      if (sortBy === 'name') {
        return a.nama.localeCompare(b.nama);
      }
      return a.no - b.no;
    });
  }, [
    dataset,
    activeMonth,
    tlFilter,
    posisiFilter,
    ruleFilter,
    search,
    sortBy,
  ]);

  // Map personKey or lowercased name -> whether they have a >2x violation in that month
  const monthViolationLookup = useMemo(() => {
    const map = new Map<string, Set<string>>();
    if (!dataset) return map;
    for (const [m, rows] of Object.entries(dataset.resumeByMonth)) {
      const set = new Set<string>();
      for (const r of rows) {
        if (r.counts.hasViolation) {
          set.add(r.nama.trim().toLowerCase());
          if (r.perner && r.perner !== '—') {
            set.add(r.perner.trim().toLowerCase());
          }
        }
      }
      map.set(m, set);
    }
    return map;
  }, [dataset]);

  const filteredDetailRecords = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();

    return dataset.detailRecords.filter((rec) => {
      if (activeMonth !== 'ALL' && rec.month !== activeMonth) return false;
      if (jenisFilter !== 'ALL' && rec.jenis !== jenisFilter) return false;
      if (posisiFilter !== 'ALL' && rec.jabatan !== posisiFilter) return false;

      const violSet = monthViolationLookup.get(rec.month);
      const isViolationPerson = Boolean(
        violSet?.has(rec.nama.trim().toLowerCase()) ||
          violSet?.has(rec.perner.trim().toLowerCase()) ||
          violSet?.has(rec.denganNama.trim().toLowerCase())
      );

      if (ruleFilter === 'violation' && !isViolationPerson) return false;
      if (ruleFilter === 'compliant' && isViolationPerson) return false;

      if (!q) return true;
      return (
        rec.nama.toLowerCase().includes(q) ||
        rec.perner.toLowerCase().includes(q) ||
        rec.denganNama.toLowerCase().includes(q) ||
        rec.alasan.toLowerCase().includes(q) ||
        rec.kodeShift.toLowerCase().includes(q) ||
        rec.jabatan.toLowerCase().includes(q)
      );
    });
  }, [
    dataset,
    activeMonth,
    jenisFilter,
    posisiFilter,
    ruleFilter,
    search,
    monthViolationLookup,
  ]);

  const kpiStats = useMemo(() => {
    const totalPersonnel = resumeTableRows.length;
    const violationCount = resumeTableRows.filter(
      (r) => r.hasMonthlyViolation
    ).length;
    const tudinMengajukan = resumeTableRows.reduce(
      (s, r) => s + r.counts.tudinMengajukan,
      0
    );
    const tudinDiajukan = resumeTableRows.reduce(
      (s, r) => s + r.counts.tudinDiajukan,
      0
    );
    const tusiftMengajukan = resumeTableRows.reduce(
      (s, r) => s + r.counts.tusiftMengajukan,
      0
    );
    const tusiftDiajukan = resumeTableRows.reduce(
      (s, r) => s + r.counts.tusiftDiajukan,
      0
    );
    const totalTudin = tudinMengajukan + tudinDiajukan;
    const totalTusift = tusiftMengajukan + tusiftDiajukan;
    const totalAll = totalTudin + totalTusift;

    const categoryViolations: Record<TudinTusifCategoryKey, number> = {
      tudinMengajukan: 0,
      tudinDiajukan: 0,
      tusiftMengajukan: 0,
      tusiftDiajukan: 0,
    };
    for (const r of resumeTableRows) {
      for (const k of CATEGORY_KEYS) {
        if (r.monthlyCategoryPeaks[k] > MAX_TUDIN_TUSIF_PER_CATEGORY) {
          categoryViolations[k]++;
        }
      }
    }

    return {
      totalPersonnel,
      violationCount,
      tudinMengajukan,
      tudinDiajukan,
      tusiftMengajukan,
      tusiftDiajukan,
      totalTudin,
      totalTusift,
      totalAll,
      categoryViolations,
    };
  }, [resumeTableRows]);

  const selectedPersonSummary = useMemo(() => {
    if (!dataset || !selectedPersonKey) return null;
    return (
      dataset.personSummaries.find((p) => p.personKey === selectedPersonKey) ??
      null
    );
  }, [dataset, selectedPersonKey]);

  const selectedPersonDetails = useMemo(() => {
    if (!dataset || !selectedPersonSummary) return [];
    const targetName = selectedPersonSummary.nama.trim().toLowerCase();
    const targetPerner = selectedPersonSummary.perner.trim().toLowerCase();
    return dataset.detailRecords.filter((rec) => {
      if (activeMonth !== 'ALL' && rec.month !== activeMonth) return false;
      const matchRequester =
        rec.nama.trim().toLowerCase() === targetName ||
        (targetPerner !== '—' &&
          rec.perner.trim().toLowerCase() === targetPerner);
      const matchPartner = rec.denganNama.trim().toLowerCase() === targetName;
      return matchRequester || matchPartner;
    });
  }, [dataset, selectedPersonSummary, activeMonth]);

  const maxMonthlyVolume = useMemo(() => {
    if (!dataset) return 1;
    return Math.max(
      1,
      ...dataset.monthlySummaries.map(
        (m) =>
          m.tudinMengajukanTotal +
          m.tudinDiajukanTotal +
          m.tusiftMengajukanTotal +
          m.tusiftDiajukanTotal
      )
    );
  }, [dataset]);

  const handleExportCsv = () => {
    if (!dataset) return;
    onRequireOwner(
      'Export CSV Rekap Tudin & Tusift hanya dapat dilakukan oleh pemilik / admin dashboard.',
      () => {
        const escapeCell = (val: string) =>
          val.includes(',') || val.includes('"') || val.includes('\n')
            ? `"${val.replace(/"/g, '""')}"`
            : val;

        if (viewTab === 'resume') {
          const headers = [
            'PERIODE',
            'NO',
            'NAMA',
            'TL',
            'PERNER',
            'POSISI',
            'TUDIN_MENGAJUKAN',
            'TUDIN_DIAJUKAN',
            'TUSIFT_MENGAJUKAN',
            'TUSIFT_DIAJUKAN',
            'TOTAL_TUDIN',
            'TOTAL_TUSIFT',
            'TOTAL_SEMUA',
            'STATUS_BATAS_2X',
            'KATEGORI_MELEBIHI_2X',
          ];
          const rows = resumeTableRows.map((r) => [
            activeMonth === 'ALL' ? 'JAN-NOV 2026' : activeMonth,
            String(r.no),
            r.nama,
            r.tl,
            r.perner,
            r.posisi,
            String(r.counts.tudinMengajukan),
            String(r.counts.tudinDiajukan),
            String(r.counts.tusiftMengajukan),
            String(r.counts.tusiftDiajukan),
            String(r.counts.totalTudin),
            String(r.counts.totalTusift),
            String(r.counts.totalAll),
            r.hasMonthlyViolation ? 'MELEBIHI BATAS (>2x)' : 'SESUAI BATAS (<=2x)',
            r.violationMonthsLabel || '—',
          ]);
          const csv = [
            headers.map(escapeCell).join(','),
            ...rows.map((rw) => rw.map(escapeCell).join(',')),
          ].join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `rekap-tudin-tusift-resume-${activeMonth.toLowerCase()}.csv`;
          link.click();
          URL.revokeObjectURL(url);
        } else {
          const headers = [
            'BULAN',
            'TIMESTAMP',
            'NAMA',
            'PERNER',
            'JABATAN',
            'JENIS',
            'TUDIN_TUSIFT_DENGAN',
            'TANGGAL_ASAL',
            'KE_TANGGAL',
            'KODE_SHIFT',
            'ALASAN',
          ];
          const rows = filteredDetailRecords.map((r) => [
            r.month,
            r.timestamp,
            r.nama,
            r.perner,
            r.jabatan,
            r.jenis,
            r.denganNama,
            r.tanggalAsal,
            r.keTanggal,
            r.kodeShift,
            r.alasan,
          ]);
          const csv = [
            headers.map(escapeCell).join(','),
            ...rows.map((rw) => rw.map(escapeCell).join(',')),
          ].join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `detail-rekap-tudin-tusift-${activeMonth.toLowerCase()}.csv`;
          link.click();
          URL.revokeObjectURL(url);
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-xs font-semibold text-indigo-700">
            {contextEyebrow}
          </p>
          <div>
            <EditableText
              as="h2"
              value={texts.tudinSectionTitle}
              onChange={(v) => onUpdateText('tudinSectionTitle', v)}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900"
              ariaLabel="Edit judul Rekap Tudin Tushift"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.tudinSectionSubtitle}
              onChange={(v) => onUpdateText('tudinSectionSubtitle', v)}
              isEditing={isEditMode}
              className="text-xs text-slate-500"
              ariaLabel="Edit deskripsi Rekap Tudin Tushift"
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] font-mono tabular-nums text-slate-500">
            {dataset && (
              <span>
                {dataset.availableMonths.length} bulan (Jan–Nov 2026) ·{' '}
                {dataset.totals.totalPersonnel} personel ·{' '}
                {dataset.totals.totalDetailSubmissions} entri pengajuan
                {lastSyncedAt ? ` · Sync ${lastSyncedAt}` : ''}
              </span>
            )}
            <span className="text-slate-400 select-none truncate max-w-xs">
              Sumber: {maskSpreadsheetUrl(TUDIN_TUSIF_FOLDER_URL)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          {!backLabel.includes(texts.moduleTitles.attendance) && (
            <button
              type="button"
              onClick={onOpenAttendance}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <span>04. {texts.moduleTitles.attendance}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              onRequestOpenSheetUrl(
                activeMonthSummary ? activeMonthSummary.fileUrl : TUDIN_TUSIF_FOLDER_URL
              )
            }
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-indigo-700 hover:bg-slate-50 whitespace-nowrap"
          >
            {!isOwnerVerified && (
              <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
            )}
            <span>
              {activeMonthSummary
                ? `Buka File ${activeMonthSummary.label}`
                : 'Buka Folder Drive'}
            </span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0f295c] text-white text-xs font-medium hover:bg-[#173a7d] disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{loading ? 'Memuat...' : 'Muat Ulang'}</span>
          </button>
        </div>
      </section>

      {error && !dataset && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-5 text-xs text-red-800 space-y-2"
        >
          <p className="font-semibold">
            Gagal memuat folder Rekap Tudin &amp; Tusift dari Google Drive
          </p>
          <p>{error}</p>
        </div>
      )}

      {loading && !dataset && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500 space-y-2">
          <p className="font-medium text-slate-700">
            Menarik 11 file bulanan Rekap Tudin &amp; Tusift (Januari – November 2026)...
          </p>
          <p>
            Membaca sheet &ldquo;Resume&rdquo; dan sheet &ldquo;Rekap Tudin &amp; Tusift&rdquo; di setiap bulan.
          </p>
        </div>
      )}

      {dataset && (
        <>
          {/* Max 2x Policy Banner */}
          <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-900">
                    Notifikasi Batas Maksimal {MAX_TUDIN_TUSIF_PER_CATEGORY}x per Kategori di Setiap Bulan
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Masing-masing kategori dihitung terpisah setiap bulan — aman hingga{' '}
                    <span className="font-semibold text-slate-800">2x/bulan</span>, dan diberi penanda merah jika{' '}
                    <span className="font-semibold text-rose-700">&gt; 2x dalam satu bulan</span>.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setRuleFilter((prev) =>
                      prev === 'violation' ? 'ALL' : 'violation'
                    )
                  }
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                    ruleFilter === 'violation'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {ruleFilter === 'violation'
                      ? 'Tampilkan Semua'
                      : `Filter Pelanggar >2x (${
                          activeMonth === 'ALL'
                            ? dataset.totals.uniqueViolationPersonnel
                            : activeMonthSummary?.violationPersonnelCount ?? 0
                        } org)`}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
              {CATEGORY_KEYS.map((catKey) => {
                const violCount = kpiStats.categoryViolations[catKey];
                return (
                  <div
                    key={catKey}
                    className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                      violCount > 0
                        ? 'bg-rose-50/70 border-rose-200'
                        : 'bg-slate-50/70 border-slate-200/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">
                        {TUDIN_TUSIF_CATEGORY_LABELS[catKey]}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Maks {MAX_TUDIN_TUSIF_PER_CATEGORY}x / bulan
                      </p>
                    </div>
                    <span
                      className={`font-mono tabular-nums text-[11px] font-bold px-2 py-0.5 rounded shrink-0 ${
                        violCount > 0
                          ? 'bg-rose-600 text-white'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {violCount > 0 ? `${violCount} >2x` : 'Aman'}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Month Filter Bar + Sheet Tab Switcher */}
          <div className="flex flex-col gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-2 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectMonth('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeMonth === 'ALL'
                    ? 'bg-[#0f295c] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Semua Bulan (Jan–Nov)
              </button>
              {dataset.monthlySummaries.map((m) => {
                const isSelected = activeMonth === m.month;
                const hasViol = m.violationPersonnelCount > 0;
                return (
                  <button
                    key={m.month}
                    type="button"
                    onClick={() =>
                      onSelectMonth(isSelected ? 'ALL' : m.month)
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#0f295c] text-white font-semibold'
                        : hasViol
                          ? 'bg-rose-50/70 text-rose-900 border border-rose-200/80 hover:bg-rose-100/70'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span>{getShortMonth(m.month)}</span>
                    {hasViol && (
                      <span
                        className={`font-mono tabular-nums text-[10px] font-bold px-1.5 py-0.2 rounded ${
                          isSelected
                            ? 'bg-rose-500 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                        title={`${m.violationPersonnelCount} personel melebihi batas 2x pada ${m.label}`}
                      >
                        {m.violationPersonnelCount} org (&gt;2x)
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 self-start">
                <button
                  type="button"
                  onClick={() => setViewTab('resume')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    viewTab === 'resume'
                      ? 'bg-[#0f295c] text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  Sheet &ldquo;Resume&rdquo; ({resumeTableRows.length} Personel)
                </button>
                <button
                  type="button"
                  onClick={() => setViewTab('detail')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    viewTab === 'detail'
                      ? 'bg-[#0f295c] text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  Sheet &ldquo;Rekap Tudin &amp; Tusift&rdquo; ({filteredDetailRecords.length} Baris)
                </button>
              </div>

              <p className="text-xs text-slate-500 font-mono tabular-nums">
                Periode aktif:{' '}
                <strong className="text-slate-800">
                  {activeMonth === 'ALL'
                    ? 'Januari – November 2026'
                    : activeMonthSummary?.label ?? activeMonth}
                </strong>
              </p>
            </div>
          </div>

          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Total Pengajuan &amp; Terterima</span>
                <Users className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {kpiStats.totalAll}
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                {kpiStats.totalPersonnel} personel terdata
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Rekap Tudin (Tukar Dinas)</span>
                <CalendarRange className="h-4 w-4 text-blue-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {kpiStats.totalTudin}x
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                Mengajukan: {kpiStats.tudinMengajukan} · Diajukan: {kpiStats.tudinDiajukan}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Rekap Tusift (Tukar Shift)</span>
                <ArrowLeftRight className="h-4 w-4 text-teal-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {kpiStats.totalTusift}x
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                Mengajukan: {kpiStats.tusiftMengajukan} · Diajukan: {kpiStats.tusiftDiajukan}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setRuleFilter((prev) =>
                  prev === 'violation' ? 'ALL' : 'violation'
                )
              }
              className={`text-left rounded-xl p-4 border transition-colors ${
                ruleFilter === 'violation' || kpiStats.violationCount > 0
                  ? 'bg-rose-50/75 border-rose-300 hover:bg-rose-100/70'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-rose-800 font-medium">
                <span>Melebihi Batas (&gt; 2x)</span>
                <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-rose-900">
                {kpiStats.violationCount} org
              </p>
              <p className="mt-1 text-xs text-rose-700 font-mono tabular-nums">
                {activeMonth === 'ALL'
                  ? `Total ${dataset.totals.totalViolationCases} kasus bulanan (Jan–Nov)`
                  : 'Klik untuk filter personel > 2x'}
              </p>
            </button>
          </div>

          {/* Monthly Trend Chart (Jan-Nov) */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Tren Bulanan Tudin &amp; Tusift (Januari – November 2026)
                </h3>
                <p className="text-xs text-slate-500">
                  Klik baris bulan untuk memfilter data Resume dan Detail Rekap bulan tersebut.
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" />
                  Tudin
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-teal-600" />
                  Tusift
                </span>
                <span className="inline-flex items-center gap-1.5 text-rose-700 font-semibold">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  Ada &gt; 2x
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
              {dataset.monthlySummaries.map((m) => {
                const tudinTotal =
                  m.tudinMengajukanTotal + m.tudinDiajukanTotal;
                const tusiftTotal =
                  m.tusiftMengajukanTotal + m.tusiftDiajukanTotal;
                const combined = tudinTotal + tusiftTotal;
                const tudinPct = Math.round((tudinTotal / maxMonthlyVolume) * 100);
                const tusiftPct = Math.round(
                  (tusiftTotal / maxMonthlyVolume) * 100
                );
                const isSelected = activeMonth === m.month;

                return (
                  <button
                    key={m.month}
                    type="button"
                    onClick={() =>
                      onSelectMonth(isSelected ? 'ALL' : m.month)
                    }
                    className={`w-full text-left p-2 rounded-lg transition-colors ${
                      isSelected
                        ? 'bg-blue-50 ring-1 ring-blue-300'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between text-xs mb-1 gap-x-2 gap-y-1">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                        <span>{m.label}</span>
                        {m.violationPersonnelCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-100 border border-rose-200 px-1.5 py-0.5 rounded">
                            <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
                            {m.violationPersonnelCount} org (&gt;2x)
                          </span>
                        )}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 text-[11px] sm:text-xs">
                        Tudin {tudinTotal} · Tusift {tusiftTotal} (Form: {m.detailCount})
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden flex">
                      {tudinTotal > 0 && (
                        <div
                          className="h-full bg-blue-600"
                          style={{ width: `${Math.max(3, tudinPct)}%` }}
                        />
                      )}
                      {tusiftTotal > 0 && (
                        <div
                          className="h-full bg-teal-600"
                          style={{ width: `${Math.max(3, tusiftPct)}%` }}
                        />
                      )}
                      {combined === 0 && (
                        <div className="h-full w-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected Person Detail Panel (Jan-Nov Breakdown + Detail Submissions) */}
          {selectedPersonSummary && (
            <section className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-blue-700">
                    Rincian Tudin &amp; Tusift Individual · No. #{selectedPersonSummary.no}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <h3 className="text-lg font-bold text-slate-900">
                      {selectedPersonSummary.nama}
                    </h3>
                    {selectedPersonSummary.hasMonthlyViolation ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-100 border border-rose-300 text-rose-800 text-xs font-semibold">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        Melebihi Batas 2x ({selectedPersonSummary.violationMonths.length} bln)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Sesuai Batas (≤ 2x)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    PERNER: {selectedPersonSummary.perner} · TL:{' '}
                    {selectedPersonSummary.tl} · {selectedPersonSummary.posisi}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPersonKey(null)}
                  aria-label="Tutup rincian personel"
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 self-start"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tutup</span>
                </button>
              </div>

              {/* 11-Month Matrix */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                      <th className="py-2 px-3 whitespace-nowrap">Bulan</th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">
                        Tudin (Mengajukan)
                      </th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">
                        Tudin (Diajukan)
                      </th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">
                        Tusift (Mengajukan)
                      </th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">
                        Tusift (Diajukan)
                      </th>
                      <th className="py-2 px-3 whitespace-nowrap">Status Batas 2x</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {dataset.availableMonths.map((m) => {
                      const c = selectedPersonSummary.monthlyCounts[m];
                      const viol = c?.hasViolation ?? false;
                      return (
                        <tr
                          key={m}
                          className={viol ? 'bg-rose-50/80' : undefined}
                        >
                          <td className="py-2 px-3 font-sans font-semibold text-slate-800">
                            {m}
                          </td>
                          {CATEGORY_KEYS.map((catKey) => {
                            const val = c ? c[catKey] : 0;
                            const over = val > MAX_TUDIN_TUSIF_PER_CATEGORY;
                            return (
                              <td
                                key={catKey}
                                className={`py-2 px-3 text-right ${
                                  over
                                    ? 'bg-rose-100 text-rose-900 font-bold'
                                    : val > 0
                                      ? 'text-slate-800 font-semibold'
                                      : 'text-slate-300'
                                }`}
                              >
                                {val}
                                {over ? ' (>2x)' : ''}
                              </td>
                            );
                          })}
                          <td className="py-2 px-3 font-sans">
                            {viol ? (
                              <span className="inline-flex items-center gap-1 text-rose-800 font-semibold">
                                <AlertTriangle className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                                Melebihi ({formatExceededCategories(c.exceededCategories)})
                              </span>
                            ) : (
                              <span className="text-slate-500">Aman (≤ 2x)</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Matched Form Submissions from Rekap Tudin & Tusift */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-slate-800">
                  Riwayat Pengajuan di Sheet &ldquo;Rekap Tudin &amp; Tusift&rdquo; ({selectedPersonDetails.length} entri)
                </h4>
                {selectedPersonDetails.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Tidak ada catatan pengajuan pada periode yang dipilih.
                  </p>
                ) : (
                  <div className="overflow-x-auto max-h-60">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50 border-y border-slate-200 text-slate-600 sticky top-0">
                        <tr>
                          <th className="py-1.5 px-2.5 whitespace-nowrap">Bulan</th>
                          <th className="py-1.5 px-2.5 whitespace-nowrap">Jenis</th>
                          <th className="py-1.5 px-2.5 whitespace-nowrap">Pemohon</th>
                          <th className="py-1.5 px-2.5 whitespace-nowrap">Dengan</th>
                          <th className="py-1.5 px-2.5 whitespace-nowrap">Tanggal</th>
                          <th className="py-1.5 px-2.5 whitespace-nowrap">Shift</th>
                          <th className="py-1.5 px-2.5 whitespace-nowrap">Alasan</th>
                          <th className="py-1.5 px-2.5 text-right whitespace-nowrap">Evidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedPersonDetails.map((d) => (
                          <tr key={d.id} className="hover:bg-slate-50">
                            <td className="py-1.5 px-2.5 font-medium text-slate-700 whitespace-nowrap">
                              {getShortMonth(d.month)}
                            </td>
                            <td className="py-1.5 px-2.5 font-semibold whitespace-nowrap">
                              <span
                                className={
                                  d.jenis === 'TUDIN'
                                    ? 'text-blue-700'
                                    : 'text-teal-700'
                                }
                              >
                                {d.jenis}
                              </span>
                            </td>
                            <td className="py-1.5 px-2.5 text-slate-900 font-medium whitespace-nowrap">
                              {d.nama}
                            </td>
                            <td className="py-1.5 px-2.5 text-slate-700 whitespace-nowrap">
                              {d.denganNama}
                            </td>
                            <td className="py-1.5 px-2.5 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              {d.tanggalAsal}
                              {d.keTanggal && d.keTanggal !== d.tanggalAsal
                                ? ` → ${d.keTanggal}`
                                : ''}
                            </td>
                            <td className="py-1.5 px-2.5 font-mono text-slate-700 whitespace-nowrap">
                              {d.kodeShift}
                            </td>
                            <td className="py-1.5 px-2.5 text-slate-600 max-w-xs truncate">
                              {d.alasan}
                            </td>
                            <td className="py-1.5 px-2.5 text-right whitespace-nowrap">
                              {d.evidenceUrl ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onRequestOpenSheetUrl(d.evidenceUrl)
                                  }
                                  className="inline-flex items-center gap-1 text-blue-700 hover:underline font-medium"
                                >
                                  {!isOwnerVerified && (
                                    <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                                  )}
                                  <span>Lihat</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </button>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Main Data Table Section */}
          {viewTab === 'resume' ? (
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Sheet &ldquo;Resume&rdquo; Tudin &amp; Tusift{' '}
                    {activeMonth === 'ALL'
                      ? '(Kumulatif Jan – Nov 2026)'
                      : `(${activeMonthSummary?.label ?? activeMonth} 2026)`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                    Menampilkan {resumeTableRows.length} personel · Klik baris nama untuk lihat riwayat bulanan &amp; form detail.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search
                      className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari nama, PERNER, TL..."
                      aria-label="Cari personel di Resume Tudin Tusift"
                      className="h-8 pl-8 pr-3 text-xs border border-slate-200 rounded-md bg-slate-50 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                    />
                  </div>

                  <select
                    value={tlFilter}
                    onChange={(e) => setTlFilter(e.target.value)}
                    aria-label="Filter Team Leader"
                    className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                  >
                    <option value="ALL">Semua TL</option>
                    {dataset.tlOptions.map((tl) => (
                      <option key={tl} value={tl}>
                        {tl}
                      </option>
                    ))}
                  </select>

                  <select
                    value={posisiFilter}
                    onChange={(e) => setPosisiFilter(e.target.value)}
                    aria-label="Filter Posisi"
                    className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                  >
                    <option value="ALL">Semua Posisi</option>
                    {dataset.posisiOptions.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>

                  <select
                    value={ruleFilter}
                    onChange={(e) =>
                      setRuleFilter(e.target.value as RuleFilter)
                    }
                    aria-label="Filter aturan maksimal 2x"
                    className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="violation">Melebihi Batas (&gt; 2x)</option>
                    <option value="compliant">Sesuai Batas (≤ 2x)</option>
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as ResumeSortKey)}
                    aria-label="Urutkan tabel Tudin Tusift"
                    className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                  >
                    <option value="violation-first">
                      Urut: Melebihi 2x Dulu
                    </option>
                    <option value="no">No. Sheet</option>
                    <option value="total-desc">Total Terbanyak</option>
                    <option value="tudin-desc">Tudin Terbanyak</option>
                    <option value="tusift-desc">Tusift Terbanyak</option>
                    <option value="name">Nama A–Z</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {!isOwnerVerified && (
                      <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    )}
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto max-h-[560px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                    <tr className="text-[11px] font-semibold text-slate-600">
                      <th className="py-2.5 px-3 whitespace-nowrap">No</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Nama</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">PERNER</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">TL</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Posisi</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">
                        Tudin (Mengajukan)
                      </th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">
                        Tudin (Diajukan)
                      </th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">
                        Tusift (Mengajukan)
                      </th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">
                        Tusift (Diajukan)
                      </th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">
                        Total
                      </th>
                      <th className="py-2.5 px-3 whitespace-nowrap">
                        Status Batas Maks 2x
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {resumeTableRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={11}
                          className="py-10 text-center text-slate-500"
                        >
                          Tidak ada data personel yang cocok dengan filter saat ini.
                        </td>
                      </tr>
                    ) : (
                      resumeTableRows.map((row) => {
                        const isSelected = selectedPersonKey === row.personKey;
                        const isViol = row.hasMonthlyViolation;

                        return (
                          <tr
                            key={`${row.personKey}-${row.no}`}
                            onClick={() =>
                              setSelectedPersonKey((prev) =>
                                prev === row.personKey ? null : row.personKey
                              )
                            }
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-blue-50/90'
                                : isViol
                                  ? 'bg-rose-50/75 hover:bg-rose-100/70'
                                  : 'hover:bg-slate-50/80'
                            }`}
                          >
                            <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">
                              {row.no}
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {isViol && (
                                  <AlertTriangle
                                    className="h-3.5 w-3.5 text-rose-600 shrink-0"
                                    aria-label="Melebihi batas maksimal 2x"
                                  />
                                )}
                                <span
                                  className={`font-semibold ${
                                    isViol ? 'text-rose-950' : 'text-slate-900'
                                  }`}
                                >
                                  {row.nama}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              {row.perner}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                              {row.tl}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                              {row.posisi}
                            </td>

                            {CATEGORY_KEYS.map((catKey) => {
                              const val = row.counts[catKey];
                              const peakVal = row.monthlyCategoryPeaks[catKey];
                              const isCellOver =
                                activeMonth !== 'ALL'
                                  ? val > MAX_TUDIN_TUSIF_PER_CATEGORY
                                  : row.exceededCategoriesAcrossPeriod.includes(
                                      catKey
                                    );
                              return (
                                <td
                                  key={catKey}
                                  className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap"
                                >
                                  {isCellOver ? (
                                    <span className="inline-flex items-center justify-end gap-1 px-2 py-0.5 rounded bg-rose-600 text-white font-bold">
                                      <span>
                                        {activeMonth !== 'ALL'
                                          ? `${val}x`
                                          : `${val}`}
                                      </span>
                                      <span className="text-[10px] opacity-95">
                                        {activeMonth !== 'ALL'
                                          ? '(>2x)'
                                          : `(bln: ${peakVal}x)`}
                                      </span>
                                    </span>
                                  ) : (
                                    <span
                                      className={
                                        val > 0
                                          ? 'text-slate-900 font-semibold'
                                          : 'text-slate-300'
                                      }
                                    >
                                      {val > 0 ? val : '0'}
                                    </span>
                                  )}
                                </td>
                              );
                            })}

                            <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                              {row.counts.totalAll}
                            </td>

                            <td className="py-2.5 px-3 whitespace-nowrap">
                              {isViol ? (
                                <span className="inline-flex items-center gap-1.5 text-rose-800 font-semibold">
                                  <AlertTriangle
                                    className="h-3.5 w-3.5 text-rose-600 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    Melebihi (&gt;2x): {row.violationMonthsLabel}
                                  </span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                  <CheckCircle2
                                    className="h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>Aman (≤ 2x)</span>
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Sheet &ldquo;Rekap Tudin &amp; Tusift&rdquo;{' '}
                    {activeMonth === 'ALL'
                      ? '(Semua Bulan Jan – Nov 2026)'
                      : `(${activeMonthSummary?.label ?? activeMonth} 2026)`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                    Menampilkan {filteredDetailRecords.length} pengajuan · Personel dengan kategori &gt;2x pada bulan tersebut tetap ditandai otomatis.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search
                      className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari nama, partner, alasan..."
                      aria-label="Cari di sheet Rekap Tudin dan Tusift"
                      className="h-8 pl-8 pr-3 text-xs border border-slate-200 rounded-md bg-slate-50 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                    />
                  </div>

                  <select
                    value={jenisFilter}
                    onChange={(e) =>
                      setJenisFilter(e.target.value as DetailJenisFilter)
                    }
                    aria-label="Filter jenis Tudin atau Tusift"
                    className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                  >
                    <option value="ALL">Semua Jenis</option>
                    <option value="TUDIN">TUDIN</option>
                    <option value="TUSIFT">TUSIFT</option>
                  </select>

                  <select
                    value={posisiFilter}
                    onChange={(e) => setPosisiFilter(e.target.value)}
                    aria-label="Filter jabatan pengajuan"
                    className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                  >
                    <option value="ALL">Semua Jabatan</option>
                    {dataset.posisiOptions.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>

                  <select
                    value={ruleFilter}
                    onChange={(e) =>
                      setRuleFilter(e.target.value as RuleFilter)
                    }
                    aria-label="Filter status batas 2x pada detail"
                    className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="violation">Melibatkan Personel &gt; 2x</option>
                    <option value="compliant">Sesuai Batas (≤ 2x)</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {!isOwnerVerified && (
                      <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    )}
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto max-h-[560px]">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                    <tr className="text-[11px] font-semibold text-slate-600">
                      <th className="py-2.5 px-3 whitespace-nowrap">Bulan</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Pemohon</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">PERNER</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Jabatan</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Jenis</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Tukar Dengan</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Tanggal</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Shift</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Alasan</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Batas</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Evidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredDetailRecords.length === 0 ? (
                      <tr>
                        <td
                          colSpan={11}
                          className="py-10 text-center text-slate-500"
                        >
                          Tidak ada catatan pengajuan yang sesuai filter.
                        </td>
                      </tr>
                    ) : (
                      filteredDetailRecords.map((rec) => {
                        const violSet = monthViolationLookup.get(rec.month);
                        const requesterOver = Boolean(
                          violSet?.has(rec.nama.trim().toLowerCase()) ||
                            violSet?.has(rec.perner.trim().toLowerCase())
                        );
                        const partnerOver = Boolean(
                          violSet?.has(rec.denganNama.trim().toLowerCase())
                        );
                        const rowHasViol = requesterOver || partnerOver;

                        return (
                          <tr
                            key={rec.id}
                            className={
                              rowHasViol
                                ? 'bg-rose-50/65 hover:bg-rose-100/60'
                                : 'hover:bg-slate-50/80'
                            }
                          >
                            <td className="py-2.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                              {getShortMonth(rec.month)}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                              {rec.nama}
                            </td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              {rec.perner}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                              {rec.jabatan}
                            </td>
                            <td className="py-2.5 px-3 font-semibold whitespace-nowrap">
                              <span
                                className={
                                  rec.jenis === 'TUDIN'
                                    ? 'text-blue-700'
                                    : 'text-teal-700'
                                }
                              >
                                {rec.jenis}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-800 font-medium whitespace-nowrap">
                              {rec.denganNama}
                            </td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              {rec.tanggalAsal}
                              {rec.keTanggal &&
                              rec.keTanggal !== rec.tanggalAsal
                                ? ` → ${rec.keTanggal}`
                                : ''}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                              {rec.kodeShift}
                            </td>
                            <td
                              className="py-2.5 px-3 text-slate-600 max-w-[220px] truncate"
                              title={rec.alasan}
                            >
                              {rec.alasan}
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              {rowHasViol ? (
                                <span className="inline-flex items-center gap-1 text-rose-800 font-semibold">
                                  <AlertTriangle
                                    className="h-3.5 w-3.5 text-rose-600"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {requesterOver && partnerOver
                                      ? 'Pemohon & Partner >2x'
                                      : requesterOver
                                        ? 'Pemohon >2x'
                                        : 'Partner >2x'}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-slate-400">Aman</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {rec.evidenceUrl ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onRequestOpenSheetUrl(rec.evidenceUrl)
                                  }
                                  className="inline-flex items-center gap-1 text-blue-700 hover:underline font-medium"
                                >
                                  {!isOwnerVerified && (
                                    <Lock
                                      className="h-3 w-3 text-slate-400"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <FileSpreadsheet
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Drive</span>
                                </button>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
