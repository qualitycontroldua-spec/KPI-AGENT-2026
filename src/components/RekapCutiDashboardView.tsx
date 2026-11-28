import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarCheck,
  CalendarClock,
  Download,
  ExternalLink,
  Lock,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import {
  DetailCutiRecord,
  REKAP_CUTI_SHEET_URL,
  RekapCutiDataset,
} from '../services/cutiSheetParser';
import { MONTHS_ORDER } from '../types/kpi';
import { getShortMonth } from '../utils/kpiParser';
import { EditableText } from './EditableText';

interface RekapCutiDashboardViewProps {
  dataset: RekapCutiDataset | null;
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

type CutiViewMode = 'detail' | 'resume';
type CutiSortKey = 'no' | 'sisa-asc' | 'sisa-desc' | 'terpakai-desc' | 'name';
type BalanceFilter = 'ALL' | 'habis' | 'menipis' | 'tersedia';

export function RekapCutiDashboardView({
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
}: RekapCutiDashboardViewProps) {
  const [viewMode, setViewMode] = useState<CutiViewMode>('detail');
  const [jabatanFilter, setJabatanFilter] = useState<string>('ALL');
  const [tlFilter, setTlFilter] = useState<string>('ALL');
  const [balanceFilter, setBalanceFilter] = useState<BalanceFilter>('ALL');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<CutiSortKey>('no');
  const [selectedPersonNo, setSelectedPersonNo] = useState<number | null>(null);

  const isSingleMonth = useMemo(() => {
    return (
      selectedPeriod !== 'ALL' &&
      !['Q1', 'Q2', 'Q3', 'Q4'].includes(selectedPeriod) &&
      (MONTHS_ORDER as readonly string[]).includes(selectedPeriod)
    );
  }, [selectedPeriod]);

  const tlOptions = useMemo(() => {
    if (!dataset) return [];
    return dataset.tlStats
      .map((t) => t.name)
      .filter((n) => n && n !== '—');
  }, [dataset]);

  const jabatanOptions = useMemo(() => {
    if (!dataset) return [];
    return dataset.jabatanStats.map((j) => j.name);
  }, [dataset]);

  const filteredRecords = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();

    const list = dataset.records.filter((rec) => {
      if (jabatanFilter !== 'ALL' && rec.jabatan !== jabatanFilter) return false;
      if (tlFilter !== 'ALL' && rec.tl !== tlFilter) return false;
      if (balanceFilter !== 'ALL' && rec.status !== balanceFilter) return false;
      if (!q) return true;
      return (
        rec.nama.toLowerCase().includes(q) ||
        rec.perner.toLowerCase().includes(q) ||
        rec.tl.toLowerCase().includes(q) ||
        rec.jabatan.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.nama.localeCompare(b.nama);
      if (sortBy === 'sisa-asc') return a.sisaTotal - b.sisaTotal || a.no - b.no;
      if (sortBy === 'sisa-desc') return b.sisaTotal - a.sisaTotal || a.no - b.no;
      if (sortBy === 'terpakai-desc') {
        if (isSingleMonth) {
          const am = a.months[selectedPeriod];
          const bm = b.months[selectedPeriod];
          const av = (am?.cutiDays ?? 0) + (am?.cudakDays ?? 0);
          const bv = (bm?.cutiDays ?? 0) + (bm?.cudakDays ?? 0);
          return bv - av || a.no - b.no;
        }
        return b.terpakaiTotal - a.terpakaiTotal || a.no - b.no;
      }
      return a.no - b.no;
    });
  }, [
    dataset,
    jabatanFilter,
    tlFilter,
    balanceFilter,
    search,
    sortBy,
    isSingleMonth,
    selectedPeriod,
  ]);

  const summaryMetrics = useMemo(() => {
    if (filteredRecords.length === 0) {
      return {
        totalPersonnel: 0,
        agentCount: 0,
        nonAgentCount: 0,
        totalJatah: 0,
        totalTerpakai: 0,
        totalSisa: 0,
        totalCudak: 0,
        avgSisa: 0,
        habisCount: 0,
        menipisCount: 0,
        activeMonthDays: 0,
        activeMonthPeople: 0,
      };
    }

    const totalPersonnel = filteredRecords.length;
    const nonAgentCount = filteredRecords.filter((r) =>
      r.jabatan.toLowerCase().includes('non')
    ).length;
    const agentCount = totalPersonnel - nonAgentCount;
    const totalJatah = filteredRecords.reduce((a, b) => a + b.jatahTotal, 0);
    const totalTerpakai = filteredRecords.reduce((a, b) => a + b.terpakaiTotal, 0);
    const totalSisa = filteredRecords.reduce((a, b) => a + b.sisaTotal, 0);
    const totalCudak = filteredRecords.reduce((a, b) => a + b.totalCudak, 0);
    const habisCount = filteredRecords.filter((r) => r.status === 'habis').length;
    const menipisCount = filteredRecords.filter((r) => r.status === 'menipis').length;

    let activeMonthDays = 0;
    let activeMonthPeople = 0;
    if (isSingleMonth) {
      for (const r of filteredRecords) {
        const entry = r.months[selectedPeriod];
        if (!entry) continue;
        activeMonthDays += entry.cutiDays + entry.cudakDays;
        if (entry.hasActivity) activeMonthPeople++;
      }
    }

    return {
      totalPersonnel,
      agentCount,
      nonAgentCount,
      totalJatah,
      totalTerpakai,
      totalSisa,
      totalCudak,
      avgSisa: totalSisa / totalPersonnel,
      habisCount,
      menipisCount,
      activeMonthDays,
      activeMonthPeople,
    };
  }, [filteredRecords, isSingleMonth, selectedPeriod]);

  const selectedPerson: DetailCutiRecord | null = useMemo(() => {
    if (!dataset || selectedPersonNo === null) return null;
    return dataset.records.find((r) => r.no === selectedPersonNo) ?? null;
  }, [dataset, selectedPersonNo]);

  const filteredResumeGroups = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();
    return dataset.resumeGroups
      .map((group) => {
        const recs = q
          ? group.records.filter(
              (r) =>
                r.nama.toLowerCase().includes(q) ||
                group.groupName.toLowerCase().includes(q)
            )
          : group.records;
        return {
          ...group,
          records: recs,
        };
      })
      .filter((g) => g.records.length > 0);
  }, [dataset, search]);

  const handleExportCsv = () => {
    if (!dataset || filteredRecords.length === 0) return;
    onRequireOwner(
      'Export CSV hanya dapat dilakukan oleh admin / pemilik email dashboard.',
      () => {
        const escapeCell = (val: string) =>
          val.includes(',') || val.includes('"') || val.includes('\n')
            ? `"${val.replace(/"/g, '""')}"`
            : val;

        const headers = [
          'NO',
          'NAMA',
          'TEAM_LEADER',
          'PERNER',
          'JABATAN',
          'AWAL_JOIN',
          'AWAL_KONTRAK',
          'AKHIR_KONTRAK',
          'TERAKHIR_CUTI',
          'JATAH_CUTI',
          'CUTI_TERPAKAI',
          'CUDAK',
          'SISA_CUTI',
          ...dataset.availableMonths.map((m) => `${m}_TGL`),
        ];

        const rows = filteredRecords.map((r) => [
          String(r.no),
          r.nama,
          r.tl,
          r.perner,
          r.jabatan,
          r.awalJoin,
          r.awalKontrak,
          r.akhirKontrak,
          r.terakhirCuti,
          String(r.jatahTotal),
          String(r.terpakaiTotal),
          String(r.totalCudak),
          String(r.sisaTotal),
          ...dataset.availableMonths.map((m) => {
            const entry = r.months[m];
            if (!entry || !entry.hasActivity) return '';
            const parts: string[] = [];
            if (entry.tglCuti) parts.push(`Tgl ${entry.tglCuti}`);
            if (entry.cutiDays > 0) parts.push(`${entry.cutiDays} cuti`);
            if (entry.cudakDays > 0) parts.push(`${entry.cudakDays} cudak`);
            return parts.join(' · ');
          }),
        ]);

        const csv = [
          headers.map(escapeCell).join(','),
          ...rows.map((row) => row.map(escapeCell).join(',')),
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'rekap-sisa-cuti-qc2-2026.csv';
        link.click();
        URL.revokeObjectURL(url);
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-xs font-semibold text-blue-700">{contextEyebrow}</p>
          <div>
            <EditableText
              as="h2"
              value={texts.cutiSectionTitle}
              onChange={(v) => onUpdateText('cutiSectionTitle', v)}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900"
              ariaLabel="Edit judul Rekap Sisa Cuti"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.cutiSectionSubtitle}
              onChange={(v) => onUpdateText('cutiSectionSubtitle', v)}
              isEditing={isEditMode}
              className="text-xs text-slate-500"
              ariaLabel="Edit deskripsi Rekap Sisa Cuti"
            />
          </div>
          {dataset && (
            <p className="text-[11px] font-mono tabular-nums text-slate-500 pt-1">
              {dataset.totalPersonnel} personel · {dataset.availableMonths.length} bulan terdata
              {dataset.rosterUpdateNote ? ` · ${dataset.rosterUpdateNote}` : ''}
              {lastSyncedAt ? ` · Sync ${lastSyncedAt}` : ''}
            </p>
          )}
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
            onClick={() => onRequestOpenSheetUrl(REKAP_CUTI_SHEET_URL)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-blue-700 hover:bg-slate-50 whitespace-nowrap"
          >
            {!isOwnerVerified && (
              <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
            )}
            <span>Buka File Cuti</span>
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
          <p className="font-semibold">Gagal memuat Google Sheets Rekap Sisa Cuti</p>
          <p>{error}</p>
        </div>
      )}

      {loading && !dataset && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
          Memuat data Rekap Sisa Cuti (sheet &ldquo;Resume ALL&rdquo; dan &ldquo;Detail Cuti Fresh 2026&rdquo;)...
        </div>
      )}

      {dataset && (
        <>
          {/* Sheet Tab Mode Switcher + Quick Alert Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 self-start">
              <button
                type="button"
                onClick={() => setViewMode('detail')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  viewMode === 'detail'
                    ? 'bg-[#0f295c] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                Detail Cuti Fresh 2026 ({dataset.totalPersonnel})
              </button>
              <button
                type="button"
                onClick={() => setViewMode('resume')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  viewMode === 'resume'
                    ? 'bg-[#0f295c] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                Resume ALL ({dataset.resumeGroups.length} Grup)
              </button>
            </div>

            {dataset.cudakFootnote && (
              <p className="text-xs text-slate-600 font-medium">
                Catatan: {dataset.cudakFootnote}
              </p>
            )}
          </div>

          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Personel Terdata</span>
                <Users className="h-4 w-4 text-blue-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {summaryMetrics.totalPersonnel}
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                Agent: {summaryMetrics.agentCount} · Non Agent: {summaryMetrics.nonAgentCount}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Total Sisa Cuti</span>
                <CalendarCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {summaryMetrics.totalSisa} hari
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                Rata-rata {summaryMetrics.avgSisa.toFixed(1)} hari / personel
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {isSingleMonth ? `Pemakaian (${selectedPeriod})` : 'Cuti Terpakai & CUDAK'}
                </span>
                <CalendarClock className="h-4 w-4 text-blue-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {isSingleMonth
                  ? `${summaryMetrics.activeMonthDays} hari`
                  : `${summaryMetrics.totalTerpakai} hari`}
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                {isSingleMonth
                  ? `${summaryMetrics.activeMonthPeople} personel mengambil cuti`
                  : `Dari jatah ${summaryMetrics.totalJatah} hari · CUDAK: ${summaryMetrics.totalCudak}`}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setBalanceFilter((prev) =>
                  prev === 'ALL' ? 'menipis' : prev === 'menipis' ? 'habis' : 'ALL'
                )
              }
              className={`text-left rounded-xl p-4 border transition-colors ${
                balanceFilter === 'habis' || balanceFilter === 'menipis'
                  ? 'bg-amber-50/70 border-amber-300'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Monitor Kuota Cuti</span>
                <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {summaryMetrics.habisCount + summaryMetrics.menipisCount} org
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                Habis (0): {summaryMetrics.habisCount} · Menipis (1–3): {summaryMetrics.menipisCount}
              </p>
            </button>
          </div>

          {viewMode === 'detail' ? (
            <>
              {/* Analytics Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Tren Pemakaian Cuti &amp; CUDAK per Bulan (2026)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Klik bulan untuk memfilter kartu KPI dan melihat daftar cuti bulan tersebut.
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    {(() => {
                      const maxDays = Math.max(
                        1,
                        ...dataset.monthlyAggregates.map((m) => m.combinedDays)
                      );
                      return dataset.monthlyAggregates.map((m) => {
                        const isSelected = selectedPeriod === m.month;
                        const pct = Math.max(
                          m.combinedDays > 0 ? 4 : 0,
                          Math.round((m.combinedDays / maxDays) * 100)
                        );
                        return (
                          <button
                            key={m.month}
                            type="button"
                            onClick={() =>
                              onSelectMonth(isSelected ? 'ALL' : m.month)
                            }
                            className={`w-full text-left p-1.5 rounded-lg transition-colors ${
                              isSelected
                                ? 'bg-blue-50 ring-1 ring-blue-300'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex justify-between text-xs mb-1">
                              <span className="font-medium text-slate-700">
                                {m.month}
                              </span>
                              <span className="font-mono tabular-nums text-slate-600">
                                {m.combinedDays} hari ({m.totalCutiDays} cuti
                                {m.totalCudakDays > 0 ? ` + ${m.totalCudakDays} cudak` : ''}
                                ) · {m.personnelCount} org
                              </span>
                            </div>
                            <div className="h-2 w-full rounded bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded ${
                                  isSelected ? 'bg-blue-600' : 'bg-[#0f295c]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </button>
                        );
                      });
                    })()}
                  </div>
                </section>

                <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        Rata-rata Sisa Cuti per Team Leader / Grup
                      </h3>
                      <p className="text-xs text-slate-500">
                        Klik grup TL untuk memfilter tabel personel di bawah.
                      </p>
                    </div>
                    {tlFilter !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => setTlFilter('ALL')}
                        className="text-xs font-medium text-blue-700 hover:underline shrink-0"
                      >
                        Reset TL
                      </button>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {dataset.tlStats
                      .filter((t) => t.name !== '—')
                      .map((tl) => {
                        const isSelected = tlFilter === tl.name;
                        const pct = Math.max(
                          6,
                          Math.min(100, Math.round((tl.avgSisa / 12) * 100))
                        );
                        return (
                          <button
                            key={tl.name}
                            type="button"
                            onClick={() =>
                              setTlFilter((prev) =>
                                prev === tl.name ? 'ALL' : tl.name
                              )
                            }
                            className={`w-full text-left p-1.5 rounded-lg transition-colors ${
                              isSelected
                                ? 'bg-blue-50 ring-1 ring-blue-300'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex justify-between text-xs mb-1 gap-2">
                              <span className="font-medium text-slate-700 truncate">
                                {tl.name}
                              </span>
                              <span className="font-mono tabular-nums text-slate-600 shrink-0">
                                Rata-rata {tl.avgSisa.toFixed(1)}/12 hari · {tl.count} org
                              </span>
                            </div>
                            <div className="h-2 w-full rounded bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded ${
                                  isSelected ? 'bg-[#0f295c]' : 'bg-blue-600'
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

              {/* Selected Person Monthly Detail Drawer */}
              {selectedPerson && (
                <section className="bg-white border border-blue-200 rounded-xl p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-blue-700">
                        Rincian Cuti &amp; CUDAK Individual · No. #{selectedPerson.no}
                      </p>
                      <h3 className="text-lg font-bold text-slate-900">
                        {selectedPerson.nama}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        PERNER: {selectedPerson.perner} · TL: {selectedPerson.tl} ·{' '}
                        {selectedPerson.jabatan} · Awal Join: {selectedPerson.awalJoin} ·
                        Kontrak: {selectedPerson.awalKontrak} – {selectedPerson.akhirKontrak}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedPersonNo(null)}
                      aria-label="Tutup rincian cuti personel"
                      className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 self-start"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tutup</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                      <span className="text-slate-500">Jatah / Terpakai / Sisa</span>
                      <p className="mt-1 font-mono font-bold text-slate-900 tabular-nums">
                        {selectedPerson.jatahTotal} / {selectedPerson.terpakaiTotal} /{' '}
                        {selectedPerson.sisaTotal} hari
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                      <span className="text-slate-500">Januari – Februari</span>
                      <p className="mt-1 font-mono font-bold text-slate-900 tabular-nums">
                        Terpakai {selectedPerson.janFebTerpakai} · Sisa{' '}
                        {selectedPerson.janFebSisa}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                      <span className="text-slate-500">Maret – September</span>
                      <p className="mt-1 font-mono font-bold text-slate-900 tabular-nums">
                        Terpakai {selectedPerson.marSepTerpakai} · Sisa{' '}
                        {selectedPerson.marSepSisa}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                      <span className="text-slate-500">CUDAK &amp; Terakhir Cuti</span>
                      <p className="mt-1 font-mono font-bold text-slate-900 tabular-nums">
                        {selectedPerson.totalCudak} CUDAK · {selectedPerson.terakhirCuti}
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                          <th className="py-2 px-3 whitespace-nowrap">Bulan</th>
                          <th className="py-2 px-3 whitespace-nowrap">Tanggal Cuti</th>
                          <th className="py-2 px-3 text-right whitespace-nowrap">Cuti Reguler</th>
                          <th className="py-2 px-3 text-right whitespace-nowrap">CUDAK</th>
                          <th className="py-2 px-3 text-right whitespace-nowrap">Total Hari</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        {dataset.availableMonths.map((m) => {
                          const entry = selectedPerson.months[m];
                          const total = (entry?.cutiDays ?? 0) + (entry?.cudakDays ?? 0);
                          return (
                            <tr
                              key={m}
                              className={entry?.hasActivity ? 'bg-blue-50/30' : ''}
                            >
                              <td className="py-2 px-3 font-sans font-medium text-slate-700">
                                {m}
                              </td>
                              <td className="py-2 px-3 font-sans text-slate-700">
                                {entry?.tglCuti || '—'}
                              </td>
                              <td className="py-2 px-3 text-right text-slate-700">
                                {entry?.cutiDays ? `${entry.cutiDays} hr` : '—'}
                              </td>
                              <td className="py-2 px-3 text-right text-amber-700 font-semibold">
                                {entry?.cudakDays ? `${entry.cudakDays} hr` : '—'}
                              </td>
                              <td className="py-2 px-3 text-right font-semibold text-slate-900">
                                {total > 0 ? `${total} hr` : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Personnel Data Table */}
              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Daftar Rekap Sisa Cuti Personel QC2 (Detail Cuti Fresh 2026)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      Menampilkan {filteredRecords.length} dari {dataset.totalPersonnel}{' '}
                      personel. Klik baris nama untuk melihat tanggal cuti dan CUDAK per bulan.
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
                        aria-label="Cari personel rekap sisa cuti"
                        className="h-8 pl-8 pr-3 text-xs border border-slate-200 rounded-md bg-slate-50 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                      />
                    </div>

                    <select
                      value={jabatanFilter}
                      onChange={(e) => setJabatanFilter(e.target.value)}
                      aria-label="Filter jabatan"
                      className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                    >
                      <option value="ALL">Semua Jabatan</option>
                      {jabatanOptions.map((j) => (
                        <option key={j} value={j}>
                          {j}
                        </option>
                      ))}
                    </select>

                    <select
                      value={tlFilter}
                      onChange={(e) => setTlFilter(e.target.value)}
                      aria-label="Filter Team Leader"
                      className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                    >
                      <option value="ALL">Semua TL</option>
                      {tlOptions.map((tl) => (
                        <option key={tl} value={tl}>
                          {tl}
                        </option>
                      ))}
                    </select>

                    <select
                      value={balanceFilter}
                      onChange={(e) => setBalanceFilter(e.target.value as BalanceFilter)}
                      aria-label="Filter status sisa cuti"
                      className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                    >
                      <option value="ALL">Semua Sisa Cuti</option>
                      <option value="habis">Habis (0 hari)</option>
                      <option value="menipis">Menipis (1–3 hari)</option>
                      <option value="tersedia">Tersedia (≥4 hari)</option>
                    </select>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as CutiSortKey)}
                      aria-label="Urutkan daftar cuti"
                      className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
                    >
                      <option value="no">Urut: No. Sheet</option>
                      <option value="sisa-asc">Sisa Paling Sedikit</option>
                      <option value="sisa-desc">Sisa Paling Banyak</option>
                      <option value="terpakai-desc">Terpakai Terbanyak</option>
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

                <div className="overflow-x-auto max-h-[540px]">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                      <tr className="text-[11px] font-semibold text-slate-600">
                        <th className="py-2.5 px-3 whitespace-nowrap">No</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Nama</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">PERNER</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Team Leader</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Jabatan</th>
                        {isSingleMonth ? (
                          <>
                            <th className="py-2.5 px-3 whitespace-nowrap">
                              Tgl Cuti ({getShortMonth(selectedPeriod)})
                            </th>
                            <th className="py-2.5 px-3 text-right whitespace-nowrap">
                              Cuti
                            </th>
                            <th className="py-2.5 px-3 text-right whitespace-nowrap">
                              CUDAK
                            </th>
                          </>
                        ) : (
                          dataset.availableMonths.map((m) => (
                            <th
                              key={m}
                              className="py-2.5 px-2 text-right whitespace-nowrap"
                            >
                              {getShortMonth(m)}
                            </th>
                          ))
                        )}
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">Jatah</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">
                          Terpakai
                        </th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">
                          Sisa Cuti
                        </th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Terakhir Cuti</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredRecords.map((rec) => {
                        const isSelected = selectedPersonNo === rec.no;
                        const singleEntry = isSingleMonth
                          ? rec.months[selectedPeriod]
                          : null;
                        return (
                          <tr
                            key={`${rec.no}-${rec.perner}`}
                            onClick={() =>
                              setSelectedPersonNo((prev) =>
                                prev === rec.no ? null : rec.no
                              )
                            }
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-blue-50/80'
                                : 'hover:bg-slate-50/80'
                            }`}
                          >
                            <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">
                              {rec.no}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                              {rec.nama}
                            </td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                              {rec.perner}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                              {rec.tl}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                              {rec.jabatan}
                            </td>
                            {isSingleMonth ? (
                              <>
                                <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                                  {singleEntry?.tglCuti || '—'}
                                </td>
                                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                                  {singleEntry?.cutiDays || '—'}
                                </td>
                                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-amber-700 font-semibold">
                                  {singleEntry?.cudakDays || '—'}
                                </td>
                              </>
                            ) : (
                              dataset.availableMonths.map((m) => {
                                const entry = rec.months[m];
                                const total =
                                  (entry?.cutiDays ?? 0) + (entry?.cudakDays ?? 0);
                                return (
                                  <td
                                    key={m}
                                    className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap ${
                                      total > 0
                                        ? 'text-slate-900 font-semibold'
                                        : 'text-slate-300'
                                    }`}
                                    title={
                                      entry?.tglCuti
                                        ? `${m}: Tgl ${entry.tglCuti}`
                                        : undefined
                                    }
                                  >
                                    {total > 0 ? total : '·'}
                                  </td>
                                );
                              })
                            )}
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                              {rec.jatahTotal}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-800 font-medium">
                              {rec.terpakaiTotal}
                            </td>
                            <td
                              className={`py-2.5 px-3 text-right font-mono tabular-nums font-bold ${
                                rec.status === 'habis'
                                  ? 'text-red-700'
                                  : rec.status === 'menipis'
                                    ? 'text-amber-700'
                                    : 'text-emerald-700'
                              }`}
                            >
                              {rec.sisaTotal}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                              {rec.terakhirCuti}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            /* Resume ALL (Grouped Roster Cards) */
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Rekap Resume ALL per Grup &amp; Team Leader
                  </h3>
                  <p className="text-xs text-slate-500">
                    Menampilkan ringkasan langsung dari tab &ldquo;Resume ALL&rdquo; (Non Agent &amp; 5 Grup Team Leader).
                  </p>
                </div>
                <div className="relative">
                  <Search
                    className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama atau grup..."
                    aria-label="Cari di Resume ALL"
                    className="h-8 pl-8 pr-3 text-xs border border-slate-200 rounded-md bg-slate-50 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {filteredResumeGroups.map((group) => (
                  <section
                    key={group.groupName}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <div className="bg-[#0f295c] text-white px-4 py-3 flex items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold">{group.groupName}</h4>
                        <p className="text-[11px] text-blue-100 font-mono tabular-nums">
                          {group.records.length} personel · Rata-rata sisa{' '}
                          {group.avgSisa.toFixed(1)} hari
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-blue-100">
                        Total sisa: {group.totalSisa} hr
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
                          <tr>
                            <th className="py-2 px-3 w-10">No</th>
                            <th className="py-2 px-3">Nama &amp; Kontrak</th>
                            <th className="py-2 px-2.5 text-right whitespace-nowrap">Terpakai</th>
                            <th className="py-2 px-2.5 text-right whitespace-nowrap">Sisa</th>
                            <th className="py-2 px-3 text-right whitespace-nowrap">Terakhir Cuti</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {group.records.map((rec) => (
                            <tr key={`${group.groupName}-${rec.no}-${rec.nama}`}>
                              <td className="py-2 px-3 font-mono tabular-nums text-slate-500">
                                {rec.no}
                              </td>
                              <td className="py-2 px-3">
                                <div className="font-medium text-slate-900 leading-snug">
                                  {rec.nama}
                                </div>
                                <div className="font-mono tabular-nums text-[10px] text-slate-400">
                                  {rec.awalKontrak} – {rec.akhirKontrak}
                                </div>
                              </td>
                              <td className="py-2 px-2.5 text-right font-mono tabular-nums text-slate-700">
                                {rec.totalTerpakai}
                              </td>
                              <td
                                className={`py-2 px-2.5 text-right font-mono tabular-nums font-bold ${
                                  rec.sisaCuti <= 0
                                    ? 'text-red-700'
                                    : rec.sisaCuti <= 3
                                      ? 'text-amber-700'
                                      : 'text-emerald-700'
                                }`}
                              >
                                {rec.sisaCuti}
                              </td>
                              <td className="py-2 px-3 text-right text-slate-600 whitespace-nowrap">
                                {rec.terakhirCuti}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
