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
  ANALYTICS_MODULES,
  DivisionConfig,
  DivisionId,
  ModuleId,
  SubmenuItem,
  findDivisionAndSubmenu,
} from './data/divisionsConfig';
import {
  DASHBOARD_TEXTS_STORAGE_KEY,
  DashboardTextConfig,
  createDefaultDashboardTextConfig,
  mergeDashboardTextConfig,
} from './data/dashboardTextConfig';
import { PublicSheetSource, RawKpiRow } from './types/kpi';
import { buildDashboardSummary, parseKpiCsv } from './utils/kpiParser';
import {
  DEFAULT_GLOBAL_FILTERS,
  GlobalFilterState,
  filterMonthlyPivot,
} from './utils/globalFilterUtils';
import {
  DEFAULT_PUBLIC_SHEET_URL,
  fetchPublicSheetCsv,
} from './services/googleSheets';
import {
  AgentSheetDataset,
  fetchAgentSheetCsv,
} from './services/agentSheetParser';
import { AgentDashboardView } from './components/AgentDashboardView';
import { GlobalFilterBar } from './components/GlobalFilterBar';
import { KpiAgentDashboardView } from './components/KpiAgentDashboardView';
import { AppView, NavTab, Sidebar } from './components/Sidebar';
import { SubmenuWorkspaceView } from './components/SubmenuWorkspaceView';
import { OverviewDashboardPage } from './components/pages/OverviewDashboardPage';
import { ActivityDashboardPage } from './components/pages/ActivityDashboardPage';
import { PerformanceDashboardPage } from './components/pages/PerformanceDashboardPage';
import { AttendanceDashboardPage } from './components/pages/AttendanceDashboardPage';
import { DivisionHrDashboardPage } from './components/pages/DivisionHrDashboardPage';
import { ReportingDashboardPage } from './components/pages/ReportingDashboardPage';
import { SettingsDashboardPage } from './components/pages/SettingsDashboardPage';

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

  const [agentDataset, setAgentDataset] = useState<AgentSheetDataset | null>(null);
  const [loadingAgentSheet, setLoadingAgentSheet] = useState(false);
  const [agentSheetError, setAgentSheetError] = useState<string | null>(null);
  const [agentLastSyncedAt, setAgentLastSyncedAt] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<AppView>('overview');
  const [kpiAgentTab, setKpiAgentTab] = useState<NavTab>('overview');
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
  const [filters, setFilters] = useState<GlobalFilterState>(
    DEFAULT_GLOBAL_FILTERS
  );

  const [activeParameter, setActiveParameter] = useState<string>('CONSUME ORDER');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeInputRef = useRef<string>(getInitialSheetInput());
  const lastFetchedAtMsRef = useRef<number>(0);

  const summary = useMemo(() => buildDashboardSummary(rows), [rows]);

  const filteredPivot = useMemo(
    () => filterMonthlyPivot(summary.monthlyPivot, filters),
    [summary.monthlyPivot, filters]
  );

  const selectedMonthForCharts = useMemo(() => {
    if (
      filters.period !== 'ALL' &&
      !['Q1', 'Q2', 'Q3', 'Q4'].includes(filters.period)
    ) {
      return filters.period;
    }
    return 'ALL';
  }, [filters.period]);

  const handleSelectMonthFromChart = useCallback((month: string) => {
    setFilters((prev) => ({
      ...prev,
      period: month,
    }));
  }, []);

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
      // Ignore storage error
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

  const handleUpdateModuleTitle = useCallback(
    (moduleId: ModuleId, title: string) => {
      setTexts((prev) => {
        const next: DashboardTextConfig = {
          ...prev,
          moduleTitles: {
            ...prev.moduleTitles,
            [moduleId]: title,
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

  const handleUpdateModuleSubtitle = useCallback(
    (moduleId: ModuleId, subtitle: string) => {
      setTexts((prev) => {
        const next: DashboardTextConfig = {
          ...prev,
          moduleSubtitles: {
            ...prev.moduleSubtitles,
            [moduleId]: subtitle,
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

  const loadAgentSheet = useCallback(async (input: string) => {
    setLoadingAgentSheet(true);
    setAgentSheetError(null);
    try {
      const res = await fetchAgentSheetCsv(input);
      setAgentDataset(res.dataset);
      setAgentLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setAgentSheetError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data sheet "agent" dari Google Sheets.'
      );
    } finally {
      setLoadingAgentSheet(false);
    }
  }, []);

  // Initial load from Google Sheets (KPI Agent 2026 + sheet "agent")
  useEffect(() => {
    loadFromPublicSheet(activeInputRef.current, false);
    loadAgentSheet(activeInputRef.current);
  }, [loadFromPublicSheet, loadAgentSheet]);

  // Tab focus auto-refresh + scheduled interval (5m / 24h)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastFetchedAtMsRef.current < 5000) return;
      loadFromPublicSheet(activeInputRef.current, false);
      loadAgentSheet(activeInputRef.current);
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const intervalMs =
      filters.syncCadence === '5m'
        ? 5 * 60 * 1000
        : filters.syncCadence === '24h'
          ? 24 * 60 * 60 * 1000
          : null;

    const timer =
      intervalMs !== null
        ? window.setInterval(() => {
            loadFromPublicSheet(activeInputRef.current, false);
            loadAgentSheet(activeInputRef.current);
          }, intervalMs)
        : null;

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (timer !== null) window.clearInterval(timer);
    };
  }, [loadFromPublicSheet, loadAgentSheet, filters.syncCadence]);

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
      setToastMessage('Link Google Sheets sub-menu berhasil disimpan.');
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
        setKpiAgentTab('overview');
        return;
      }
      if (item.kind === 'agent-list') {
        setActiveView('agent-list');
        return;
      }
      setActiveSubmenu({ divisionId: division.id, submenuId: item.id });
      setActiveView('submenu');
    },
    []
  );

  const handleSelectDivisionFromSidebar = useCallback(
    (divisionId: DivisionId) => {
      setActiveView('divisions');
      setFilters((prev) => ({ ...prev, division: divisionId }));
      setExpandedDivisions((prev) => ({
        ...prev,
        [divisionId]: true,
      }));
    },
    []
  );

  const activeModuleMeta = ANALYTICS_MODULES.find((m) => m.id === activeView);

  const breadcrumbPrefix =
    activeView === 'kpi-agent' || activeView === 'agent-list'
      ? `${texts.divisionNames['team-leader']} · ${texts.performanceKpiDropdownLabel}`
      : activeView === 'submenu' && resolvedSubmenu
        ? texts.divisionNames[resolvedSubmenu.division.id]
        : texts.brandTitle;

  const breadcrumbTitle =
    activeView === 'kpi-agent'
      ? texts.submenuLabels['tl-kpi-agent-2026'] ?? texts.kpiBreadcrumbName
      : activeView === 'agent-list'
        ? texts.submenuLabels['tl-agent-2026'] ?? texts.agentBreadcrumbName
        : activeView === 'submenu' && resolvedSubmenu
          ? texts.submenuLabels[resolvedSubmenu.item.id] ??
            resolvedSubmenu.item.label
          : activeModuleMeta
            ? `${activeModuleMeta.code}. ${
                texts.moduleTitles[activeModuleMeta.id] ?? activeModuleMeta.title
              }`
            : texts.hubBreadcrumbTitle;

  const activeDivisionId: DivisionId | null =
    activeView === 'kpi-agent' || activeView === 'agent-list'
      ? 'team-leader'
      : activeView === 'submenu'
        ? activeSubmenu?.divisionId ?? null
        : filters.division !== 'ALL'
          ? filters.division
          : null;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        activeDivisionId={activeDivisionId}
        onSelectModule={(modId) => setActiveView(modId)}
        onSelectDivision={handleSelectDivisionFromSidebar}
        onSelectKpiAgent={() => {
          setActiveView('kpi-agent');
          setKpiAgentTab('overview');
        }}
        onSelectAgentList={() => setActiveView('agent-list')}
        savedLinks={savedLinks}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        publicSource={publicSource}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateText={handleUpdateText}
        onUpdateModuleTitle={handleUpdateModuleTitle}
        onUpdateDivisionName={handleUpdateDivisionName}
        onUpdatePerformanceKpiLabel={(v) =>
          handleUpdateText('performanceKpiDropdownLabel', v)
        }
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Clean breadcrumb on left + Edit Teks, Overview & Refresh on right */}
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
              <h1 className="font-semibold text-slate-900 truncate">
                {breadcrumbTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeView !== 'overview' && (
              <button
                type="button"
                onClick={() => setActiveView('overview')}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">01. {texts.moduleTitles.overview}</span>
                <span className="sm:hidden">Overview</span>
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
              disabled={syncingSheet || loadingAgentSheet}
              onClick={() => {
                loadFromPublicSheet(activeInputRef.current, true);
                loadAgentSheet(activeInputRef.current);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  syncingSheet || loadingAgentSheet ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {syncingSheet || loadingAgentSheet ? 'Memuat...' : 'Muat Ulang'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto space-y-5">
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

          {/* Global Looker Studio Filter Bar */}
          {activeView !== 'submenu' && activeView !== 'settings' && (
            <GlobalFilterBar
              filters={filters}
              onChangeFilters={setFilters}
              texts={texts}
              lastSyncedAt={publicSource?.lastSyncedAt ?? null}
            />
          )}

          {activeView === 'overview' && (
            <OverviewDashboardPage
              divisionFilter={filters.division}
              savedLinks={savedLinks}
              expandedDivisions={expandedDivisions}
              onToggleDivision={handleToggleDivision}
              onSelectSubmenu={handleSelectSubmenu}
              onNavigateModule={(modId) => setActiveView(modId)}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateText={handleUpdateText}
              onUpdateDivisionName={handleUpdateDivisionName}
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
            />
          )}

          {activeView === 'activity' && (
            <ActivityDashboardPage
              divisionFilter={filters.division}
              savedLinks={savedLinks}
              onSelectSubmenu={handleSelectSubmenu}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateModuleTitle={(v) => handleUpdateModuleTitle('activity', v)}
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('activity', v)
              }
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
            />
          )}

          {activeView === 'performance' && (
            <PerformanceDashboardPage
              divisionFilter={filters.division}
              savedLinks={savedLinks}
              onSelectSubmenu={handleSelectSubmenu}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateModuleTitle={(v) =>
                handleUpdateModuleTitle('performance', v)
              }
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('performance', v)
              }
              onUpdatePerformanceKpiLabel={(v) =>
                handleUpdateText('performanceKpiDropdownLabel', v)
              }
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
              lastSyncedAt={publicSource?.lastSyncedAt ?? null}
            />
          )}

          {activeView === 'kpi-agent' && (
            <KpiAgentDashboardView
              activeTab={kpiAgentTab}
              onSelectTab={setKpiAgentTab}
              summary={summary}
              filteredPivot={filteredPivot}
              selectedMonth={selectedMonthForCharts}
              onSelectMonth={handleSelectMonthFromChart}
              activeParameter={activeParameter}
              onSelectParameter={setActiveParameter}
              onBackToPerformance={() => setActiveView('performance')}
              onOpenAgentList={() => setActiveView('agent-list')}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateText={handleUpdateText}
              onUpdateParameterLabel={handleUpdateParameterLabel}
              lastSyncedAt={publicSource?.lastSyncedAt ?? null}
            />
          )}

          {activeView === 'agent-list' && (
            <AgentDashboardView
              dataset={agentDataset}
              loading={loadingAgentSheet}
              error={agentSheetError}
              selectedPeriod={filters.period}
              onBackToPerformance={() => setActiveView('performance')}
              onOpenKpiAgent={() => {
                setActiveView('kpi-agent');
                setKpiAgentTab('overview');
              }}
              onRefresh={() => loadAgentSheet(activeInputRef.current)}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={agentLastSyncedAt}
            />
          )}

          {activeView === 'attendance' && (
            <AttendanceDashboardPage
              divisionFilter={filters.division}
              savedLinks={savedLinks}
              onSelectSubmenu={handleSelectSubmenu}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateModuleTitle={(v) =>
                handleUpdateModuleTitle('attendance', v)
              }
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('attendance', v)
              }
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
            />
          )}

          {activeView === 'divisions' && (
            <DivisionHrDashboardPage
              divisionFilter={filters.division}
              savedLinks={savedLinks}
              expandedDivisions={expandedDivisions}
              onToggleDivision={handleToggleDivision}
              onExpandAll={handleExpandAllDivisions}
              onCollapseAll={handleCollapseAllDivisions}
              onSelectSubmenu={handleSelectSubmenu}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateModuleTitle={(v) =>
                handleUpdateModuleTitle('divisions', v)
              }
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('divisions', v)
              }
              onUpdateDivisionName={handleUpdateDivisionName}
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
            />
          )}

          {activeView === 'reporting' && (
            <ReportingDashboardPage
              divisionFilter={filters.division}
              savedLinks={savedLinks}
              onSelectSubmenu={handleSelectSubmenu}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateModuleTitle={(v) =>
                handleUpdateModuleTitle('reporting', v)
              }
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('reporting', v)
              }
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
            />
          )}

          {activeView === 'settings' && (
            <SettingsDashboardPage
              savedLinks={savedLinks}
              onSaveSubmenuUrl={handleSaveSubmenuUrl}
              onRemoveSubmenuUrl={handleRemoveSubmenuUrl}
              filters={filters}
              onChangeFilters={setFilters}
              texts={texts}
              isEditMode={isEditMode}
              onToggleEditMode={() => setIsEditMode((prev) => !prev)}
              onResetTexts={handleResetAllTexts}
              onUpdateModuleTitle={(v) => handleUpdateModuleTitle('settings', v)}
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('settings', v)
              }
            />
          )}

          {activeView === 'submenu' && resolvedSubmenu && (
            <SubmenuWorkspaceView
              division={resolvedSubmenu.division}
              item={resolvedSubmenu.item}
              savedUrl={savedLinks[resolvedSubmenu.item.id] ?? ''}
              onSaveUrl={handleSaveSubmenuUrl}
              onRemoveUrl={handleRemoveSubmenuUrl}
              onBackToHub={() => setActiveView('overview')}
              onOpenKpiAgent={() => setActiveView('performance')}
              texts={texts}
              isEditMode={isEditMode}
              onUpdateText={handleUpdateText}
              onUpdateDivisionName={handleUpdateDivisionName}
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
              onUpdateSubmenuDescription={handleUpdateSubmenuDescription}
              onUpdateParameterLabel={handleUpdateParameterLabel}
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
