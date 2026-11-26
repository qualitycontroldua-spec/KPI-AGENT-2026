import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, RefreshCw } from 'lucide-react';
import { DEFAULT_KPI_CSV } from './data/defaultKpiCsv';
import { MONTHS_ORDER, PublicSheetSource, RawKpiRow } from './types/kpi';
import { buildDashboardSummary, parseKpiCsv } from './utils/kpiParser';
import {
  DEFAULT_PUBLIC_SHEET_URL,
  fetchPublicSheetCsv,
} from './services/googleSheets';
import { NavTab, Sidebar } from './components/Sidebar';
import { KpiSummaryStrip } from './components/KpiSummaryStrip';
import { TrendChartCard } from './components/TrendChartCard';
import { MonthlyMatrixTable } from './components/MonthlyMatrixTable';
import { ParameterAnalysisView } from './components/ParameterAnalysisView';

const TAB_TITLES: Record<NavTab, string> = {
  overview: 'Ringkasan Eksekutif',
  parameters: 'Analisis Parameter',
};

function getInitialSheetInput(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('sheet');
    if (fromQuery && fromQuery.trim()) {
      return fromQuery.trim();
    }
  } catch {
    // Ignore query read errors
  }
  return DEFAULT_PUBLIC_SHEET_URL;
}

export default function App() {
  const defaultRows = useMemo(() => parseKpiCsv(DEFAULT_KPI_CSV).rows, []);
  const [rows, setRows] = useState<RawKpiRow[]>(defaultRows);
  const [publicSource, setPublicSource] = useState<PublicSheetSource | null>(null);
  const [syncingSheet, setSyncingSheet] = useState(false);

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [activeParameter, setActiveParameter] = useState<string>('CONSUME ORDER');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeInputRef = useRef<string>(getInitialSheetInput());
  const lastFetchedAtMsRef = useRef<number>(0);

  const summary = useMemo(() => buildDashboardSummary(rows), [rows]);

  const selectedMonthRow = useMemo(() => {
    if (selectedMonth === 'ALL') return null;
    return summary.monthlyPivot.find((m) => m.bulan === selectedMonth) ?? null;
  }, [summary.monthlyPivot, selectedMonth]);

  const loadFromPublicSheet = useCallback(
    async (input: string, showFeedbackToast: boolean) => {
      const trimmed = input.trim();
      if (!trimmed) return;

      setSyncingSheet(true);
      try {
        const result = await fetchPublicSheetCsv(trimmed);
        setRows(result.rows);
        activeInputRef.current = trimmed;
        lastFetchedAtMsRef.current = Date.now();

        const nowTime = new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        });
        setPublicSource({
          originalInput: trimmed,
          csvUrl: result.csvUrl,
          lastSyncedAt: nowTime,
        });

        if (showFeedbackToast) {
          setToastMessage(
            `Data terbaru (${result.rows.length} baris) berhasil dimuat dari Google Sheets.`
          );
        }
      } catch (err) {
        if (showFeedbackToast) {
          setToastMessage(
            err instanceof Error
              ? err.message
              : 'Gagal memuat pembaruan dari Google Sheets.'
          );
        }
      } finally {
        setSyncingSheet(false);
      }
    },
    []
  );

  // Automatically load from the permanent Google Spreadsheet on initial page open
  useEffect(() => {
    loadFromPublicSheet(activeInputRef.current, false);
  }, [loadFromPublicSheet]);

  // Quietly refresh from Google Sheets when returning to this browser tab (min 5s cooldown)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastFetchedAtMsRef.current < 5000) return;
      loadFromPublicSheet(activeInputRef.current, false);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [loadFromPublicSheet]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        summary={summary}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        publicSource={publicSource}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Clean breadcrumb on left + live refresh control on right */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                Analytics
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-slate-900 truncate">
                {TAB_TITLES[activeTab]}
              </h1>
            </div>
          </div>

          <button
            type="button"
            disabled={syncingSheet}
            onClick={() => loadFromPublicSheet(activeInputRef.current, true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${syncingSheet ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{syncingSheet ? 'Memuat...' : 'Muat Ulang'}</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1320px] w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">
                    {selectedMonth === 'ALL'
                      ? 'Performa KPI Agent 2026 (Januari – Desember)'
                      : `Rincian KPI Bulan ${selectedMonth} 2026`}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    {summary.overallComplianceRate !== null
                      ? `${summary.overallComplianceRate}% tingkat kepatuhan (${summary.metRows}/${summary.filledRows} target tercapai)`
                      : 'Belum ada data terisi'}{' '}
                    · {summary.pendingRows} entri menunggu input
                    {publicSource ? ` · Live Google Sheets (${publicSource.lastSyncedAt})` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div>
                    <label htmlFor="overview-month-filter" className="sr-only">
                      Filter periode bulan
                    </label>
                    <select
                      id="overview-month-filter"
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="h-9 px-3 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:border-blue-600"
                    >
                      <option value="ALL">Semua Bulan (2026)</option>
                      {MONTHS_ORDER.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <KpiSummaryStrip
                parameterStats={summary.parameterStats}
                selectedMonthRow={selectedMonthRow}
                activeParameter={activeParameter}
                onSelectParameter={setActiveParameter}
              />

              <TrendChartCard
                monthlyPivot={summary.monthlyPivot}
                parameterStats={summary.parameterStats}
                activeParameter={activeParameter}
                onSelectParameter={setActiveParameter}
                selectedMonth={selectedMonth}
                onSelectMonth={setSelectedMonth}
              />

              <MonthlyMatrixTable
                monthlyPivot={summary.monthlyPivot}
                selectedMonth={selectedMonth}
                onSelectMonth={setSelectedMonth}
              />
            </>
          )}

          {activeTab === 'parameters' && (
            <ParameterAnalysisView
              parameterStats={summary.parameterStats}
              monthlyPivot={summary.monthlyPivot}
              activeParameter={activeParameter}
              onSelectParameter={setActiveParameter}
            />
          )}
        </main>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg max-w-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
