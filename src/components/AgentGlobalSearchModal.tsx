import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  FolderOpen,
  Repeat,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AgentQuickFilter,
  UnifiedAgentProfile,
  searchUnifiedAgents,
} from '../utils/agentGlobalIndex';
import { OverviewLiveTarget } from './pages/OverviewDashboardPage';
import { SDM_MANDATORY_FIELD_LABELS } from '../services/sdmSheetParser';
import { TUDIN_TUSIF_CATEGORY_LABELS } from '../services/tudinTusifParser';
import { openProtectedUrl } from '../utils/urlMasking';

interface AgentGlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  profiles: UnifiedAgentProfile[];
  isSyncing: boolean;
  onNavigateTarget: (target: OverviewLiveTarget) => void;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'QC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getRealShiftCodeStyle(code: string): string {
  const upper = code.trim().toUpperCase();
  if (!upper || upper === '-' || upper === '—') {
    return 'bg-slate-100/80 dark:bg-slate-800/70 text-slate-400 dark:text-slate-500 border-slate-200/70 dark:border-slate-700/60';
  }
  if (upper === 'L' || upper === 'OFF' || upper === 'LIBUR') {
    return 'bg-slate-200/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 border-slate-300/70 dark:border-slate-600';
  }
  if (upper === 'A' || upper === 'ALPHA') {
    return 'bg-rose-100/90 dark:bg-rose-500/20 text-rose-800 dark:text-rose-200 border-rose-300/80 dark:border-rose-500/40';
  }
  if (
    upper === 'CT' ||
    upper === 'CTF' ||
    upper === 'CM' ||
    upper === 'CK' ||
    upper === 'CIK' ||
    upper === 'OP' ||
    upper === 'CUDAK'
  ) {
    return 'bg-amber-100/90 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-300/80 dark:border-amber-500/40';
  }
  if (upper.startsWith('M') || upper.includes('MLM')) {
    return 'bg-indigo-100/85 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 border-indigo-200/90 dark:border-indigo-500/40';
  }
  if (upper.startsWith('S')) {
    return 'bg-sky-100/85 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200 border-sky-200/90 dark:border-sky-500/40';
  }
  return 'bg-emerald-100/85 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border-emerald-200/90 dark:border-emerald-500/40';
}

export function AgentGlobalSearchModal({
  open,
  onClose,
  profiles,
  isSyncing,
  onNavigateTarget,
}: AgentGlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<AgentQuickFilter>('all');
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [selectedRealMonth, setSelectedRealMonth] = useState<string | null>(null);
  const [previewPdfDoc, setPreviewPdfDoc] = useState<{
    title: string;
    previewUrl: string;
    fileUrl: string;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(
    () => searchUnifiedAgents(profiles, query, quickFilter),
    [profiles, query, quickFilter]
  );

  const visibleResults = useMemo(() => results.slice(0, 40), [results]);

  const selectedProfile = useMemo(
    () =>
      selectedProfileId
        ? profiles.find((p) => p.id === selectedProfileId) ?? null
        : null,
    [profiles, selectedProfileId]
  );

  // Reset highlighted index when query or filter changes
  useEffect(() => {
    setHighlightedIdx(0);
  }, [query, quickFilter]);

  // Focus input when opening or returning to search list
  useEffect(() => {
    if (!open) {
      setSelectedProfileId(null);
      setPreviewPdfDoc(null);
      setQuery('');
      setQuickFilter('all');
      return;
    }
    const timer = window.setTimeout(() => {
      if (!selectedProfileId) {
        inputRef.current?.focus();
      }
    }, 30);
    return () => window.clearTimeout(timer);
  }, [open, selectedProfileId]);

  // Sync default REAL month when selecting a profile
  useEffect(() => {
    if (!selectedProfile) {
      setSelectedRealMonth(null);
      setPreviewPdfDoc(null);
      return;
    }
    setSelectedRealMonth(selectedProfile.absen?.latestRealMonth ?? null);
    setPreviewPdfDoc(null);
  }, [selectedProfile]);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (previewPdfDoc) {
          setPreviewPdfDoc(null);
        } else if (selectedProfileId) {
          setSelectedProfileId(null);
        } else {
          onClose();
        }
        return;
      }

      if (!selectedProfileId && visibleResults.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedIdx((prev) => (prev + 1) % visibleResults.length);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedIdx(
            (prev) => (prev - 1 + visibleResults.length) % visibleResults.length
          );
        } else if (e.key === 'Enter') {
          const target = visibleResults[highlightedIdx];
          if (target) {
            e.preventDefault();
            setSelectedProfileId(target.id);
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, selectedProfileId, previewPdfDoc, visibleResults, highlightedIdx, onClose]);

  const filterCounts = useMemo(
    () => ({
      all: profiles.length,
      tudin: profiles.filter((p) => p.hasTudinViolation).length,
      ccm: profiles.filter((p) => p.hasCcmDocs).length,
      cuti: profiles.filter((p) => p.hasLowCuti).length,
      sdm: profiles.filter((p) => p.hasIncompleteSdm).length,
    }),
    [profiles]
  );

  if (!open) return null;

  const jumpToTarget = (target: OverviewLiveTarget) => {
    onClose();
    onNavigateTarget(target);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/75 backdrop-blur-xs flex items-start justify-center p-2.5 sm:p-6 pt-4 sm:pt-10"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Cepat Profil Agent Lintas Divisi"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-white/92 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Search / Back Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/70 flex items-center gap-3">
          {selectedProfile ? (
            <>
              <button
                type="button"
                onClick={() => {
                  if (previewPdfDoc) {
                    setPreviewPdfDoc(null);
                  } else {
                    setSelectedProfileId(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{previewPdfDoc ? 'Kembali ke Profil' : 'Kembali ke Pencarian'}</span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {previewPdfDoc
                    ? previewPdfDoc.title
                    : `Profil 360° · ${selectedProfile.nama}`}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {selectedProfile.perner ? `PERNER ${selectedProfile.perner} · ` : ''}
                  {selectedProfile.posisi}
                  {selectedProfile.tl ? ` · TL ${selectedProfile.tl}` : ''}
                </p>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <Search
                className="h-4.5 w-4.5 text-blue-600 dark:text-sky-400 shrink-0"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama agent, PERNER, NIK, Team Leader, atau posisi..."
                aria-label="Cari nama agent, PERNER, NIK, Team Leader, atau posisi"
                className="w-full bg-transparent text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Bersihkan pencarian"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-block text-[11px] font-mono text-slate-400 dark:text-slate-500 px-1.5 py-0.5 border border-slate-200 dark:border-slate-700 rounded">
              ESC
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pencarian global"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 dark:border-slate-700 bg-white/75 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        {!selectedProfile ? (
          <>
            {/* Quick Filters & Metadata Bar */}
            <div className="px-4 sm:px-5 py-2.5 border-b border-slate-200/70 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all', label: `Semua (${filterCounts.all})` },
                    {
                      id: 'tudin-violation',
                      label: `Pelanggaran Tudin (${filterCounts.tudin})`,
                    },
                    { id: 'has-ccm', label: `Arsip CCM (${filterCounts.ccm})` },
                    { id: 'low-cuti', label: `Cuti Menipis (${filterCounts.cuti})` },
                    {
                      id: 'incomplete-sdm',
                      label: `SDM Belum Lengkap (${filterCounts.sdm})`,
                    },
                  ] as { id: AgentQuickFilter; label: string }[]
                ).map((tab) => {
                  const active = quickFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setQuickFilter(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                {isSyncing && profiles.length === 0
                  ? 'Menyinkronkan sumber data QC2...'
                  : `${results.length} personel ditemukan`}
              </p>
            </div>

            {/* Search Result List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {visibleResults.length === 0 ? (
                <div className="px-6 py-14 text-center space-y-2">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {profiles.length === 0
                      ? 'Belum ada data personel yang dimuat.'
                      : 'Tidak ada agent atau personel yang cocok dengan pencarian Anda.'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Coba ketik nama depan, PERNER, Team Leader, atau reset filter di atas.
                  </p>
                </div>
              ) : (
                visibleResults.map((p, idx) => {
                  const isHighlighted = idx === highlightedIdx;
                  const kpiScore =
                    p.agentKpi?.hasilYtdRaw ??
                    p.divisionKpi?.record.finalRaw ??
                    null;
                  const pnpScore =
                    p.pnp?.avgScore !== null && p.pnp?.avgScore !== undefined
                      ? p.pnp.avgScore.toFixed(1)
                      : null;
                  const cutiSisa = p.cuti ? `${p.cuti.sisaTotal} hr` : null;
                  const absenPct = p.absen
                    ? `${p.absen.summary.attendanceRatePct.toFixed(1)}%`
                    : null;
                  const ccmCount = p.ccm?.summary.totalDocuments ?? 0;

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      onClick={() => setSelectedProfileId(p.id)}
                      className={`w-full text-left px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                        isHighlighted
                          ? 'bg-blue-50/85 dark:bg-sky-500/15'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-200 shrink-0">
                          {getInitials(p.nama)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {p.nama}
                            </span>
                            {p.hasTudinViolation && (
                              <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400 shrink-0">
                                · Batas Tudin &gt;2x
                              </span>
                            )}
                            {p.hasCcmPendingVerif && (
                              <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 shrink-0">
                                · CCM Belum Verif
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {p.perner ? `PERNER ${p.perner}` : 'Tanpa PERNER'}
                            {' · '}
                            {p.posisi}
                            {p.tl ? ` · TL ${p.tl}` : ''}
                            {` · ${p.sourcesConnected}/7 sumber`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 sm:gap-4 text-[11px] tabular-nums shrink-0 pl-12 sm:pl-0">
                        <div className="text-left sm:text-right">
                          <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                            KPI
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {kpiScore ?? '—'}
                          </span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                            PNP
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {pnpScore ?? '—'}
                          </span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                            Sisa Cuti
                          </span>
                          <span
                            className={`font-semibold ${
                              p.hasLowCuti
                                ? 'text-amber-700 dark:text-amber-300'
                                : 'text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {cutiSisa ?? '—'}
                          </span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                            Absen
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {absenPct ?? '—'}
                          </span>
                        </div>
                        <div className="text-left sm:text-right">
                          <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                            CCM
                          </span>
                          <span
                            className={`font-semibold ${
                              ccmCount > 0
                                ? 'text-blue-700 dark:text-sky-300'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {ccmCount > 0 ? `${ccmCount} PDF` : '—'}
                          </span>
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 text-slate-400 dark:text-slate-500 hidden sm:block"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </>
        ) : previewPdfDoc ? (
          /* Embedded CCM PDF Preview View */
          <div className="flex-1 flex flex-col min-h-[65vh] bg-slate-100/70 dark:bg-slate-950/70">
            <div className="px-4 sm:px-5 py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 bg-white/70 dark:bg-slate-900/70">
              <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                Pratinjau dokumen PDF Google Drive langsung di dashboard.
              </p>
              <button
                type="button"
                onClick={() => openProtectedUrl(previewPdfDoc.fileUrl)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buka di Tab Baru</span>
              </button>
            </div>
            <iframe
              src={previewPdfDoc.previewUrl}
              title={previewPdfDoc.title}
              className="w-full flex-1 min-h-[60vh] border-0"
            />
          </div>
        ) : (
          /* Unified Agent 360° Profile Panel */
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* Profile Hero Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="h-12 w-12 rounded-xl bg-blue-600/12 dark:bg-sky-500/20 border border-blue-200/80 dark:border-sky-500/35 flex items-center justify-center text-base font-bold text-blue-700 dark:text-sky-200 shrink-0">
                  {getInitials(selectedProfile.nama)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 truncate">
                      {selectedProfile.nama}
                    </h2>
                    <span className="text-xs font-medium text-blue-700 dark:text-sky-300">
                      · {selectedProfile.divisiLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                    <span>
                      PERNER: <strong className="text-slate-700 dark:text-slate-200">{selectedProfile.perner || '—'}</strong>
                    </span>
                    {selectedProfile.nik && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          NIK: <strong className="text-slate-700 dark:text-slate-200">{selectedProfile.nik}</strong>
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>
                      Posisi: <strong className="text-slate-700 dark:text-slate-200">{selectedProfile.posisi}</strong>
                    </span>
                    {selectedProfile.tl && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          TL / Atasan: <strong className="text-slate-700 dark:text-slate-200">{selectedProfile.tl}</strong>
                        </span>
                      </>
                    )}
                    {selectedProfile.tenure && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{selectedProfile.tenure}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                  Cakupan Sumber Data
                </span>
                <span className="text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                  {selectedProfile.sourcesConnected} dari 7 modul aktif
                </span>
              </div>
            </div>

            {/* 5-Metric Cross-Division Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {/* 1. Skor KPI */}
              <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/55 border border-slate-200/80 dark:border-slate-700/70 flex flex-col justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Skor KPI YTD
                  </span>
                  <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                    {selectedProfile.agentKpi?.hasilYtdRaw ??
                      selectedProfile.divisionKpi?.record.finalRaw ??
                      '—'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {selectedProfile.agentKpi
                      ? `Rank #${selectedProfile.agentKpi.rank ?? '—'} · Konsistensi ${selectedProfile.agentKpi.consistencyHitCount}/${selectedProfile.agentKpi.consistencyTotalCount}`
                      : selectedProfile.divisionKpi
                        ? `Rank #${selectedProfile.divisionKpi.record.rank ?? '—'} · ${selectedProfile.divisionKpi.label}`
                        : 'Belum ada skor KPI'}
                  </p>
                </div>
                {(selectedProfile.agentKpi || selectedProfile.divisionKpi) && (
                  <button
                    type="button"
                    onClick={() =>
                      jumpToTarget(
                        selectedProfile.divisionKpi
                          ? (`kpi-${selectedProfile.divisionKpi.type}` as OverviewLiveTarget)
                          : 'kpi-agent'
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline w-fit"
                  >
                    <span>Detail KPI</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* 2. Skor PNP */}
              <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/55 border border-slate-200/80 dark:border-slate-700/70 flex flex-col justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Evaluasi PNP
                  </span>
                  <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                    {selectedProfile.pnp?.avgScore !== null &&
                    selectedProfile.pnp?.avgScore !== undefined
                      ? selectedProfile.pnp.avgScore.toFixed(1)
                      : '—'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {selectedProfile.pnp
                      ? `Lulus ${selectedProfile.pnp.passCount}/${selectedProfile.pnp.filledMonthsCount} bln (${selectedProfile.pnp.passRate?.toFixed(0) ?? 0}%)`
                      : 'Belum ada data PNP'}
                  </p>
                </div>
                {selectedProfile.pnp && (
                  <button
                    type="button"
                    onClick={() => jumpToTarget('pnp-list')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline w-fit"
                  >
                    <span>Detail PNP</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* 3. Saldo Sisa Cuti */}
              <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/55 border border-slate-200/80 dark:border-slate-700/70 flex flex-col justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Sisa Cuti
                  </span>
                  <p
                    className={`text-xl font-bold tabular-nums mt-1 ${
                      selectedProfile.cuti?.status === 'habis'
                        ? 'text-rose-600 dark:text-rose-400'
                        : selectedProfile.cuti?.status === 'menipis'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {selectedProfile.cuti
                      ? `${selectedProfile.cuti.sisaTotal} hari`
                      : '—'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {selectedProfile.cuti
                      ? `Jatah ${selectedProfile.cuti.jatahTotal} · Pakai ${selectedProfile.cuti.terpakaiTotal} · Status: ${
                          selectedProfile.cuti.status === 'habis'
                            ? 'Habis'
                            : selectedProfile.cuti.status === 'menipis'
                              ? 'Menipis'
                              : 'Tersedia'
                        }`
                      : 'Belum ada data cuti'}
                  </p>
                </div>
                {selectedProfile.cuti && (
                  <button
                    type="button"
                    onClick={() => jumpToTarget('sisa-cuti')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline w-fit"
                  >
                    <span>Detail Cuti</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* 4. Tingkat Kehadiran */}
              <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/55 border border-slate-200/80 dark:border-slate-700/70 flex flex-col justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Tingkat Kehadiran
                  </span>
                  <p className="text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100 mt-1">
                    {selectedProfile.absen
                      ? `${selectedProfile.absen.summary.attendanceRatePct.toFixed(1)}%`
                      : '—'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {selectedProfile.absen
                      ? `HK ${selectedProfile.absen.summary.hkRealisasi}/${selectedProfile.absen.summary.hkRoster} · WIO ${selectedProfile.absen.summary.wio}`
                      : 'Belum ada data absen'}
                  </p>
                </div>
                {selectedProfile.absen && (
                  <button
                    type="button"
                    onClick={() => jumpToTarget('rekap-absen')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline w-fit"
                  >
                    <span>Detail Absen</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* 5. Tudin/Tusift & CCM */}
              <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/55 border border-slate-200/80 dark:border-slate-700/70 flex flex-col justify-between gap-2 col-span-2 sm:col-span-1">
                <div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Tudin/Tusift &amp; CCM
                  </span>
                  <p
                    className={`text-sm font-bold mt-1.5 ${
                      selectedProfile.hasTudinViolation
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {selectedProfile.tudin
                      ? selectedProfile.hasTudinViolation
                        ? `Melebihi Batas (${selectedProfile.tudin.summary.violationMonths.length} bln)`
                        : `Aman (${selectedProfile.tudin.summary.cumulative.totalAll}x total)`
                      : 'Tudin: —'}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {selectedProfile.ccm
                      ? `CCM: ${selectedProfile.ccm.summary.totalDocuments} PDF (${selectedProfile.ccm.summary.pendingCases} blm verif)`
                      : 'CCM: Tidak ada arsip'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {selectedProfile.tudin && (
                    <button
                      type="button"
                      onClick={() => jumpToTarget('tudin-tushift')}
                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline"
                    >
                      <span>Tudin</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                  {selectedProfile.ccm && (
                    <button
                      type="button"
                      onClick={() => jumpToTarget('ccm-drive')}
                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline"
                    >
                      <span>CCM</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Section 1: KPI & Evaluasi PNP */}
            {(selectedProfile.agentKpi ||
              selectedProfile.divisionKpi ||
              selectedProfile.pnp) && (
              <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award
                      className="h-4 w-4 text-blue-600 dark:text-sky-400"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Ringkasan Performa KPI &amp; Evaluasi PNP
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* KPI Detail */}
                  {(selectedProfile.agentKpi || selectedProfile.divisionKpi) && (
                    <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200/75 dark:border-slate-700/70 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {selectedProfile.agentKpi
                            ? 'Metrik KPI Agent Detail (YTD)'
                            : `KPI ${selectedProfile.divisionKpi?.label}`}
                        </span>
                        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {selectedProfile.agentKpi?.ket ||
                            `Rank #${selectedProfile.agentKpi?.rank ?? selectedProfile.divisionKpi?.record.rank ?? '—'}`}
                        </span>
                      </div>

                      {selectedProfile.agentKpi ? (
                        <>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs tabular-nums">
                            <div>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                                Avg Consume
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {selectedProfile.agentKpi.avgConsumeYtdRaw || '—'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                                KPI Indicator
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {selectedProfile.agentKpi.kpiIndicatorRaw || '—'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                                Competence
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {selectedProfile.agentKpi.competenceRaw || '—'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                                Hasil YTD
                              </span>
                              <span className="font-bold text-blue-700 dark:text-sky-300">
                                {selectedProfile.agentKpi.hasilYtdRaw || '—'}
                              </span>
                            </div>
                          </div>

                          {/* Monthly KPI strip */}
                          <div className="flex items-center gap-1.5 flex-wrap pt-1">
                            {Object.values(selectedProfile.agentKpi.months)
                              .filter((m) => m.hasData)
                              .map((m) => (
                                <div
                                  key={m.bulan}
                                  className="px-2 py-1 rounded-md bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/70 text-[11px] tabular-nums"
                                >
                                  <span className="text-slate-400 dark:text-slate-500 mr-1">
                                    {m.bulan.slice(0, 3)}
                                  </span>
                                  <strong className="text-slate-800 dark:text-slate-100">
                                    {m.totalRaw || '—'}
                                  </strong>
                                </div>
                              ))}
                          </div>
                        </>
                      ) : selectedProfile.divisionKpi ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {Object.values(selectedProfile.divisionKpi.record.months)
                            .filter((m) => m.hasData)
                            .map((m) => (
                              <div
                                key={m.bulan}
                                className="px-2 py-1 rounded-md bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/70 text-[11px] tabular-nums"
                              >
                                <span className="text-slate-400 dark:text-slate-500 mr-1">
                                  {m.bulan.slice(0, 3)}
                                </span>
                                <strong className="text-slate-800 dark:text-slate-100">
                                  {m.totalRaw || '—'}
                                </strong>
                              </div>
                            ))}
                        </div>
                      ) : null}
                    </div>
                  )}

                  {/* PNP Detail */}
                  {selectedProfile.pnp && (
                    <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200/75 dark:border-slate-700/70 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Riwayat Nilai PNP Bulanan
                        </span>
                        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          Rata-rata{' '}
                          <strong className="text-slate-800 dark:text-slate-100">
                            {selectedProfile.pnp.avgScore?.toFixed(1) ?? '—'}
                          </strong>{' '}
                          · Lulus {selectedProfile.pnp.passCount}/
                          {selectedProfile.pnp.filledMonthsCount}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {Object.values(selectedProfile.pnp.months)
                          .filter((m) => m.hasData)
                          .map((m) => {
                            const val = m.scoreVal ?? m.nilaiVal;
                            const passed = val !== null && val >= 80;
                            return (
                              <div
                                key={m.bulan}
                                className={`px-2 py-1 rounded-md border text-[11px] tabular-nums ${
                                  passed
                                    ? 'bg-emerald-50/85 dark:bg-emerald-500/15 border-emerald-200/80 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-200'
                                    : 'bg-amber-50/85 dark:bg-amber-500/15 border-amber-200/80 dark:border-amber-500/35 text-amber-800 dark:text-amber-200'
                                }`}
                              >
                                <span className="opacity-75 mr-1">
                                  {m.bulan.slice(0, 3)}
                                </span>
                                <strong>{m.scoreRaw || m.nilaiRaw || '—'}</strong>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Section 2: Kehadiran, Jadwal REAL 1-Akhir Bulan & Log Tidak Hadir */}
            {selectedProfile.absen && (
              <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarDays
                      className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Absensi &amp; Jadwal Kehadiran Harian (Sheet REAL)
                    </h3>
                  </div>

                  {Object.keys(selectedProfile.absen.realByMonth).length > 0 && (
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="agent-profile-real-month"
                        className="text-xs text-slate-500 dark:text-slate-400"
                      >
                        Bulan Jadwal REAL:
                      </label>
                      <select
                        id="agent-profile-real-month"
                        value={selectedRealMonth ?? ''}
                        onChange={(e) => setSelectedRealMonth(e.target.value)}
                        className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100"
                      >
                        {Object.keys(selectedProfile.absen.realByMonth).map(
                          (m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  )}
                </div>

                {/* Attendance Aggregates */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200/75 dark:border-slate-700/70 text-xs tabular-nums">
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                      HK Real / Roster
                    </span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {selectedProfile.absen.summary.hkRealisasi} /{' '}
                      {selectedProfile.absen.summary.hkRoster}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                      Produktivitas
                    </span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {selectedProfile.absen.summary.prodRealisasi} /{' '}
                      {selectedProfile.absen.summary.prodRoster}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                      Cuti / CTF
                    </span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {selectedProfile.absen.summary.cuti} /{' '}
                      {selectedProfile.absen.summary.ctf}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                      Cudak / Opname
                    </span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {selectedProfile.absen.summary.cudak} /{' '}
                      {selectedProfile.absen.summary.opname}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                      CM / Alpha
                    </span>
                    <strong
                      className={
                        selectedProfile.absen.summary.alpha > 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }
                    >
                      {selectedProfile.absen.summary.cm} /{' '}
                      {selectedProfile.absen.summary.alpha}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                      WIO / Shift Allow
                    </span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {selectedProfile.absen.summary.wio} /{' '}
                      {selectedProfile.absen.summary.shiftAllowance}
                    </strong>
                  </div>
                </div>

                {/* Mini Daily Shift Grid from Sheet REAL */}
                {selectedRealMonth &&
                  selectedProfile.absen.realByMonth[selectedRealMonth] && (
                    <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200/75 dark:border-slate-700/70 space-y-2">
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                        Jadwal Harian Tanggal 1–
                        {
                          selectedProfile.absen.realByMonth[selectedRealMonth]
                            .dailyCodes.length
                        }{' '}
                        ({selectedRealMonth})
                      </p>
                      <div className="grid grid-cols-[repeat(auto-fill,minmax(46px,1fr))] gap-1.5">
                        {selectedProfile.absen.realByMonth[
                          selectedRealMonth
                        ].dailyCodes.map((code, i) => {
                          const hdr =
                            selectedProfile.absen?.realByMonth[
                              selectedRealMonth
                            ]?.dayHeaders[i];
                          const dayNum = hdr?.day ?? i + 1;
                          const dayName = hdr?.dayName ?? '';
                          return (
                            <div
                              key={dayNum}
                              title={`Tgl ${dayNum}${dayName ? ` (${dayName})` : ''}: ${code || 'Kosong'}`}
                              className={`p-1.5 rounded-md border text-center tabular-nums ${getRealShiftCodeStyle(
                                code
                              )}`}
                            >
                              <span className="block text-[9px] opacity-75 leading-none">
                                {dayNum}
                              </span>
                              <span className="block text-[11px] font-bold mt-0.5 leading-tight truncate">
                                {code || '—'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* Recent Tidak Hadir Logs */}
                {selectedProfile.absen.tidakHadirLogs.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200/75 dark:border-slate-700/70 space-y-2">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      Riwayat Log Ketidakhadiran (
                      {selectedProfile.absen.tidakHadirLogs.length} entri)
                    </p>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto">
                      {selectedProfile.absen.tidakHadirLogs
                        .slice(0, 8)
                        .map((log) => (
                          <div
                            key={log.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs py-1.5 border-b last:border-b-0 border-slate-200/60 dark:border-slate-700/50"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
                                {log.tgl || log.month}
                              </span>
                              <span className="text-slate-400 mx-1.5">·</span>
                              <span className="font-medium text-amber-700 dark:text-amber-300">
                                {log.tidakHadir || log.kode || 'Tidak Hadir'}
                              </span>
                              {log.reason && (
                                <span className="text-slate-500 dark:text-slate-400 ml-1.5">
                                  — {log.reason}
                                </span>
                              )}
                            </div>
                            {log.status && (
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                                {log.status}
                              </span>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Section 3: Status Kuota Cuti & Tudin/Tusift */}
            {(selectedProfile.cuti || selectedProfile.tudin) && (
              <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Repeat
                    className="h-4 w-4 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Kuota Cuti &amp; Monitoring Tudin / Tusift
                  </h3>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Cuti Card */}
                  {selectedProfile.cuti && (
                    <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200/75 dark:border-slate-700/70 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          Rincian Kuota &amp; Masa Kontrak Cuti
                        </span>
                        <span
                          className={`font-semibold ${
                            selectedProfile.cuti.status === 'habis'
                              ? 'text-rose-600 dark:text-rose-400'
                              : selectedProfile.cuti.status === 'menipis'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          Sisa {selectedProfile.cuti.sisaTotal} hari
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300 tabular-nums">
                        <div>
                          Jan–Feb: Pakai{' '}
                          <strong>{selectedProfile.cuti.janFebTerpakai}</strong> / Sisa{' '}
                          <strong>{selectedProfile.cuti.janFebSisa}</strong>
                        </div>
                        <div>
                          Mar–Sep: Pakai{' '}
                          <strong>{selectedProfile.cuti.marSepTerpakai}</strong> / Sisa{' '}
                          <strong>{selectedProfile.cuti.marSepSisa}</strong>
                        </div>
                        <div>
                          Total Cudak:{' '}
                          <strong>{selectedProfile.cuti.totalCudak} hr</strong>
                        </div>
                        <div>
                          Terakhir Cuti:{' '}
                          <strong>
                            {selectedProfile.cuti.terakhirCuti || '—'}
                          </strong>
                        </div>
                        <div>
                          Awal Kontrak:{' '}
                          <strong>
                            {selectedProfile.cuti.awalKontrak || '—'}
                          </strong>
                        </div>
                        <div>
                          Akhir Kontrak:{' '}
                          <strong>
                            {selectedProfile.cuti.akhirKontrak || '—'}
                          </strong>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tudin/Tusift Card */}
                  {selectedProfile.tudin && (
                    <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200/75 dark:border-slate-700/70 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          Rekap Tudin &amp; Tusift (Batas Maks 2x / Kategori / Bln)
                        </span>
                        {selectedProfile.tudin.summary.hasMonthlyViolation ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Melebihi Batas</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Aman (≤2x/bln)</span>
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 tabular-nums">
                        {(
                          [
                            [
                              'Tudin Mengajukan',
                              selectedProfile.tudin.summary.cumulative
                                .tudinMengajukan,
                            ],
                            [
                              'Tudin Diajukan',
                              selectedProfile.tudin.summary.cumulative
                                .tudinDiajukan,
                            ],
                            [
                              'Tusift Mengajukan',
                              selectedProfile.tudin.summary.cumulative
                                .tusiftMengajukan,
                            ],
                            [
                              'Tusift Diajukan',
                              selectedProfile.tudin.summary.cumulative
                                .tusiftDiajukan,
                            ],
                          ] as [string, number][]
                        ).map(([label, val]) => (
                          <div
                            key={label}
                            className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700/70"
                          >
                            <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {label}
                            </span>
                            <strong className="text-sm text-slate-900 dark:text-slate-100">
                              {val}x
                            </strong>
                          </div>
                        ))}
                      </div>

                      {selectedProfile.tudin.summary.violationMonths.length > 0 && (
                        <div className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50/85 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/35 rounded-lg p-2.5">
                          <strong>Pelanggaran Bulanan (&gt;2x):</strong>{' '}
                          {selectedProfile.tudin.summary.violationMonths
                            .map(
                              (v) =>
                                `${v.month} (${v.categories
                                  .map((c) => TUDIN_TUSIF_CATEGORY_LABELS[c])
                                  .join(', ')} · maks ${v.maxCount}x)`
                            )
                            .join(' · ')}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Section 4: Arsip PDF CCM (Konseling & Verifikasi) */}
            {selectedProfile.ccm && (
              <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FolderOpen
                      className="h-4 w-4 text-rose-600 dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Arsip PDF CCM — Konseling &amp; Verifikasi (
                      {selectedProfile.ccm.summary.totalDocuments} file)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToTarget('ccm-drive')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline"
                  >
                    <span>Buka Dashboard CCM</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-2">
                  {selectedProfile.ccm.cases.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200/75 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {c.monthLabel} · {c.stage}
                          </span>
                          <span
                            className={`text-[11px] font-semibold ${
                              c.status === 'lengkap'
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : c.status === 'belum-verifikasi'
                                  ? 'text-amber-700 dark:text-amber-300'
                                  : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            ·{' '}
                            {c.status === 'lengkap'
                              ? 'Lengkap (Konseling & Verifikasi)'
                              : c.status === 'belum-verifikasi'
                                ? 'Belum Verifikasi'
                                : 'Tanpa File Konseling'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {c.konselingDoc
                            ? `Konseling: ${c.konselingDoc.fileName}`
                            : 'Konseling: —'}{' '}
                          {' · '}
                          {c.verifikasiDoc
                            ? `Verifikasi: ${c.verifikasiDoc.fileName}`
                            : 'Verifikasi: Belum tersedia'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {c.konselingDoc && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewPdfDoc({
                                title: `Konseling (${c.monthLabel}) · ${c.konselingDoc!.fileName}`,
                                previewUrl: c.konselingDoc!.previewUrl,
                                fileUrl: c.konselingDoc!.fileUrl,
                              })
                            }
                            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700"
                          >
                            <FileText className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                            <span>PDF Konseling</span>
                          </button>
                        )}
                        {c.verifikasiDoc && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewPdfDoc({
                                title: `Verifikasi (${c.monthLabel}) · ${c.verifikasiDoc!.fileName}`,
                                previewUrl: c.verifikasiDoc!.previewUrl,
                                fileUrl: c.verifikasiDoc!.fileUrl,
                              })
                            }
                            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            <span>PDF Verifikasi</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Section 5: Kelengkapan Berkas SDM */}
            {selectedProfile.sdm && (
              <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserCheck
                      className="h-4 w-4 text-indigo-600 dark:text-indigo-400"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Kelengkapan Berkas SDM (FORMAT CREATE NIK)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToTarget('kelengkapan-sdm')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline"
                  >
                    <span>Detail SDM</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200/75 dark:border-slate-700/70 space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        Kelengkapan Kolom Wajib
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100 tabular-nums">
                        {selectedProfile.sdm.completenessPct}% (
                        {selectedProfile.sdm.filledMandatoryCount}/
                        {selectedProfile.sdm.totalMandatoryCount})
                      </strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        Kontak &amp; Email
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100 truncate block">
                        {selectedProfile.sdm.noHp || '—'} ·{' '}
                        {selectedProfile.sdm.email || '—'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                        Pendidikan &amp; Bank
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100 truncate block">
                        {selectedProfile.sdm.levelPendidikan || '—'}
                        {selectedProfile.sdm.jurusan
                          ? ` (${selectedProfile.sdm.jurusan})`
                          : ''}
                        {selectedProfile.sdm.bankName
                          ? ` · ${selectedProfile.sdm.bankName}`
                          : ''}
                      </strong>
                    </div>
                  </div>

                  {selectedProfile.sdm.missingFields.length > 0 && (
                    <div className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50/85 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/35 rounded-lg p-2.5">
                      <strong>Kolom belum lengkap:</strong>{' '}
                      {selectedProfile.sdm.missingFields
                        .map((k) => SDM_MANDATORY_FIELD_LABELS[k])
                        .join(', ')}
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
