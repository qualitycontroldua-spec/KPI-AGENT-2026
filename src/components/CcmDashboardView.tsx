import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  Lock,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import {
  CCM_DRIVE_FOLDER_URL,
  CcmCategory,
  CcmDataset,
  CcmDocumentRecord,
} from '../services/ccmDriveParser';
import { EditableText } from './EditableText';
import { maskSpreadsheetUrl } from '../utils/urlMasking';

interface CcmDashboardViewProps {
  dataset: CcmDataset | null;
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
  onRequestOpenSheetUrl: (url: string) => void;
}

type CcmTab = 'summary' | 'files' | 'agents';

function csvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function CcmDashboardView({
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
  onRequestOpenSheetUrl,
}: CcmDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<CcmTab>('summary');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | CcmCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'lengkap' | 'belum-verifikasi' | 'tanpa-konseling'
  >('ALL');
  const [search, setSearch] = useState('');
  const [previewDoc, setPreviewDoc] = useState<CcmDocumentRecord | null>(null);

  useEffect(() => {
    if (!dataset) return;
    const isExactMonth = dataset.months.some((m) => m.month === selectedPeriod);
    if (isExactMonth) {
      setSelectedMonth(selectedPeriod);
    } else if (selectedPeriod === 'ALL') {
      setSelectedMonth('ALL');
    }
  }, [dataset, selectedPeriod]);

  const months = dataset?.months ?? [];

  const filteredCases = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();
    return dataset.cases.filter((c) => {
      if (selectedMonth !== 'ALL' && c.month !== selectedMonth) return false;
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.agentName.toLowerCase().includes(q) ||
        c.monthLabel.toLowerCase().includes(q) ||
        c.stage.toLowerCase().includes(q) ||
        (c.konselingDoc?.fileName.toLowerCase().includes(q) ?? false) ||
        (c.verifikasiDoc?.fileName.toLowerCase().includes(q) ?? false)
      );
    });
  }, [dataset, search, selectedMonth, statusFilter]);

  const filteredDocuments = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();
    return dataset.documents.filter((d) => {
      if (selectedMonth !== 'ALL' && d.month !== selectedMonth) return false;
      if (categoryFilter !== 'ALL' && d.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        d.agentName.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q) ||
        d.monthLabel.toLowerCase().includes(q) ||
        d.stage.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, dataset, search, selectedMonth]);

  const filteredAgents = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();
    return dataset.agents.filter((a) => {
      if (selectedMonth !== 'ALL') {
        const monthObj = months.find((m) => m.month === selectedMonth);
        if (monthObj && !a.monthsActive.includes(monthObj.label)) {
          return false;
        }
      }
      if (!q) return true;
      return (
        a.agentName.toLowerCase().includes(q) ||
        a.monthsActive.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [dataset, months, search, selectedMonth]);

  const activeMetrics = useMemo(() => {
    if (!dataset) {
      return {
        totalDocuments: 0,
        konselingCount: 0,
        verifikasiCount: 0,
        lengkapCount: 0,
        belumVerifikasiCount: 0,
        tanpaKonselingCount: 0,
        verificationRatePct: 0,
        uniqueAgents: 0,
      };
    }

    if (selectedMonth === 'ALL') {
      return {
        totalDocuments: dataset.totals.totalDocuments,
        konselingCount: dataset.totals.konselingCount,
        verifikasiCount: dataset.totals.verifikasiCount,
        lengkapCount: dataset.totals.lengkapCount,
        belumVerifikasiCount: dataset.totals.belumVerifikasiCount,
        tanpaKonselingCount: dataset.totals.tanpaKonselingCount,
        verificationRatePct: dataset.totals.verificationRatePct,
        uniqueAgents: dataset.totals.uniqueAgents,
      };
    }

    const m = dataset.months.find((x) => x.month === selectedMonth);
    const docs = dataset.documents.filter((d) => d.month === selectedMonth);
    return {
      totalDocuments: m?.totalDocuments ?? docs.length,
      konselingCount: m?.konselingCount ?? 0,
      verifikasiCount: m?.verifikasiCount ?? 0,
      lengkapCount: m?.lengkapCount ?? 0,
      belumVerifikasiCount: m?.belumVerifikasiCount ?? 0,
      tanpaKonselingCount: m?.tanpaKonselingCount ?? 0,
      verificationRatePct: m?.verificationRatePct ?? 0,
      uniqueAgents: new Set(docs.map((d) => d.agentKey)).size,
    };
  }, [dataset, selectedMonth]);

  const maxMonthlyDocs = Math.max(
    1,
    ...months.map((m) => Math.max(m.konselingCount, m.verifikasiCount, m.totalDocuments))
  );

  const handleExportCsv = () => {
    if (!dataset) return;
    onRequireOwner(
      'Ekspor data PDF CCM QC2 hanya diperbolehkan untuk pemilik / admin dashboard.',
      () => {
        const headers = [
          'Bulan',
          'Kategori',
          'Tahap',
          'Nama Agent',
          'Nama File PDF',
          'Link File',
        ];
        const lines = [
          headers.join(','),
          ...filteredDocuments.map((d) =>
            [
              csvCell(d.monthLabel),
              csvCell(d.category),
              csvCell(d.stage),
              csvCell(d.agentName),
              csvCell(d.fileName),
              csvCell(d.fileUrl),
            ].join(',')
          ),
        ];
        const blob = new Blob([lines.join('\n')], {
          type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `ccm_qc2_pdf_${selectedMonth.toLowerCase()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-blue-700 dark:text-blue-400">{contextEyebrow}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {months.length} Folder Bulan Drive
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                {dataset?.sourceMode === 'live-drive'
                  ? 'Sinkron Live Drive'
                  : 'Folder Drive Terverifikasi'}
              </span>
              {lastSyncedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Sync {lastSyncedAt}</span>
                </>
              )}
            </div>

            <EditableText
              as="h2"
              value={texts.ccmSectionTitle}
              onChange={(v) => onUpdateText('ccmSectionTitle', v)}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              ariaLabel="Edit judul CCM QC2"
            />
            <EditableText
              as="p"
              multiline
              value={texts.ccmSectionSubtitle}
              onChange={(v) => onUpdateText('ccmSectionSubtitle', v)}
              isEditing={isEditMode}
              className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl"
              ariaLabel="Edit subjudul CCM QC2"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>

            <button
              type="button"
              onClick={onOpenDivisions}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
              <Users className="h-3.5 w-3.5 text-rose-700 dark:text-rose-400" aria-hidden="true" />
              <span>05. Division &amp; HR</span>
            </button>

            <button
              type="button"
              onClick={() => onRequestOpenSheetUrl(CCM_DRIVE_FOLDER_URL)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
              {!isOwnerVerified && <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />}
              <FolderOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>Buka Folder Drive</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
              {!isOwnerVerified && <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />}
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173a7d] dark:hover:bg-blue-500 disabled:opacity-60 transition-colors"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Month Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedMonth('ALL');
                onSelectMonth('ALL');
              }}
              className={`h-7 px-2.5 rounded-md text-xs font-medium transition-colors ${
                selectedMonth === 'ALL'
                  ? 'bg-[#0f295c] dark:bg-blue-600 text-white'
                  : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
              }`}
            >
              Semua Bulan (Jan–Okt)
            </button>
            {months.map((m) => (
              <button
                key={m.month}
                type="button"
                onClick={() => {
                  setSelectedMonth(m.month);
                  onSelectMonth(m.month);
                }}
                className={`h-7 px-2.5 rounded-md text-xs font-medium font-mono tabular-nums transition-colors ${
                  selectedMonth === m.month
                    ? 'bg-blue-700 dark:bg-blue-600 text-white'
                    : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                }`}
              >
                {m.shortLabel}{' '}
                <span className="opacity-75">({m.totalDocuments})</span>
              </button>
            ))}
          </div>

          <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-full">
            {maskSpreadsheetUrl(CCM_DRIVE_FOLDER_URL)}
          </span>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-500/40 bg-amber-50/90 dark:bg-amber-500/15 backdrop-blur-md px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          {error}
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Dokumen PDF CCM</span>
            <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {activeMetrics.totalDocuments} PDF
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {activeMetrics.uniqueAgents} agent · {dataset?.totals.repeatAgentsCount ?? 0} berulang / tahap 2
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Folder Konseling</span>
            <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
            {activeMetrics.konselingCount} PDF
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {activeMetrics.lengkapCount} terverifikasi lengkap
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Folder Verifikasi</span>
            <FileCheck2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {activeMetrics.verifikasiCount} PDF ({activeMetrics.verificationRatePct}%)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Rasio verifikasi terhadap Konseling
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Perlu Tindak Lanjut</span>
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400">
            {activeMetrics.belumVerifikasiCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            Belum ada Verifikasi · {activeMetrics.tanpaKonselingCount} tanpa PDF Konseling
          </p>
        </div>
      </section>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Pilih tampilan CCM QC2"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/80 border border-white/60 dark:border-slate-700/60 backdrop-blur-md rounded-lg self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'summary'}
            onClick={() => setActiveTab('summary')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'summary'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Ringkasan &amp; Kelengkapan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'files'}
            onClick={() => setActiveTab('files')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'files'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Daftar File PDF ({filteredDocuments.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'agents'}
            onClick={() => setActiveTab('agents')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'agents'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Riwayat per Agent ({filteredAgents.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama agent, file PDF, bulan..."
            aria-label="Cari dokumen CCM QC2"
            className="w-full h-9 pl-8 pr-3 text-xs bg-white/80 dark:bg-slate-900/75 backdrop-blur-md border border-white/75 dark:border-slate-700/70 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
          />
        </div>
      </div>

      {/* TAB 1: SUMMARY & CHARTS */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Monthly Bar Chart */}
            <div className="lg:col-span-7 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Distribusi Dokumen CCM per Bulan (Konseling vs Verifikasi)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Klik bulan untuk memfilter daftar kasus Konseling &amp; Verifikasi di bawah.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300 shrink-0">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600 dark:bg-indigo-500" />
                    Konseling
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
                    Verifikasi
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {months.map((m) => {
                  const kWidth = Math.round((m.konselingCount / maxMonthlyDocs) * 100);
                  const vWidth = Math.round((m.verifikasiCount / maxMonthlyDocs) * 100);
                  const isSelected = selectedMonth === m.month;

                  return (
                    <button
                      key={m.month}
                      type="button"
                      onClick={() => {
                        const next = isSelected ? 'ALL' : m.month;
                        setSelectedMonth(next);
                        onSelectMonth(next);
                      }}
                      className={`w-full text-left rounded-lg p-2 transition-colors ${
                        isSelected
                          ? 'bg-blue-50/85 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/40'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/60 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs gap-2 mb-1">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          {m.label}{' '}
                          {m.belumVerifikasiCount > 0 && (
                            <span className="ml-1 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                              · {m.belumVerifikasiCount} belum verifikasi
                            </span>
                          )}
                          {m.totalDocuments === 0 && (
                            <span className="ml-1 text-[11px] font-normal text-slate-400 dark:text-slate-500">
                              · Belum ada file PDF
                            </span>
                          )}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-300 shrink-0">
                          K: <strong className="text-indigo-700 dark:text-indigo-400">{m.konselingCount}</strong> · V:{' '}
                          <strong className="text-emerald-700 dark:text-emerald-400">{m.verifikasiCount}</strong>
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          {m.konselingCount > 0 && (
                            <div
                              className="h-full bg-indigo-600 dark:bg-indigo-500 rounded transition-all"
                              style={{ width: `${Math.max(3, kWidth)}%` }}
                            />
                          )}
                        </div>
                        <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          {m.verifikasiCount > 0 && (
                            <div
                              className="h-full bg-emerald-600 dark:bg-emerald-500 rounded transition-all"
                              style={{ width: `${Math.max(3, vWidth)}%` }}
                            />
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Alerts & Repeat CCM Agents */}
            <div className="lg:col-span-5 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Monitoring Verifikasi &amp; CCM Berulang
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Agent dengan dokumen Konseling yang belum memiliki PDF Verifikasi atau tercatat di &ge; 2 bulan / Konseling 2.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Belum Ada Dokumen Verifikasi ({dataset?.totals.belumVerifikasiCount ?? 0})
                  </p>
                  {dataset && dataset.cases.filter((c) => c.status === 'belum-verifikasi').length > 0 ? (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {dataset.cases
                        .filter((c) => c.status === 'belum-verifikasi')
                        .map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 dark:border-amber-500/35 bg-amber-50/75 dark:bg-amber-500/12 px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {c.agentName}
                              </p>
                              <p className="text-[11px] text-amber-800 dark:text-amber-300">
                                {c.monthLabel} · {c.stage}
                              </p>
                            </div>
                            {c.konselingDoc && (
                              <button
                                type="button"
                                onClick={() => setPreviewDoc(c.konselingDoc)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white/90 dark:bg-slate-800/90 border border-amber-300 dark:border-amber-500/40 text-[11px] font-medium text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-500/20 shrink-0"
                              >
                                <Eye className="h-3 w-3" aria-hidden="true" />
                                <span>PDF</span>
                              </button>
                            )}
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 rounded-lg p-3">
                      Semua dokumen Konseling sudah memiliki file Verifikasi.
                    </p>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Agent dengan Riwayat CCM Terbanyak / Tahap 2
                  </p>
                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                    {(dataset?.agents ?? [])
                      .filter((a) => a.monthsActive.length >= 2 || a.hasStage2OrHigher)
                      .slice(0, 6)
                      .map((a) => (
                        <div
                          key={a.agentKey}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 dark:border-slate-700/60 bg-slate-50/75 dark:bg-slate-800/50 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {a.agentName}
                              {a.hasStage2OrHigher && (
                                <span className="ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-200">
                                  Tahap 2
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {a.monthsActive.join(', ')}
                            </p>
                          </div>
                          <span className="font-mono tabular-nums text-[11px] font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                            {a.totalDocuments} PDF
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pairing Table */}
          <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Tabel Monitoring Pasangan Konseling &amp; Verifikasi ({filteredCases.length} kasus)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Klik tombol Preview PDF untuk membaca dokumen langsung di dashboard.
                </p>
              </div>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as
                      | 'ALL'
                      | 'lengkap'
                      | 'belum-verifikasi'
                      | 'tanpa-konseling'
                  )
                }
                aria-label="Filter status kelengkapan CCM"
                className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200"
              >
                <option value="ALL">Semua Status</option>
                <option value="lengkap">Lengkap (Konseling + Verifikasi)</option>
                <option value="belum-verifikasi">Belum Verifikasi</option>
                <option value="tanpa-konseling">Tanpa File Konseling</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/90 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <th className="py-2.5 px-4 whitespace-nowrap">Bulan</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Nama Agent</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Tahap</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">File Konseling</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">File Verifikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                  {filteredCases.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/75 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {c.monthLabel}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {c.agentName}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-medium ${
                            c.stageNumber >= 2
                              ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-200'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {c.stage}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {c.status === 'lengkap' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Lengkap
                          </span>
                        ) : c.status === 'belum-verifikasi' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 font-medium">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            Belum Verifikasi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 font-medium">
                            Tanpa File Konseling
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-4 whitespace-nowrap">
                        {c.konselingDoc ? (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(c.konselingDoc)}
                            className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400 hover:underline font-medium"
                          >
                            <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="max-w-[200px] truncate">
                              {c.konselingDoc.fileName}
                            </span>
                          </button>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </td>
                      <td className="py-2 px-4 whitespace-nowrap">
                        {c.verifikasiDoc ? (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(c.verifikasiDoc)}
                            className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
                          >
                            <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="max-w-[200px] truncate">
                              {c.verifikasiDoc.fileName}
                            </span>
                          </button>
                        ) : (
                          <span className="text-amber-700 dark:text-amber-400 font-medium">Belum ada file</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredCases.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 dark:text-slate-500">
                        Tidak ada kasus CCM yang sesuai filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: ALL PDF DOCUMENTS */}
      {activeTab === 'files' && (
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Arsip File PDF CCM ({filteredDocuments.length} dokumen)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Preview dokumen PDF secara langsung atau buka file asli di Google Drive (khusus pemilik).
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/80 rounded-lg">
              {(['ALL', 'KONSELING', 'VERIFIKASI'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    categoryFilter === cat
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat === 'ALL'
                    ? 'Semua'
                    : cat === 'KONSELING'
                      ? 'Konseling'
                      : 'Verifikasi'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/90 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Bulan</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Kategori</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Nama Agent</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Tahap</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Nama File PDF</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/75 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 px-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {doc.monthLabel}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded font-semibold ${
                          doc.category === 'KONSELING'
                            ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                            : 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {doc.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {doc.agentName}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {doc.stage}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700 dark:text-slate-200 max-w-[280px] truncate">
                      {doc.fileName}
                    </td>
                    <td className="py-2 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 dark:hover:bg-blue-500"
                        >
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>Preview PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestOpenSheetUrl(doc.fileUrl)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-medium hover:bg-white dark:hover:bg-slate-800"
                        >
                          {!isOwnerVerified && (
                            <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                          )}
                          <span>Drive</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredDocuments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 dark:text-slate-500">
                      Tidak ada dokumen PDF yang cocok.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: PER-AGENT HISTORY */}
      {activeTab === 'agents' && (
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Konsolidasi Riwayat CCM per Agent ({filteredAgents.length} orang)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Menggabungkan seluruh dokumen Konseling &amp; Verifikasi lintas bulan per agent.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/90 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-2.5 px-4 whitespace-nowrap">Nama Agent</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Bulan Tercatat</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Konseling</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Verifikasi</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Total PDF</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Dokumen Terbaru</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {filteredAgents.map((a) => {
                  const latest = a.documents[a.documents.length - 1];
                  return (
                    <tr key={a.agentKey} className="hover:bg-slate-50/75 dark:hover:bg-slate-800/50">
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {a.agentName}
                        {a.hasStage2OrHigher && (
                          <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-200 font-semibold">
                            Konseling 2
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                        {a.monthsActive.join(', ')}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-indigo-700 dark:text-indigo-400 font-semibold">
                        {a.konselingCount}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                        {a.verifikasiCount}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold">
                        {a.totalDocuments}
                      </td>
                      <td className="py-2 px-4 whitespace-nowrap">
                        {latest && (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(latest)}
                            className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline font-medium"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {latest.monthLabel} ({latest.category})
                            </span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Embedded PDF Preview Modal */}
      {previewDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview PDF ${previewDoc.fileName}`}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-4xl h-[86vh] flex flex-col overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 bg-slate-50/90 dark:bg-slate-800/90">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span
                    className={`px-2 py-0.5 rounded ${
                      previewDoc.category === 'KONSELING'
                        ? 'bg-indigo-100 dark:bg-indigo-500/25 text-indigo-800 dark:text-indigo-200'
                        : 'bg-emerald-100 dark:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200'
                    }`}
                  >
                    {previewDoc.category}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {previewDoc.monthLabel} · {previewDoc.stage}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                  {previewDoc.fileName}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onRequestOpenSheetUrl(previewDoc.fileUrl)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  {!isOwnerVerified && <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />}
                  <span>Buka di Drive</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  aria-label="Tutup preview PDF"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 dark:bg-slate-950">
              <iframe
                src={previewDoc.previewUrl}
                title={`Preview ${previewDoc.fileName}`}
                className="w-full h-full border-0"
                allow="autoplay"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
