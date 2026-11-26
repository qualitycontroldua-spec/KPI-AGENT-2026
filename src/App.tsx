import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Menu,
  Pencil,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { DEFAULT_KPI_CSV } from './data/defaultKpiCsv';
import {
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  findDivisionAndSubmenu,
} from './data/divisionsConfig';
import {
  DASHBOARD_TEXTS_STORAGE_KEY,
  DashboardTextConfig,
  createDefaultDashboardTextConfig,
  mergeDashboardTextConfig,
} from './data/dashboardTextConfig';
import { MONTHS_ORDER, PublicSheetSource, RawKpiRow } from './types/kpi';
import { buildDashboardSummary, parseKpiCsv } from './utils/kpiParser';
import {
  DEFAULT_PUBLIC_SHEET_URL,
  fetchPublicSheetCsv,
} from './services/googleSheets';
import { EditableText } from './components/EditableText';
import { AppView, NavTab, Sidebar } from './components/Sidebar';
import { DivisionHubView } from './components/DivisionHubView';
import { SubmenuWorkspaceView } from './components/SubmenuWorkspaceView';
import { KpiSummaryStrip } from './components/KpiSummaryStrip';
import { TrendChartCard } from './components/TrendChartCard';
import { MonthlyMatrixTable } from './components/MonthlyMatrixTable';
import { ParameterAnalysisView } from './components/ParameterAnalysisView';

const SUBMENU_LINKS_STORAGE_KEY = 'qc2_submenu_links_v1';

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

function loadSavedLinks(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(SUBMENU_LINKS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, string>;
    }
  } catch {
    // Ignore localStorage parse errors
  }
  return {};
}

function loadSavedTexts(): DashboardTextConfig {
  try {
    const raw = window.localStorage.getItem(DASHBOARD_TEXTS_STORAGE_KEY);
    if (!raw) return createDefaultDashboardTextConfig();
    return mergeDashboardTextConfig(JSON.parse(raw));
  } catch {
    return createDefaultDashboardTextConfig();
  }
}

export default function App() {
  const defaultRows = useMemo(() => parseKpiCsv(DEFAULT_KPI_CSV).rows, []);
  const [rows, setRows] = useState<RawKpiRow[]>(defaultRows);
  const [publicSource, setPublicSource] = useState<PublicSheetSource | null>(null);
  const [syncingSheet, setSyncingSheet] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('hub');
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [activeSubmenu, setActiveSubmenu] = useState<{
    divisionId: DivisionId;
    submenuId: string;
  } | null>(null);
  const [expandedDivisions, setExpandedDivisions] = useState<
    Record<DivisionId, boolean>
  >({
    supervisor: false,
    'team-leader': true,
    support: false,
    qad: false,
  });
  const [savedLinks, setSavedLinks] = useState<Record<string, string>>(() =>
    loadSavedLinks()
  );
  const [texts, setTexts] = useState<DashboardTextConfig>(() => loadSavedTexts());
  const [isEditMode, setIsEditMode] = useState(false);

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

  const resolvedSubmenu = useMemo(() => {
    if (!activeSubmenu) return null;
    return findDivisionAndSubmenu(
      activeSubmenu.divisionId,
      activeSubmenu.submenuId
    );
  }, [activeSubmenu]);

  const persistTexts = useCallback((next: DashboardTextConfig) => {
    setTexts(next);
    try {
      window.localStorage.setItem(
        DASHBOARD_TEXTS_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore localStorage quota errors
    }
  }, []);

  const handleUpdateText = useCallback(
    <K extends keyof DashboardTextConfig>(
      key: K,
      value: DashboardTextConfig[K]
    ) => {
      setTexts((prev) => {
        const next = { ...prev, [key]: value };
        try {
          window.localStorage.setItem(
            DASHBOARD_TEXTS_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage error
        }
        return next;
      });
    },
    []
  );

  const handleUpdateDivisionName = useCallback(
    (divisionId: DivisionId, name: string) => {
      setTexts((prev) => {
        const next: DashboardTextConfig = {
          ...prev,
          divisionNames: {
            ...prev.divisionNames,
            [divisionId]: name,
          },
        };
        try {
          window.localStorage.setItem(
            DASHBOARD_TEXTS_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage error
        }
        return next;
      });
    },
    []
  );

  const handleUpdateSubmenuLabel = useCallback(
    (submenuId: string, label: string) => {
      setTexts((prev) => {
        const next: DashboardTextConfig = {
          ...prev,
          submenuLabels: {
            ...prev.submenuLabels,
            [submenuId]: label,
          },
        };
        try {
          window.localStorage.setItem(
            DASHBOARD_TEXTS_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage error
        }
        return next;
      });
    },
    []
  );

  const handleUpdateSubmenuDescription = useCallback(
    (submenuId: string, description: string) => {
      setTexts((prev) => {
        const next: DashboardTextConfig = {
          ...prev,
          submenuDescriptions: {
            ...prev.submenuDescriptions,
            [submenuId]: description,
          },
        };
        try {
          window.localStorage.setItem(
            DASHBOARD_TEXTS_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage error
        }
        return next;
      });
    },
    []
  );

  const handleUpdateParameterLabel = useCallback(
    (parameterKey: string, label: string) => {
      setTexts((prev) => {
        const next: DashboardTextConfig = {
          ...prev,
          parameterLabels: {
            ...prev.parameterLabels,
            [parameterKey]: label,
          },
        };
        try {
          window.localStorage.setItem(
            DASHBOARD_TEXTS_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage error
        }
        return next;
      });
    },
    []
  );

  const handleResetAllTexts = useCallback(() => {
    const defaults = createDefaultDashboardTextConfig();
    persistTexts(defaults);
    setToastMessage('Semua teks dashboard dikembalikan ke pengaturan awal.');
  }, [persistTexts]);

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

  const persistLinks = useCallback((next: Record<string, string>) => {
    setSavedLinks(next);
    try {
      window.localStorage.setItem(
        SUBMENU_LINKS_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const handleSaveSubmenuUrl = useCallback(
    (submenuId: string, url: string) => {
      persistLinks({ ...savedLinks, [submenuId]: url });
      setToastMessage('Link sub-menu berhasil disimpan di browser ini.');
    },
    [persistLinks, savedLinks]
  );

  const handleRemoveSubmenuUrl = useCallback(
    (submenuId: string) => {
      const next = { ...savedLinks };
      delete next[submenuId];
      persistLinks(next);
      setToastMessage('Link sub-menu dihapus.');
    },
    [persistLinks, savedLinks]
  );

  const handleToggleDivision = useCallback((divisionId: DivisionId) => {
    setExpandedDivisions((prev) => ({
      ...prev,
      [divisionId]: !prev[divisionId],
    }));
  }, []);

  const handleExpandAllDivisions = useCallback(() => {
    setExpandedDivisions({
      supervisor: true,
      'team-leader': true,
      support: true,
      qad: true,
    });
  }, []);

  const handleCollapseAllDivisions = useCallback(() => {
    setExpandedDivisions({
      supervisor: false,
      'team-leader': false,
      support: false,
      qad: false,
    });
  }, []);

  const handleSelectSubmenu = useCallback(
    (division: DivisionConfig, item: SubmenuItem) => {
      if (item.kind === 'kpi-agent') {
        setActiveView('kpi-agent');
        setActiveTab('overview');
        return;
      }
      setActiveSubmenu({ divisionId: division.id, submenuId: item.id });
      setActiveView('submenu');
    },
    []
  );

  const handleOpenKpiAgent = useCallback(() => {
    setActiveView('kpi-agent');
    setActiveTab('overview');
  }, []);

  const handleSelectKpiTab = useCallback((tab: NavTab) => {
    setActiveView('kpi-agent');
    setActiveTab(tab);
  }, []);

  const handleSelectDivisionFromSidebar = useCallback(
    (divisionId: DivisionId) => {
      setActiveView('hub');
      setExpandedDivisions((prev) => ({
        ...prev,
        [divisionId]: true,
      }));
      window.setTimeout(() => {
        document
          .getElementById(`division-card-${divisionId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    },
    []
  );

  const breadcrumbPrefix =
    activeView === 'hub'
      ? texts.brandTitle
      : activeView === 'kpi-agent'
        ? texts.divisionNames['team-leader']
        : resolvedSubmenu
          ? texts.divisionNames[resolvedSubmenu.division.id]
          : 'Divisi';

  const breadcrumbTitle =
    activeView === 'hub'
      ? texts.hubBreadcrumbTitle
      : activeView === 'kpi-agent'
        ? `${texts.kpiBreadcrumbName} · ${
            activeTab === 'overview'
              ? texts.kpiOverviewTabLabel
              : texts.kpiParametersTabLabel
          }`
        : resolvedSubmenu
          ? texts.submenuLabels[resolvedSubmenu.item.id] ??
            resolvedSubmenu.item.label
          : 'Sub-Menu';

  const activeDivisionId: DivisionId | null =
    activeView === 'kpi-agent'
      ? 'team-leader'
      : activeView === 'submenu'
        ? activeSubmenu?.divisionId ?? null
        : null;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        activeKpiTab={activeTab}
        activeDivisionId={activeDivisionId}
        onSelectHub={() => setActiveView('hub')}
        onSelectKpiTab={handleSelectKpiTab}
        onSelectDivision={handleSelectDivisionFromSidebar}
        summary={summary}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        publicSource={publicSource}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateText={handleUpdateText}
        onUpdateDivisionName={handleUpdateDivisionName}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Clean breadcrumb on left + edit texts, hub back & live refresh controls on right */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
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
                {breadcrumbPrefix}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              {activeView === 'hub' && isEditMode ? (
                <EditableText
                  as="h1"
                  value={texts.hubBreadcrumbTitle}
                  onChange={(v) => handleUpdateText('hubBreadcrumbTitle', v)}
                  isEditing={true}
                  className="font-semibold text-slate-900"
                  ariaLabel="Edit judul bar atas Dashboard Utama"
                />
              ) : activeView === 'kpi-agent' && isEditMode ? (
                <EditableText
                  as="h1"
                  value={texts.kpiBreadcrumbName}
                  onChange={(v) => handleUpdateText('kpiBreadcrumbName', v)}
                  isEditing={true}
                  className="font-semibold text-slate-900"
                  ariaLabel="Edit judul bar atas KPI Agent 2026"
                />
              ) : (
                <h1 className="font-semibold text-slate-900 truncate">
                  {breadcrumbTitle}
                </h1>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeView !== 'hub' && (
              <button
                type="button"
                onClick={() => setActiveView('hub')}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{texts.hubBreadcrumbTitle}</span>
                <span className="sm:hidden">Utama</span>
              </button>
            )}

            <button
              type="button"
              aria-pressed={isEditMode}
              onClick={() => setIsEditMode((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isEditMode
                  ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isEditMode ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isEditMode ? 'Selesai Edit' : 'Edit Teks'}</span>
            </button>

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
              <span className="hidden sm:inline">
                {syncingSheet ? 'Memuat...' : 'Muat Ulang'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1320px] w-full mx-auto space-y-6">
          {isEditMode && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-blue-950 space-y-0.5">
                <p className="font-semibold">Mode Edit Teks Aktif</p>
                <p className="text-blue-800">
                  Klik teks bertanda garis putus-putus di dashboard atau sidebar untuk mengubahnya secara manual. Semua perubahan tersimpan otomatis.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleResetAllTexts}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-blue-300 bg-white text-xs font-medium text-blue-800 hover:bg-blue-100/60 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Default</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditMode(false)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Selesai</span>
                </button>
              </div>
            </div>
          )}

          {activeView === 'hub' && (
            <DivisionHubView
              expandedDivisions={expandedDivisions}
              onToggleDivision={handleToggleDivision}
              onExpandAll={handleExpandAllDivisions}
              onCollapseAll={handleCollapseAllDivisions}
              onSelectSubmenu={handleSelectSubmenu}
              onOpenKpiAgent={handleOpenKpiAgent}
              kpiSummary={summary}
              savedLinks={savedLinks}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateText={handleUpdateText}
              onUpdateDivisionName={handleUpdateDivisionName}
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
            />
          )}

          {activeView === 'submenu' && resolvedSubmenu && (
            <SubmenuWorkspaceView
              division={resolvedSubmenu.division}
              item={resolvedSubmenu.item}
              savedUrl={savedLinks[resolvedSubmenu.item.id] ?? ''}
              onSaveUrl={handleSaveSubmenuUrl}
              onRemoveUrl={handleRemoveSubmenuUrl}
              onBackToHub={() => setActiveView('hub')}
              onOpenKpiAgent={handleOpenKpiAgent}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateText={handleUpdateText}
              onUpdateDivisionName={handleUpdateDivisionName}
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
              onUpdateSubmenuDescription={handleUpdateSubmenuDescription}
              onUpdateParameterLabel={handleUpdateParameterLabel}
            />
          )}

          {activeView === 'kpi-agent' && (
            <>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
                {isEditMode ? (
                  <>
                    <div
                      onClick={() => setActiveTab('overview')}
                      className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                        activeTab === 'overview'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600'
                      }`}
                    >
                      <EditableText
                        value={texts.kpiOverviewTabLabel}
                        onChange={(v) =>
                          handleUpdateText('kpiOverviewTabLabel', v)
                        }
                        isEditing={true}
                        ariaLabel="Edit nama tab Ringkasan"
                      />
                    </div>
                    <div
                      onClick={() => setActiveTab('parameters')}
                      className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                        activeTab === 'parameters'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600'
                      }`}
                    >
                      <EditableText
                        value={texts.kpiParametersTabLabel}
                        onChange={(v) =>
                          handleUpdateText('kpiParametersTabLabel', v)
                        }
                        isEditing={true}
                        ariaLabel="Edit nama tab Analisis Parameter"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveTab('overview')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        activeTab === 'overview'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {texts.kpiOverviewTabLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('parameters')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        activeTab === 'parameters'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {texts.kpiParametersTabLabel}
                    </button>
                  </>
                )}
              </div>

              {activeTab === 'overview' && (
                <>
                  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      {selectedMonth === 'ALL' ? (
                        <EditableText
                          as="h2"
                          value={texts.kpiSectionTitle}
                          onChange={(v) => handleUpdateText('kpiSectionTitle', v)}
                          isEditing={isEditMode}
                          className="text-xl font-bold tracking-tight text-slate-900"
                          ariaLabel="Edit judul performa KPI Agent 2026"
                        />
                      ) : (
                        <h2 className="text-xl font-bold tracking-tight text-slate-900 flex flex-wrap items-center gap-1.5">
                          <EditableText
                            value={texts.kpiMonthTitlePrefix}
                            onChange={(v) =>
                              handleUpdateText('kpiMonthTitlePrefix', v)
                            }
                            isEditing={isEditMode}
                            ariaLabel="Edit awalan judul rincian bulan"
                          />
                          <span>{selectedMonth} 2026</span>
                        </h2>
                      )}
                      <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                        {summary.overallComplianceRate !== null
                          ? `${summary.overallComplianceRate}% tingkat kepatuhan (${summary.metRows}/${summary.filledRows} target tercapai)`
                          : 'Belum ada data terisi'}{' '}
                        · {summary.pendingRows} entri menunggu input
                        {publicSource
                          ? ` · Live Google Sheets (${publicSource.lastSyncedAt})`
                          : ''}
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
                    parameterLabels={texts.parameterLabels}
                    isEditMode={isEditMode}
                    onUpdateParameterLabel={handleUpdateParameterLabel}
                  />

                  <TrendChartCard
                    monthlyPivot={summary.monthlyPivot}
                    parameterStats={summary.parameterStats}
                    activeParameter={activeParameter}
                    onSelectParameter={setActiveParameter}
                    selectedMonth={selectedMonth}
                    onSelectMonth={setSelectedMonth}
                    texts={texts}
                    isEditMode={isEditMode}
                    onUpdateText={handleUpdateText}
                    onUpdateParameterLabel={handleUpdateParameterLabel}
                  />

                  <MonthlyMatrixTable
                    monthlyPivot={summary.monthlyPivot}
                    selectedMonth={selectedMonth}
                    onSelectMonth={setSelectedMonth}
                    texts={texts}
                    isEditMode={isEditMode}
                    onUpdateText={handleUpdateText}
                    onUpdateParameterLabel={handleUpdateParameterLabel}
                  />
                </>
              )}

              {activeTab === 'parameters' && (
                <ParameterAnalysisView
                  parameterStats={summary.parameterStats}
                  monthlyPivot={summary.monthlyPivot}
                  activeParameter={activeParameter}
                  onSelectParameter={setActiveParameter}
                  texts={texts}
                  isEditMode={isEditMode}
                  onUpdateText={handleUpdateText}
                  onUpdateParameterLabel={handleUpdateParameterLabel}
                />
              )}
            </>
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
