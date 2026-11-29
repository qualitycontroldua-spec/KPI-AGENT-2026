import { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CalendarDays,
  ArrowLeft,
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
  REKAP_ABSEN_FOLDER_URL,
  RekapAbsenDataset,
  RekapAbsenPersonMonth,
  classifyRealShiftCode,
} from '../services/rekapAbsenParser';
import { MONTHS_ORDER } from '../types/kpi';
import { getShortMonth } from '../utils/kpiParser';
import { maskSpreadsheetUrl } from '../utils/urlMasking';
import { EditableText } from './EditableText';

interface RekapAbsenDashboardViewProps {
  dataset: RekapAbsenDataset | null;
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

type AbsenViewTab = 'rekap' | 'real' | 'tidak-hadir';
type RekapSortKey =
  | 'absen-desc'
  | 'rate-asc'
  | 'rate-desc'
  | 'hk-desc'
  | 'shift-desc'
  | 'name';
type RealRowFilter = 'ALL' | 'has-absence' | 'AGENT' | 'NON AGENT';

function getShiftCellClasses(code: string): string {
  const c = code.trim().toUpperCase();
  if (!c) return 'bg-slate-50/80 dark:bg-slate-800/40 text-slate-300 dark:text-slate-600';
  if (c === '-') return 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400';
  if (c === 'CT') return 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 font-semibold';
  if (c === 'CTF') return 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 font-semibold';
  if (c === 'CDK') return 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-200 font-semibold';
  if (c === 'OP') return 'bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200 font-semibold';
  if (c === 'CIK') return 'bg-teal-100 dark:bg-teal-500/20 text-teal-800 dark:text-teal-200 font-semibold';
  if (c === 'CM') return 'bg-pink-100 dark:bg-pink-500/20 text-pink-800 dark:text-pink-200 font-semibold';
  if (c === 'TR' || c === 'S')
    return 'bg-violet-100 dark:bg-violet-500/20 text-violet-800 dark:text-violet-200 font-semibold';
  return 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-medium';
}

export function RekapAbsenDashboardView({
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
}: RekapAbsenDashboardViewProps) {
  const [viewTab, setViewTab] = useState<AbsenViewTab>('rekap');
  const [search, setSearch] = useState('');
  const [tlFilter, setTlFilter] = useState<string>('ALL');
  const [posisiFilter, setPosisiFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<RekapSortKey>('absen-desc');
  const [realRowFilter, setRealRowFilter] = useState<RealRowFilter>('ALL');
  const [tidakHadirTypeFilter, setTidakHadirTypeFilter] =
    useState<string>('ALL');
  const [selectedPersonKey, setSelectedPersonKey] = useState<string | null>(
    null
  );
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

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

  // REAL matrix requires a concrete single month (default to latest available month when activeMonth === 'ALL')
  const realDisplayMonth = useMemo(() => {
    if (!dataset || dataset.availableMonths.length === 0) return 'NOVEMBER';
    if (activeMonth !== 'ALL') return activeMonth;
    return dataset.availableMonths[dataset.availableMonths.length - 1];
  }, [dataset, activeMonth]);

  const activeSummaryMetrics = useMemo(() => {
    if (!dataset) return null;
    if (activeMonth !== 'ALL') {
      const m = dataset.monthlySummaries.find((x) => x.month === activeMonth);
      if (m) {
        return {
          label: m.label,
          personnelCount: m.personnelCount,
          hkRoster: m.hkRoster,
          hkRealisasi: m.hkRealisasi,
          attendanceRatePct: m.attendanceRatePct,
          prodRoster: m.prodRoster,
          prodRealisasi: m.prodRealisasi,
          productivityRatePct: m.productivityRatePct,
          libur: m.libur,
          ctf: m.ctf,
          alpha: m.alpha,
          cudak: m.cudak,
          cik: m.cik,
          cuti: m.cuti,
          opname: m.opname,
          cm: m.cm,
          wio: m.wio,
          wfh: m.wfh,
          shiftAllowance: m.shiftAllowance,
          totalKetidakhadiran: m.totalKetidakhadiran,
          tidakHadirLogCount: m.tidakHadirLogCount,
          fileUrl: m.fileUrl,
        };
      }
    }
    return {
      label: 'Januari – November 2026',
      personnelCount: dataset.totals.totalPersonnel,
      hkRoster: dataset.totals.hkRoster,
      hkRealisasi: dataset.totals.hkRealisasi,
      attendanceRatePct: dataset.totals.attendanceRatePct,
      prodRoster: dataset.totals.prodRoster,
      prodRealisasi: dataset.totals.prodRealisasi,
      productivityRatePct: dataset.totals.productivityRatePct,
      libur: dataset.totals.libur,
      ctf: dataset.totals.ctf,
      alpha: dataset.totals.alpha,
      cudak: dataset.totals.cudak,
      cik: dataset.totals.cik,
      cuti: dataset.totals.cuti,
      opname: dataset.totals.opname,
      cm: dataset.totals.cm,
      wio: dataset.totals.wio,
      wfh: dataset.totals.wfh,
      shiftAllowance: dataset.totals.shiftAllowance,
      totalKetidakhadiran: dataset.totals.totalKetidakhadiran,
      tidakHadirLogCount: dataset.totals.tidakHadirLogCount,
      fileUrl: REKAP_ABSEN_FOLDER_URL,
    };
  }, [dataset, activeMonth]);

  const rekapRows = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();

    const baseList: RekapAbsenPersonMonth[] =
      activeMonth !== 'ALL'
        ? dataset.rekapByMonth[activeMonth] ?? []
        : dataset.personSummaries.map((p) => ({
            month: 'ALL',
            personKey: p.personKey,
            tl: p.tl,
            nama: p.nama,
            perner: p.perner,
            posisi: p.posisi,
            hkRoster: p.hkRoster,
            hkRealisasi: p.hkRealisasi,
            prodRoster: p.prodRoster,
            prodRealisasi: p.prodRealisasi,
            libur: p.libur,
            ctf: p.ctf,
            alpha: p.alpha,
            cudak: p.cudak,
            cik: p.cik,
            cuti: p.cuti,
            opname: p.opname,
            cm: p.cm,
            wio: p.wio,
            wfh: p.wfh,
            rotasi: p.rotasi,
            resign: p.resign,
            shiftAllowance: p.shiftAllowance,
            totalKetidakhadiran: p.totalKetidakhadiran,
            attendanceRatePct: p.attendanceRatePct,
          }));

    const filtered = baseList.filter((r) => {
      if (tlFilter !== 'ALL' && r.tl !== tlFilter) return false;
      if (posisiFilter !== 'ALL' && r.posisi !== posisiFilter) return false;
      if (!q) return true;
      return (
        r.nama.toLowerCase().includes(q) ||
        r.perner.toLowerCase().includes(q) ||
        r.tl.toLowerCase().includes(q) ||
        r.posisi.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.nama.localeCompare(b.nama);
      if (sortBy === 'rate-asc') {
        return a.attendanceRatePct - b.attendanceRatePct || a.nama.localeCompare(b.nama);
      }
      if (sortBy === 'rate-desc') {
        return b.attendanceRatePct - a.attendanceRatePct || a.nama.localeCompare(b.nama);
      }
      if (sortBy === 'hk-desc') {
        return b.hkRealisasi - a.hkRealisasi || a.nama.localeCompare(b.nama);
      }
      if (sortBy === 'shift-desc') {
        return b.shiftAllowance - a.shiftAllowance || a.nama.localeCompare(b.nama);
      }
      return (
        b.totalKetidakhadiran - a.totalKetidakhadiran ||
        a.attendanceRatePct - b.attendanceRatePct ||
        a.nama.localeCompare(b.nama)
      );
    });
  }, [dataset, activeMonth, search, tlFilter, posisiFilter, sortBy]);

  const tlStatsForPeriod = useMemo(() => {
    if (!dataset) return [];
    const sourceRows =
      activeMonth !== 'ALL'
        ? dataset.rekapByMonth[activeMonth] ?? []
        : dataset.personSummaries;

    const map = new Map<
      string,
      {
        tl: string;
        count: number;
        hkRoster: number;
        hkRealisasi: number;
        ketidakhadiran: number;
        shiftAllowance: number;
      }
    >();

    for (const r of sourceRows) {
      if (!r.tl || r.tl === '—') continue;
      const prev = map.get(r.tl) ?? {
        tl: r.tl,
        count: 0,
        hkRoster: 0,
        hkRealisasi: 0,
        ketidakhadiran: 0,
        shiftAllowance: 0,
      };
      prev.count++;
      prev.hkRoster += r.hkRoster;
      prev.hkRealisasi += r.hkRealisasi;
      prev.ketidakhadiran += r.totalKetidakhadiran;
      prev.shiftAllowance += r.shiftAllowance;
      map.set(r.tl, prev);
    }

    return Array.from(map.values())
      .map((t) => ({
        ...t,
        ratePct:
          t.hkRoster > 0 ? Math.round((t.hkRealisasi / t.hkRoster) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.ketidakhadiran - a.ketidakhadiran || b.count - a.count);
  }, [dataset, activeMonth]);

  const activeRealMonth = useMemo(() => {
    if (!dataset) return null;
    return dataset.realByMonth[realDisplayMonth] ?? null;
  }, [dataset, realDisplayMonth]);

  const filteredRealRows = useMemo(() => {
    if (!activeRealMonth) return [];
    const q = search.trim().toLowerCase();
    return activeRealMonth.rows.filter((r) => {
      if (realRowFilter === 'AGENT' && r.posisi !== 'AGENT') return false;
      if (realRowFilter === 'NON AGENT' && r.posisi !== 'NON AGENT') return false;
      if (realRowFilter === 'has-absence') {
        const hasAbs = r.dailyCodes.some(
          (c) => classifyRealShiftCode(c) === 'absen'
        );
        if (!hasAbs) return false;
      }
      if (!q) return true;
      return (
        r.nama.toLowerCase().includes(q) ||
        r.perner.toLowerCase().includes(q) ||
        r.posisi.toLowerCase().includes(q)
      );
    });
  }, [activeRealMonth, search, realRowFilter]);

  const filteredTidakHadirRows = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();
    return dataset.tidakHadirRecords.filter((rec) => {
      if (activeMonth !== 'ALL' && rec.month !== activeMonth) return false;
      if (
        tidakHadirTypeFilter !== 'ALL' &&
        rec.tidakHadir !== tidakHadirTypeFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        rec.nama.toLowerCase().includes(q) ||
        rec.perner.toLowerCase().includes(q) ||
        rec.reason.toLowerCase().includes(q) ||
        rec.tidakHadir.toLowerCase().includes(q)
      );
    });
  }, [dataset, activeMonth, tidakHadirTypeFilter, search]);

  const selectedPersonDetail = useMemo(() => {
    if (!dataset || !selectedPersonKey) return null;
    const summary =
      dataset.personSummaries.find((p) => p.personKey === selectedPersonKey) ??
      null;
    if (!summary) return null;
    const realRow =
      activeRealMonth?.rows.find((r) => r.personKey === selectedPersonKey) ??
      null;
    const tidakHadirLogs = dataset.tidakHadirRecords.filter(
      (r) =>
        r.nama.trim().toLowerCase() === summary.nama.trim().toLowerCase() ||
        r.perner === summary.perner
    );
    return { summary, realRow, tidakHadirLogs };
  }, [dataset, selectedPersonKey, activeRealMonth]);

  const handleExportCsv = () => {
    onRequireOwner(
      'Export CSV Rekap Absensi QC2 hanya dapat dilakukan oleh Pemilik Dashboard.',
      () => {
        if (!dataset) return;
        const headers = [
          'Periode',
          'TL',
          'Nama',
          'PERNER',
          'Posisi',
          'HK Roster',
          'HK Realisasi',
          'Kehadiran (%)',
          'Prod Roster',
          'Prod Realisasi',
          'Libur',
          'CTF',
          'Alpha',
          'CUDAK',
          'CIK',
          'Cuti',
          'Opname',
          'CM',
          'WIO',
          'WFH',
          'Shift Allowance',
          'Total Ketidakhadiran',
        ];
        const lines = [
          headers.join(','),
          ...rekapRows.map((r) =>
            [
              activeMonth === 'ALL' ? 'Jan-Nov 2026' : activeMonth,
              r.tl,
              r.nama,
              r.perner,
              r.posisi,
              r.hkRoster,
              r.hkRealisasi,
              r.attendanceRatePct,
              r.prodRoster,
              r.prodRealisasi,
              r.libur,
              r.ctf,
              r.alpha,
              r.cudak,
              r.cik,
              r.cuti,
              r.opname,
              r.cm,
              r.wio,
              r.wfh,
              r.shiftAllowance,
              r.totalKetidakhadiran,
            ]
              .map((v) => `"${String(v).replace(/"/g, '""')}"`)
              .join(',')
          ),
        ];
        const blob = new Blob([lines.join('\n')], {
          type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rekap-absen-qc2-${activeMonth.toLowerCase()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }
    );
  };

  if (loading && !dataset) {
    return (
      <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-10 text-center space-y-3">
        <RefreshCw className="h-6 w-6 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Menarik data Rekap Absen QC2 (Januari – November 2026)...
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Memproses 11 file folder Google Drive (Sheet REKAP, REAL, dan Rekap Tidak Hadir).
        </p>
      </div>
    );
  }

  if (error && !dataset) {
    return (
      <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-rose-200 dark:border-rose-500/40 rounded-xl shadow-2xs p-6 space-y-3">
        <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">
          Gagal memuat data Rekap Absen QC2
        </p>
        <p className="text-xs text-rose-700 dark:text-rose-300">{error}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173a7d] dark:hover:bg-blue-500"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Coba Sinkronisasi Ulang</span>
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
        </div>
      </div>
    );
  }

  const maxMonthlyKetidakhadiran = Math.max(
    1,
    ...(dataset?.monthlySummaries.map((m) => m.totalKetidakhadiran) ?? [1])
  );
  const maxDailyStat = Math.max(
    1,
    ...(activeRealMonth?.dailyStats.map(
      (d) => d.hadirCount + d.liburCount + d.absenCount
    ) ?? [1])
  );

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{contextEyebrow}</span>
              <span aria-hidden="true">·</span>
              <span>11 File Bulanan Drive</span>
              {lastSyncedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Sync {lastSyncedAt}
                  </span>
                </>
              )}
            </div>
            <EditableText
              as="h2"
              value={texts.absenSectionTitle}
              onChange={(v) => onUpdateText('absenSectionTitle', v)}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              ariaLabel="Edit judul Rekap Absen QC2"
            />
            <EditableText
              as="p"
              multiline
              value={texts.absenSectionSubtitle}
              onChange={(v) => onUpdateText('absenSectionSubtitle', v)}
              isEditing={isEditMode}
              className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl"
              ariaLabel="Edit subjudul Rekap Absen QC2"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAttendance}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>04. Attendance</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onRequestOpenSheetUrl(
                  activeSummaryMetrics?.fileUrl ?? REKAP_ABSEN_FOLDER_URL
                )
              }
              title={maskSpreadsheetUrl(
                activeSummaryMetrics?.fileUrl ?? REKAP_ABSEN_FOLDER_URL
              )}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {isOwnerVerified ? (
                <ExternalLink className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              )}
              <span>
                {activeMonth !== 'ALL'
                  ? `Buka File ${getShortMonth(activeMonth)}`
                  : 'Buka Folder Drive'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {!isOwnerVerified && (
                <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              )}
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173a7d] dark:hover:bg-blue-500 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Masked Drive Source Info + Quick Month Switcher */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => onSelectMonth('ALL')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeMonth === 'ALL'
                  ? 'bg-[#0f295c] dark:bg-blue-600 text-white'
                  : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
              }`}
            >
              Semua Bulan (Jan–Nov)
            </button>
            {(dataset?.availableMonths ?? MONTHS_ORDER.slice(0, 11)).map(
              (m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onSelectMonth(m)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeMonth === m
                      ? 'bg-indigo-600 dark:bg-blue-600 text-white'
                      : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                  }`}
                >
                  {getShortMonth(m)}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono select-none">
            <FileSpreadsheet className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
            <span className="truncate max-w-[260px]">
              {maskSpreadsheetUrl(REKAP_ABSEN_FOLDER_URL)}
            </span>
          </div>
        </div>
      </section>

      {/* Top 4 KPI Cards */}
      {activeSummaryMetrics && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Realisasi Kehadiran (HK)</span>
              <CalendarCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {activeSummaryMetrics.attendanceRatePct}%
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              {activeSummaryMetrics.hkRealisasi.toLocaleString('id-ID')} /{' '}
              {activeSummaryMetrics.hkRoster.toLocaleString('id-ID')} hari kerja
            </p>
          </div>

          <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Realisasi Produktivitas</span>
              <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {activeSummaryMetrics.productivityRatePct}%
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              {activeSummaryMetrics.prodRealisasi.toLocaleString('id-ID')} hr · WIO{' '}
              {activeSummaryMetrics.wio.toLocaleString('id-ID')} · Libur{' '}
              {activeSummaryMetrics.libur.toLocaleString('id-ID')}
            </p>
          </div>

          <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Total Ketidakhadiran</span>
              <CalendarDays className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {activeSummaryMetrics.totalKetidakhadiran.toLocaleString('id-ID')} hr
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums leading-snug">
              Cuti {activeSummaryMetrics.cuti} · CTF {activeSummaryMetrics.ctf} · CM{' '}
              {activeSummaryMetrics.cm} · CDK {activeSummaryMetrics.cudak} · OP{' '}
              {activeSummaryMetrics.opname} · CIK {activeSummaryMetrics.cik}
            </p>
          </div>

          <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Shift Allowance &amp; Log Tidak Hadir</span>
              <FileSpreadsheet className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {activeSummaryMetrics.shiftAllowance.toLocaleString('id-ID')}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              {activeSummaryMetrics.tidakHadirLogCount} entri Rekap Tidak Hadir ·{' '}
              {activeSummaryMetrics.personnelCount} personel
            </p>
          </div>
        </section>
      )}

      {/* Main View Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-3">
        <div
          role="tablist"
          aria-label="Pilih tampilan Rekap Absen QC2"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/80 rounded-lg"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'rekap'}
            onClick={() => setViewTab('rekap')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              viewTab === 'rekap'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Ringkasan &amp; Grafik (REKAP)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'real'}
            onClick={() => setViewTab('real')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              viewTab === 'real'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Jadwal Harian 1–Akhir Bulan (REAL)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'tidak-hadir'}
            onClick={() => setViewTab('tidak-hadir')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              viewTab === 'tidak-hadir'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Log Rekap Tidak Hadir ({filteredTidakHadirRows.length})
          </button>
        </div>

        {/* Search & Shared Filter */}
        <div className="relative w-full sm:w-64">
          <Search
            className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, PERNER, TL, alasan..."
            className="w-full h-9 pl-8 pr-3 text-xs bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-600 dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-900"
          />
        </div>
      </div>

      {/* TAB 1: REKAP & CHARTS */}
      {viewTab === 'rekap' && dataset && (
        <div className="space-y-5">
          {/* Dual Visual Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left: 11-Month Attendance & Ketidakhadiran Bar Chart */}
            <section className="lg:col-span-7 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Tren Bulanan Kehadiran &amp; Ketidakhadiran (Jan–Nov)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Klik bulan untuk memfilter data bulanan secara langsung.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600 dark:bg-indigo-500" />
                    Cuti (CT)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
                    CTF (Sakit)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-pink-600 dark:bg-pink-500" />
                    CM
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-rose-600 dark:bg-rose-500" />
                    CDK / OP / CIK
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {dataset.monthlySummaries.map((m, idx) => {
                  const isSelected = activeMonth === m.month;
                  const cutiW = Math.round(
                    (m.cuti / maxMonthlyKetidakhadiran) * 100
                  );
                  const ctfW = Math.round(
                    (m.ctf / maxMonthlyKetidakhadiran) * 100
                  );
                  const cmW = Math.round((m.cm / maxMonthlyKetidakhadiran) * 100);
                  const otherAbs = m.cudak + m.opname + m.cik + m.alpha;
                  const otherW = Math.round(
                    (otherAbs / maxMonthlyKetidakhadiran) * 100
                  );

                  return (
                    <button
                      key={m.month}
                      type="button"
                      onClick={() =>
                        onSelectMonth(isSelected ? 'ALL' : m.month)
                      }
                      onMouseEnter={() => setHoveredMonthIdx(idx)}
                      onMouseLeave={() => setHoveredMonthIdx(null)}
                      className={`w-full text-left rounded-lg p-2 transition-colors ${
                        isSelected
                          ? 'bg-indigo-50/75 dark:bg-indigo-500/15 ring-1 ring-indigo-300 dark:ring-indigo-500/40'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {m.label}
                          <span className="ml-2 font-mono tabular-nums text-[11px] font-normal text-emerald-700 dark:text-emerald-400">
                            HK {m.attendanceRatePct}%
                          </span>
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-300">
                          {m.totalKetidakhadiran} hr absen (CT {m.cuti} · CTF{' '}
                          {m.ctf} · CM {m.cm} · CDK/OP/CIK {otherAbs})
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                        {m.cuti > 0 && (
                          <div
                            className="h-full bg-indigo-600 dark:bg-indigo-500"
                            style={{ width: `${Math.max(2, cutiW)}%` }}
                          />
                        )}
                        {m.ctf > 0 && (
                          <div
                            className="h-full bg-amber-500"
                            style={{ width: `${Math.max(2, ctfW)}%` }}
                          />
                        )}
                        {m.cm > 0 && (
                          <div
                            className="h-full bg-pink-600 dark:bg-pink-500"
                            style={{ width: `${Math.max(2, cmW)}%` }}
                          />
                        )}
                        {otherAbs > 0 && (
                          <div
                            className="h-full bg-rose-600 dark:bg-rose-500"
                            style={{ width: `${Math.max(2, otherW)}%` }}
                          />
                        )}
                      </div>
                      {hoveredMonthIdx === idx && (
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          HK Realisasi {m.hkRealisasi}/{m.hkRoster} · Prod{' '}
                          {m.prodRealisasi}/{m.prodRoster} ({m.productivityRatePct}%)
                          · Shift Allowance {m.shiftAllowance}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Right: Team Leader Breakdown + Category Totals */}
            <section className="lg:col-span-5 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Rekap Kehadiran per Team Leader
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Klik baris TL untuk memfilter tabel personel di bawah.
                  </p>
                </div>

                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {tlStatsForPeriod.map((t) => {
                    const isTlActive = tlFilter === t.tl;
                    return (
                      <button
                        key={t.tl}
                        type="button"
                        onClick={() =>
                          setTlFilter(isTlActive ? 'ALL' : t.tl)
                        }
                        className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                          isTlActive
                            ? 'border-indigo-400 dark:border-indigo-500/60 bg-indigo-50/75 dark:bg-indigo-500/15'
                            : 'border-slate-100 dark:border-slate-700/60 bg-slate-50/60 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            TL {t.tl}{' '}
                            <span className="font-mono tabular-nums font-normal text-slate-500 dark:text-slate-400">
                              ({t.count} org)
                            </span>
                          </span>
                          <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                            {t.ratePct}% HK
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          <span>
                            HK {t.hkRealisasi.toLocaleString('id-ID')}/
                            {t.hkRoster.toLocaleString('id-ID')}
                          </span>
                          <span>
                            Tidak hadir: {t.ketidakhadiran} hr · Shift Allow:{' '}
                            {t.shiftAllowance}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded bg-slate-200/70 dark:bg-slate-700/70 overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 dark:bg-emerald-500 rounded"
                            style={{ width: `${Math.min(100, Math.max(4, t.ratePct))}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeSummaryMetrics && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      Cuti / CM
                    </p>
                    <p className="text-xs font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
                      {activeSummaryMetrics.cuti} / {activeSummaryMetrics.cm} hr
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      CTF / OP
                    </p>
                    <p className="text-xs font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400">
                      {activeSummaryMetrics.ctf} / {activeSummaryMetrics.opname} hr
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      CDK / CIK
                    </p>
                    <p className="text-xs font-bold font-mono tabular-nums text-rose-700 dark:text-rose-400">
                      {activeSummaryMetrics.cudak} / {activeSummaryMetrics.cik} hr
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Personnel Rekap Table */}
          <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Tabel Rekap Absensi Personel ({rekapRows.length} orang)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Klik nama personel untuk melihat rincian per bulan dan jadwal harian REAL.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter Team Leader"
                  value={tlFilter}
                  onChange={(e) => setTlFilter(e.target.value)}
                  className="h-9 px-2.5 text-xs bg-white/85 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-600 dark:focus:border-blue-400"
                >
                  <option value="ALL">Semua TL</option>
                  {dataset.tlOptions.map((tl) => (
                    <option key={tl} value={tl}>
                      TL: {tl}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter Posisi"
                  value={posisiFilter}
                  onChange={(e) => setPosisiFilter(e.target.value)}
                  className="h-9 px-2.5 text-xs bg-white/85 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-600 dark:focus:border-blue-400"
                >
                  <option value="ALL">Semua Posisi</option>
                  {dataset.posisiOptions.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Urutkan tabel"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as RekapSortKey)}
                  className="h-9 px-2.5 text-xs bg-white/85 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-600 dark:focus:border-blue-400"
                >
                  <option value="absen-desc">Ketidakhadiran Terbanyak</option>
                  <option value="rate-asc">Kehadiran % Terendah</option>
                  <option value="rate-desc">Kehadiran % Tertinggi</option>
                  <option value="hk-desc">HK Realisasi Tertinggi</option>
                  <option value="shift-desc">Shift Allowance Tertinggi</option>
                  <option value="name">Nama (A–Z)</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50/90 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="py-2.5 px-3 whitespace-nowrap">TL</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Nama &amp; PERNER</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Posisi</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">HK Ros/Real</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">% Hadir</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Libur</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Cuti</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">CTF</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">CDK</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">OP</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">CIK</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">CM</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Total Absen</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Shift Allow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {rekapRows.map((row) => (
                    <tr
                      key={`${row.personKey}-${row.month}`}
                      onClick={() => setSelectedPersonKey(row.personKey)}
                      className={`cursor-pointer transition-colors ${
                        selectedPersonKey === row.personKey
                          ? 'bg-indigo-50/75 dark:bg-indigo-500/20'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {row.tl}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{row.nama}</p>
                        <p className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                          {row.perner}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {row.posisi}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {row.hkRealisasi}/{row.hkRoster}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                          row.attendanceRatePct < 90
                            ? 'text-rose-700 dark:text-rose-400'
                            : row.attendanceRatePct < 97
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {row.attendanceRatePct}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {row.libur}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
                        {row.cuti || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400">
                        {row.ctf || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-rose-700 dark:text-rose-400">
                        {row.cudak || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-sky-700 dark:text-sky-400">
                        {row.opname || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-teal-700 dark:text-teal-400">
                        {row.cik || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-pink-700 dark:text-pink-400">
                        {row.cm || '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                        {row.totalKetidakhadiran}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {row.shiftAllowance || '—'}
                      </td>
                    </tr>
                  ))}
                  {rekapRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={14}
                        className="py-10 text-center text-xs text-slate-400 dark:text-slate-500"
                      >
                        Tidak ada personel yang sesuai dengan filter pencarian.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: REAL DAILY SCHEDULE MATRIX (1 to End of Month) */}
      {viewTab === 'real' && dataset && activeRealMonth && (
        <div className="space-y-4">
          {/* Month & Filter Bar for REAL */}
          <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Jadwal Kehadiran Harian Sheet REAL — {getShortMonth(realDisplayMonth)} 2026 (Tanggal 1–{activeRealMonth.daysInMonth})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Pilih bulan untuk melihat jadwal shift harian (A–I), libur (-), dan penandaan ketidakhadiran (CT, CTF, CDK, OP, CIK, CM).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Pilih bulan untuk jadwal REAL"
                  value={realDisplayMonth}
                  onChange={(e) => onSelectMonth(e.target.value)}
                  className="h-9 px-2.5 text-xs bg-white/85 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600 dark:focus:border-blue-400"
                >
                  {dataset.availableMonths.map((m) => (
                    <option key={m} value={m}>
                      Bulan: {m}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter baris REAL"
                  value={realRowFilter}
                  onChange={(e) =>
                    setRealRowFilter(e.target.value as RealRowFilter)
                  }
                  className="h-9 px-2.5 text-xs bg-white/85 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-600 dark:focus:border-blue-400"
                >
                  <option value="ALL">Semua Personel ({activeRealMonth.rows.length})</option>
                  <option value="has-absence">Hanya yang Ada Ketidakhadiran</option>
                  <option value="AGENT">Hanya AGENT</option>
                  <option value="NON AGENT">Hanya NON AGENT</option>
                </select>
              </div>
            </div>

            {/* Daily Presence Column Diagram across Day 1..End of Month */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Grafik Kehadiran Harian Tanggal 1–{activeRealMonth.daysInMonth}
                </span>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
                    Hadir Shift (A–I)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-slate-300 dark:bg-slate-600" />
                    Libur (-)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
                    Tidak Hadir (CT/CTF/CDK/OP/CIK/CM)
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto pb-1">
                <div className="min-w-[640px] grid gap-1 items-end h-28 pt-2"
                  style={{
                    gridTemplateColumns: `repeat(${activeRealMonth.dailyStats.length}, minmax(0, 1fr))`,
                  }}
                >
                  {activeRealMonth.dailyStats.map((d) => {
                    const hadirH = Math.round((d.hadirCount / maxDailyStat) * 80);
                    const liburH = Math.round((d.liburCount / maxDailyStat) * 80);
                    const absenH =
                      d.absenCount > 0
                        ? Math.max(4, Math.round((d.absenCount / maxDailyStat) * 80))
                        : 0;
                    return (
                      <div
                        key={d.day}
                        title={`Tgl ${d.day} (${d.dayName}): Hadir ${d.hadirCount}, Libur ${d.liburCount}, Tidak Hadir ${d.absenCount}`}
                        className="flex flex-col items-center justify-end gap-1 h-full"
                      >
                        <div className="w-full max-w-[14px] flex flex-col-reverse rounded-xs overflow-hidden bg-slate-100 dark:bg-slate-800">
                          <div
                            className="w-full bg-emerald-600 dark:bg-emerald-500"
                            style={{ height: `${hadirH}px` }}
                          />
                          <div
                            className="w-full bg-slate-300 dark:bg-slate-600"
                            style={{ height: `${liburH}px` }}
                          />
                          {absenH > 0 && (
                            <div
                              className="w-full bg-rose-500"
                              style={{ height: `${absenH}px` }}
                            />
                          )}
                        </div>
                        <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {d.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Code Legend */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-700 dark:text-slate-200 mr-1">Keterangan Kode:</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-mono">
                A–I = Masuk Shift
              </span>
              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
                - = Libur
              </span>
              <span className="px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 font-mono">
                CT = Cuti
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 font-mono">
                CTF = Sakit (S.Dokter)
              </span>
              <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-200 font-mono">
                CDK = Cuti Mendadak
              </span>
              <span className="px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200 font-mono">
                OP = Opname
              </span>
              <span className="px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-500/20 text-teal-800 dark:text-teal-200 font-mono">
                CIK = Izin Khusus
              </span>
              <span className="px-1.5 py-0.5 rounded bg-pink-100 dark:bg-pink-500/20 text-pink-800 dark:text-pink-200 font-mono">
                CM = Melahirkan
              </span>
            </div>
          </section>

          {/* Daily Calendar Matrix Table */}
          <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto max-h-[560px]">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-20 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="sticky left-0 z-30 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm py-2 px-3 border-r border-slate-200 dark:border-slate-700 min-w-[180px]">
                      Nama &amp; PERNER
                    </th>
                    <th className="py-2 px-2 border-r border-slate-200 dark:border-slate-700 whitespace-nowrap">
                      Posisi
                    </th>
                    {activeRealMonth.dayHeaders.map((h) => (
                      <th
                        key={h.day}
                        className="py-1.5 px-1 text-center border-r border-slate-100 dark:border-slate-800 min-w-[34px] font-mono tabular-nums"
                      >
                        <div className="text-[9px] text-slate-400 dark:text-slate-500 font-normal">
                          {h.dayName}
                        </div>
                        <div className="text-[11px] text-slate-800 dark:text-slate-100">{h.day}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[11px]">
                  {filteredRealRows.map((row) => (
                    <tr
                      key={row.personKey}
                      onClick={() => setSelectedPersonKey(row.personKey)}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <td className="sticky left-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs py-1.5 px-3 border-r border-slate-200 dark:border-slate-700 whitespace-nowrap">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[170px]">
                          {row.nama}
                        </p>
                        <p className="text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                          {row.perner}
                        </p>
                      </td>
                      <td className="py-1.5 px-2 border-r border-slate-200 dark:border-slate-700 text-[10px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {row.posisi}
                      </td>
                      {row.dailyCodes.map((code, idx) => (
                        <td
                          key={idx}
                          className={`py-1.5 px-1 text-center font-mono tabular-nums border-r border-slate-100 dark:border-slate-800/80 ${getShiftCellClasses(
                            code
                          )}`}
                        >
                          {code || '·'}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {filteredRealRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={activeRealMonth.dayHeaders.length + 2}
                        className="py-10 text-center text-xs text-slate-400 dark:text-slate-500"
                      >
                        Tidak ada baris jadwal yang sesuai filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: LOG REKAP TIDAK HADIR */}
      {viewTab === 'tidak-hadir' && dataset && (
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Log Ketidakhadiran — Sheet Rekap Tidak Hadir ({filteredTidakHadirRows.length} entri)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Catatan tanggal, kategori (CTF, CDK, OP), alasan, status verifikasi, dan link bukti unggahan.
              </p>
            </div>
            <select
              aria-label="Filter jenis ketidakhadiran"
              value={tidakHadirTypeFilter}
              onChange={(e) => setTidakHadirTypeFilter(e.target.value)}
              className="h-9 px-2.5 text-xs bg-white/85 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-600 dark:focus:border-blue-400"
            >
              <option value="ALL">Semua Kategori</option>
              {dataset.tidakHadirTypeOptions.map((t) => (
                <option key={t} value={t}>
                  Kategori: {t}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/90 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="py-2.5 px-4 whitespace-nowrap">Bulan &amp; Tgl</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Nama &amp; PERNER</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Kategori</th>
                  <th className="py-2.5 px-4">Alasan</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Kode</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Bukti Upload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {filteredTidakHadirRows.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/75 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {getShortMonth(rec.month)} · Tgl {rec.tgl}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{rec.nama}</p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                        {rec.perner}
                      </p>
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded font-mono text-[11px] ${getShiftCellClasses(
                          rec.tidakHadir
                        )}`}
                      >
                        {rec.tidakHadir}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 max-w-xs">
                      {rec.reason}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-emerald-700 dark:text-emerald-400 font-semibold whitespace-nowrap">
                      {rec.status}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {rec.kode}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      {rec.linkUpload ? (
                        <button
                          type="button"
                          onClick={() => onRequestOpenSheetUrl(rec.linkUpload)}
                          title={maskSpreadsheetUrl(rec.linkUpload)}
                          className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline font-medium"
                        >
                          {isOwnerVerified ? (
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                          )}
                          <span>Lihat Bukti</span>
                        </button>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredTidakHadirRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-xs text-slate-400 dark:text-slate-500"
                    >
                      Tidak ada log ketidakhadiran untuk filter ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Selected Person Monthly & Schedule Drawer */}
      {selectedPersonDetail && (
        <section className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-indigo-200 dark:border-indigo-500/40 rounded-xl shadow-2xs p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400">
                Detail Personel · TL {selectedPersonDetail.summary.tl} ·{' '}
                {selectedPersonDetail.summary.posisi}
              </p>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {selectedPersonDetail.summary.nama}{' '}
                <span className="text-xs font-mono font-normal text-slate-500 dark:text-slate-400">
                  (PERNER: {selectedPersonDetail.summary.perner})
                </span>
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPersonKey(null)}
              aria-label="Tutup detail personel"
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200/80 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-800/60 p-3">
              <p className="text-slate-500 dark:text-slate-400">Total HK (Jan–Nov)</p>
              <p className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {selectedPersonDetail.summary.hkRealisasi}/
                {selectedPersonDetail.summary.hkRoster} (
                {selectedPersonDetail.summary.attendanceRatePct}%)
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/80 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-800/60 p-3">
              <p className="text-slate-500 dark:text-slate-400">Total Ketidakhadiran</p>
              <p className="mt-1 text-base font-bold font-mono tabular-nums text-rose-700 dark:text-rose-400">
                {selectedPersonDetail.summary.totalKetidakhadiran} hari
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/80 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-800/60 p-3">
              <p className="text-slate-500 dark:text-slate-400">Cuti / CTF / CDK / OP</p>
              <p className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {selectedPersonDetail.summary.cuti} /{' '}
                {selectedPersonDetail.summary.ctf} /{' '}
                {selectedPersonDetail.summary.cudak} /{' '}
                {selectedPersonDetail.summary.opname}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/80 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-800/60 p-3">
              <p className="text-slate-500 dark:text-slate-400">Shift Allowance (Jan–Nov)</p>
              <p className="mt-1 text-base font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
                {selectedPersonDetail.summary.shiftAllowance}
              </p>
            </div>
          </div>

          {selectedPersonDetail.realRow && activeRealMonth && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Jadwal Harian {getShortMonth(realDisplayMonth)} (Sheet REAL):
              </p>
              <div className="overflow-x-auto">
                <div className="inline-flex border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                  {activeRealMonth.dayHeaders.map((h, idx) => {
                    const code =
                      selectedPersonDetail.realRow?.dailyCodes[idx] ?? '';
                    return (
                      <div
                        key={h.day}
                        className="w-8 text-center border-r last:border-r-0 border-slate-200 dark:border-slate-700 text-[10px] font-mono tabular-nums"
                      >
                        <div className="bg-slate-50 dark:bg-slate-800 py-0.5 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                          {h.day}
                        </div>
                        <div
                          className={`py-1 ${getShiftCellClasses(code)}`}
                        >
                          {code || '·'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {selectedPersonDetail.tidakHadirLogs.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Riwayat Log Rekap Tidak Hadir ({selectedPersonDetail.tidakHadirLogs.length}):
              </p>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-100 dark:border-slate-700/60 rounded-lg text-xs">
                {selectedPersonDetail.tidakHadirLogs.map((log) => (
                  <div
                    key={log.id}
                    className="px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="font-mono text-slate-600 dark:text-slate-300">
                      {getShortMonth(log.month)} Tgl {log.tgl} ·{' '}
                      <strong className="text-slate-900 dark:text-slate-100">{log.tidakHadir}</strong> — {log.reason}
                    </span>
                    {log.linkUpload && (
                      <button
                        type="button"
                        onClick={() => onRequestOpenSheetUrl(log.linkUpload)}
                        className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
                      >
                        Lihat Bukti →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
