import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Lock,
  LogOut,
  Menu,
  Moon,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  Sun,
  Zap,
  ZapOff,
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
import {
  DivisionKpiDataset,
  fetchDivisionKpiCsv,
} from './services/divisionKpiParser';
import {
  PnpSheetDataset,
  fetchPnpSheetCsv,
} from './services/pnpSheetParser';
import {
  RekapCutiDataset,
  fetchRekapCutiSheets,
} from './services/cutiSheetParser';
import {
  SdmSheetDataset,
  fetchKelengkapanSdmSheets,
} from './services/sdmSheetParser';
import {
  TudinTusifDataset,
  fetchTudinTusifSheets,
} from './services/tudinTusifParser';
import {
  RekapAbsenDataset,
  fetchRekapAbsenSheets,
} from './services/rekapAbsenParser';
import {
  CcmDataset,
  fetchCcmDriveDataset,
} from './services/ccmDriveParser';
import { MODULE_THEMES } from './data/moduleThemes';
import {
  OwnerSession,
  clearOwnerSession,
  loadActiveOwnerSession,
  updateOwnerAccessCode,
  verifyOwnerCredentials,
} from './services/ownerAuth';
import { AgentDashboardView } from './components/AgentDashboardView';
import { DivisionKpiDashboardView } from './components/DivisionKpiDashboardView';
import { KelengkapanSdmDashboardView } from './components/KelengkapanSdmDashboardView';
import { PnpDashboardView } from './components/PnpDashboardView';
import { RekapCutiDashboardView } from './components/RekapCutiDashboardView';
import { TudinTusifDashboardView } from './components/TudinTusifDashboardView';
import { RekapAbsenDashboardView } from './components/RekapAbsenDashboardView';
import { CcmDashboardView } from './components/CcmDashboardView';
import { GlobalFilterBar } from './components/GlobalFilterBar';
import { KpiAgentDashboardView } from './components/KpiAgentDashboardView';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { AppView, NavTab, Sidebar } from './components/Sidebar';
import { SubmenuWorkspaceView } from './components/SubmenuWorkspaceView';
import {
  AnimatedPageViewport,
  AnimationModeProvider,
  TopRouteLoadingBar,
  useAnimationMode,
} from './components/DashboardMotion';
import { ThemeModeProvider, useThemeMode } from './components/ThemeModeContext';
import { AgentGlobalSearchModal } from './components/AgentGlobalSearchModal';
import { AgentSelfServiceView } from './components/AgentSelfServiceView';
import { PortalLoginGate } from './components/PortalLoginGate';
import { PortalSession } from './services/portalAuth';
import {
  buildUnifiedAgentIndex,
  extractPublicShiftSchedules,
  findAgentProfileByIdentity,
} from './utils/agentGlobalIndex';
import { openProtectedUrl } from './utils/urlMasking';
import {
  OverviewDashboardPage,
  OverviewLiveTarget,
} from './components/pages/OverviewDashboardPage';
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
  return (
    <ThemeModeProvider>
      <AnimationModeProvider>
        <AppContent />
      </AnimationModeProvider>
    </ThemeModeProvider>
  );
}

function AppContent() {
  const { animationEnabled, toggleAnimationMode } = useAnimationMode();
  const { themeMode, toggleThemeMode } = useThemeMode();
  const defaultRows = useMemo(() => parseKpiCsv(DEFAULT_KPI_CSV).rows, []);
  const [rows, setRows] = useState<RawKpiRow[]>(defaultRows);
  const [publicSource, setPublicSource] = useState<PublicSheetSource | null>(null);
  const [syncingSheet, setSyncingSheet] = useState(false);

  const [agentDataset, setAgentDataset] = useState<AgentSheetDataset | null>(null);
  const [loadingAgentSheet, setLoadingAgentSheet] = useState(false);
  const [agentSheetError, setAgentSheetError] = useState<string | null>(null);
  const [agentLastSyncedAt, setAgentLastSyncedAt] = useState<string | null>(null);

  const [pnpDataset, setPnpDataset] = useState<PnpSheetDataset | null>(null);
  const [loadingPnpSheet, setLoadingPnpSheet] = useState(false);
  const [pnpSheetError, setPnpSheetError] = useState<string | null>(null);
  const [pnpLastSyncedAt, setPnpLastSyncedAt] = useState<string | null>(null);

  const [teamLeaderKpiDataset, setTeamLeaderKpiDataset] =
    useState<DivisionKpiDataset | null>(null);
  const [loadingTeamLeaderKpi, setLoadingTeamLeaderKpi] = useState(false);
  const [teamLeaderKpiError, setTeamLeaderKpiError] = useState<string | null>(
    null
  );
  const [teamLeaderLastSyncedAt, setTeamLeaderLastSyncedAt] = useState<
    string | null
  >(null);

  const [supervisorKpiDataset, setSupervisorKpiDataset] =
    useState<DivisionKpiDataset | null>(null);
  const [loadingSupervisorKpi, setLoadingSupervisorKpi] = useState(false);
  const [supervisorKpiError, setSupervisorKpiError] = useState<string | null>(
    null
  );
  const [supervisorLastSyncedAt, setSupervisorLastSyncedAt] = useState<
    string | null
  >(null);

  const [supportKpiDataset, setSupportKpiDataset] =
    useState<DivisionKpiDataset | null>(null);
  const [loadingSupportKpi, setLoadingSupportKpi] = useState(false);
  const [supportKpiError, setSupportKpiError] = useState<string | null>(null);
  const [supportLastSyncedAt, setSupportLastSyncedAt] = useState<string | null>(
    null
  );

  const [qadKpiDataset, setQadKpiDataset] = useState<DivisionKpiDataset | null>(
    null
  );
  const [loadingQadKpi, setLoadingQadKpi] = useState(false);
  const [qadKpiError, setQadKpiError] = useState<string | null>(null);
  const [qadLastSyncedAt, setQadLastSyncedAt] = useState<string | null>(null);

  const [cutiDataset, setCutiDataset] = useState<RekapCutiDataset | null>(null);
  const [loadingCutiSheet, setLoadingCutiSheet] = useState(false);
  const [cutiSheetError, setCutiSheetError] = useState<string | null>(null);
  const [cutiLastSyncedAt, setCutiLastSyncedAt] = useState<string | null>(null);

  const [sdmDataset, setSdmDataset] = useState<SdmSheetDataset | null>(null);
  const [loadingSdmSheet, setLoadingSdmSheet] = useState(false);
  const [sdmSheetError, setSdmSheetError] = useState<string | null>(null);
  const [sdmLastSyncedAt, setSdmLastSyncedAt] = useState<string | null>(null);

  const [tudinDataset, setTudinDataset] = useState<TudinTusifDataset | null>(
    null
  );
  const [loadingTudinSheet, setLoadingTudinSheet] = useState(false);
  const [tudinSheetError, setTudinSheetError] = useState<string | null>(null);
  const [tudinLastSyncedAt, setTudinLastSyncedAt] = useState<string | null>(
    null
  );

  const [rekapAbsenDataset, setRekapAbsenDataset] =
    useState<RekapAbsenDataset | null>(null);
  const [loadingRekapAbsen, setLoadingRekapAbsen] = useState(false);
  const [rekapAbsenError, setRekapAbsenError] = useState<string | null>(null);
  const [rekapAbsenLastSyncedAt, setRekapAbsenLastSyncedAt] = useState<
    string | null
  >(null);

  const [ccmDataset, setCcmDataset] = useState<CcmDataset | null>(null);
  const [loadingCcm, setLoadingCcm] = useState(false);
  const [ccmError, setCcmError] = useState<string | null>(null);
  const [ccmLastSyncedAt, setCcmLastSyncedAt] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<AppView>('overview');
  const [kpiAgentTab, setKpiAgentTab] = useState<NavTab>('overview');
  const [activeSubmenu, setActiveSubmenu] = useState<{
    divisionId: DivisionId;
    submenuId: string;
  } | null>(null);
  const [activeLiveOrigin, setActiveLiveOrigin] = useState<{
    source: 'overview' | 'performance' | 'division' | 'divisions-module' | 'attendance';
    divisionId?: DivisionId;
    submenuId?: string;
  }>({ source: 'performance' });
  const [expandedDivisions, setExpandedDivisions] = useState<
    Record<DivisionId, boolean>
  >({
    supervisor: false,
    'team-leader': false,
    support: false,
    qad: false,
  });
  const [savedLinks, setSavedLinks] = useState<Record<string, string>>(() =>
    loadSavedLinks()
  );
  const [texts, setTexts] = useState<DashboardTextConfig>(() => loadSavedTexts());
  const [ownerSession, setOwnerSession] = useState<OwnerSession | null>(() =>
    loadActiveOwnerSession()
  );
  const [authModalState, setAuthModalState] = useState<{
    open: boolean;
    reason: string;
    pendingAction: (() => void) | null;
  }>({
    open: false,
    reason: '',
    pendingAction: null,
  });
  const [isEditMode, setIsEditMode] = useState(false);
  const [filters, setFilters] = useState<GlobalFilterState>(
    DEFAULT_GLOBAL_FILTERS
  );

  const [activeParameter, setActiveParameter] = useState<string>('CONSUME ORDER');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [portalSession, setPortalSession] = useState<PortalSession | null>(null);

  const activeInputRef = useRef<string>(getInitialSheetInput());
  const lastFetchedAtMsRef = useRef<number>(0);

  const unifiedAgentProfiles = useMemo(
    () =>
      buildUnifiedAgentIndex({
        agentDataset,
        teamLeaderKpiDataset,
        supervisorKpiDataset,
        supportKpiDataset,
        qadKpiDataset,
        pnpDataset,
        cutiDataset,
        sdmDataset,
        tudinDataset,
        rekapAbsenDataset,
        ccmDataset,
      }),
    [
      agentDataset,
      teamLeaderKpiDataset,
      supervisorKpiDataset,
      supportKpiDataset,
      qadKpiDataset,
      pnpDataset,
      cutiDataset,
      sdmDataset,
      tudinDataset,
      rekapAbsenDataset,
      ccmDataset,
    ]
  );

  const selfAgentProfile = useMemo(() => {
    if (!portalSession || portalSession.role !== 'agent') return null;
    return findAgentProfileByIdentity(unifiedAgentProfiles, {
      perner: portalSession.agent.perner,
      nik: portalSession.agent.nik,
      nama: portalSession.agent.nama,
    });
  }, [portalSession, unifiedAgentProfiles]);

  const publicShiftSchedules = useMemo(
    () => extractPublicShiftSchedules(rekapAbsenDataset),
    [rekapAbsenDataset]
  );

  useEffect(() => {
    if (!portalSession || portalSession.role !== 'non-agent') return;
    const handleGlobalShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, [portalSession]);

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

  const handleVerifyOwner = useCallback((email: string, code: string) => {
    const res = verifyOwnerCredentials(email, code);
    if (!res.ok) {
      return { ok: false as const, error: res.error };
    }
    setOwnerSession(res.session);
    setToastMessage(`Akses pemilik terbuka untuk ${res.session.email}.`);
    return { ok: true as const };
  }, []);

  const requestOwnerAction = useCallback(
    (reason: string, action: () => void) => {
      if (ownerSession) {
        action();
        return;
      }
      setAuthModalState({
        open: true,
        reason,
        pendingAction: action,
      });
    },
    [ownerSession]
  );

  const handleRequestOpenSheetUrl = useCallback(
    (url: string) => {
      requestOwnerAction(
        'Link menuju Google Spreadsheet hanya dapat dibuka oleh pemilik / admin dashboard.',
        () => {
          const opened = openProtectedUrl(url);
          if (!opened) {
            setToastMessage('Format link Google Spreadsheet tidak valid.');
          }
        }
      );
    },
    [requestOwnerAction]
  );

  const handleVerifyOwnerFromModal = useCallback(
    (email: string, code: string) => {
      const res = handleVerifyOwner(email, code);
      if (!res.ok) {
        return res;
      }
      const nextAction = authModalState.pendingAction;
      setAuthModalState({ open: false, reason: '', pendingAction: null });
      if (nextAction) {
        nextAction();
      }
      return res;
    },
    [authModalState.pendingAction, handleVerifyOwner]
  );

  const handleToggleEditMode = useCallback(() => {
    if (!ownerSession) {
      requestOwnerAction(
        'Masuk sebagai pemilik email dashboard untuk mengedit teks secara langsung.',
        () => setIsEditMode(true)
      );
      return;
    }
    setIsEditMode((prev) => !prev);
  }, [ownerSession, requestOwnerAction]);

  const handleLockOwner = useCallback(() => {
    clearOwnerSession();
    setOwnerSession(null);
    setIsEditMode(false);
    setToastMessage('Mode pemilik dikunci. Tampilan kembali ke read-only.');
  }, []);

  const handlePortalAuthenticated = useCallback((session: PortalSession) => {
    if (session.role === 'agent') {
      clearOwnerSession();
      setOwnerSession(null);
      setIsEditMode(false);
      setGlobalSearchOpen(false);
      setPortalSession(session);
      setToastMessage(`Selamat datang, ${session.agent.nama}.`);
      return;
    }
    setPortalSession(session);
  }, []);

  const handleLogoutPortal = useCallback(() => {
    clearOwnerSession();
    setOwnerSession(null);
    setIsEditMode(false);
    setGlobalSearchOpen(false);
    setMobileMenuOpen(false);
    setPortalSession(null);
    setToastMessage('Sesi ditutup. Silakan pilih portal masuk.');
  }, []);

  const handleChangeOwnerCode = useCallback(
    (newCode: string) => {
      const res = updateOwnerAccessCode(ownerSession, newCode);
      if (!res.ok) {
        return { ok: false as const, error: res.error };
      }
      setOwnerSession(res.session);
      setToastMessage('Kode verifikasi pemilik diperbarui.');
      return { ok: true as const };
    },
    [ownerSession]
  );

  const persistTexts = useCallback(
    (next: DashboardTextConfig) => {
      if (!ownerSession) return;
      setTexts(next);
      try {
        window.localStorage.setItem(
          DASHBOARD_TEXTS_STORAGE_KEY,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage error
      }
    },
    [ownerSession]
  );

  const handleUpdateText = useCallback(
    <K extends keyof DashboardTextConfig>(
      key: K,
      value: DashboardTextConfig[K]
    ) => {
      if (!ownerSession) return;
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
    [ownerSession]
  );

  const handleUpdateModuleTitle = useCallback(
    (moduleId: ModuleId, title: string) => {
      if (!ownerSession) return;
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
    [ownerSession]
  );

  const handleUpdateModuleSubtitle = useCallback(
    (moduleId: ModuleId, subtitle: string) => {
      if (!ownerSession) return;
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
    [ownerSession]
  );

  const handleUpdateDivisionName = useCallback(
    (divisionId: DivisionId, name: string) => {
      if (!ownerSession) return;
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
    [ownerSession]
  );

  const handleUpdateSubmenuLabel = useCallback(
    (submenuId: string, label: string) => {
      if (!ownerSession) return;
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
    [ownerSession]
  );

  const handleUpdateSubmenuDescription = useCallback(
    (submenuId: string, description: string) => {
      if (!ownerSession) return;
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
    [ownerSession]
  );

  const handleUpdateParameterLabel = useCallback(
    (parameterKey: string, label: string) => {
      if (!ownerSession) return;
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
    [ownerSession]
  );

  const handleResetAllTexts = useCallback(() => {
    if (!ownerSession) return;
    const defaults = createDefaultDashboardTextConfig();
    persistTexts(defaults);
    setToastMessage('Semua teks dashboard dikembalikan ke pengaturan awal.');
  }, [ownerSession, persistTexts]);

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
          : 'Gagal memuat data sheet "KPI_AGENT_DETAIL" dari Google Sheets.'
      );
    } finally {
      setLoadingAgentSheet(false);
    }
  }, []);

  const loadPnpSheet = useCallback(async (input: string) => {
    setLoadingPnpSheet(true);
    setPnpSheetError(null);
    try {
      const res = await fetchPnpSheetCsv(input);
      setPnpDataset(res.dataset);
      setPnpLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setPnpSheetError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data sheet "PNP" dari Google Sheets.'
      );
    } finally {
      setLoadingPnpSheet(false);
    }
  }, []);

  const loadTeamLeaderKpiSheet = useCallback(async (input: string) => {
    setLoadingTeamLeaderKpi(true);
    setTeamLeaderKpiError(null);
    try {
      const res = await fetchDivisionKpiCsv('team-leader', input);
      setTeamLeaderKpiDataset(res.dataset);
      setTeamLeaderLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setTeamLeaderKpiError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data sheet "KPI_TEAM_LEADER" dari Google Sheets.'
      );
    } finally {
      setLoadingTeamLeaderKpi(false);
    }
  }, []);

  const loadSupervisorKpiSheet = useCallback(async (input: string) => {
    setLoadingSupervisorKpi(true);
    setSupervisorKpiError(null);
    try {
      const res = await fetchDivisionKpiCsv('supervisor', input);
      setSupervisorKpiDataset(res.dataset);
      setSupervisorLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setSupervisorKpiError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data sheet "KPI_SUPERVISOR" dari Google Sheets.'
      );
    } finally {
      setLoadingSupervisorKpi(false);
    }
  }, []);

  const loadSupportKpiSheet = useCallback(async (input: string) => {
    setLoadingSupportKpi(true);
    setSupportKpiError(null);
    try {
      const res = await fetchDivisionKpiCsv('support', input);
      setSupportKpiDataset(res.dataset);
      setSupportLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setSupportKpiError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data sheet "KPI_SUPPORT" dari Google Sheets.'
      );
    } finally {
      setLoadingSupportKpi(false);
    }
  }, []);

  const loadQadKpiSheet = useCallback(async (input: string) => {
    setLoadingQadKpi(true);
    setQadKpiError(null);
    try {
      const res = await fetchDivisionKpiCsv('qad', input);
      setQadKpiDataset(res.dataset);
      setQadLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setQadKpiError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data sheet "KPI_QAD" dari Google Sheets.'
      );
    } finally {
      setLoadingQadKpi(false);
    }
  }, []);

  const loadCutiSheets = useCallback(async () => {
    setLoadingCutiSheet(true);
    setCutiSheetError(null);
    try {
      const res = await fetchRekapCutiSheets();
      setCutiDataset(res.dataset);
      setCutiLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setCutiSheetError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data Rekap Sisa Cuti dari Google Sheets.'
      );
    } finally {
      setLoadingCutiSheet(false);
    }
  }, []);

  const loadSdmSheets = useCallback(async () => {
    setLoadingSdmSheet(true);
    setSdmSheetError(null);
    try {
      const res = await fetchKelengkapanSdmSheets();
      setSdmDataset(res.dataset);
      setSdmLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setSdmSheetError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data Kelengkapan Data SDM QC2 dari Google Sheets.'
      );
    } finally {
      setLoadingSdmSheet(false);
    }
  }, []);

  const loadTudinSheets = useCallback(async () => {
    setLoadingTudinSheet(true);
    setTudinSheetError(null);
    try {
      const res = await fetchTudinTusifSheets();
      setTudinDataset(res.dataset);
      setTudinLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setTudinSheetError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data Rekap Tudin & Tusift dari folder Google Drive.'
      );
    } finally {
      setLoadingTudinSheet(false);
    }
  }, []);

  const loadRekapAbsenSheets = useCallback(async () => {
    setLoadingRekapAbsen(true);
    setRekapAbsenError(null);
    try {
      const res = await fetchRekapAbsenSheets();
      setRekapAbsenDataset(res.dataset);
      setRekapAbsenLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setRekapAbsenError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data Rekap Absen QC2 dari folder Google Drive.'
      );
    } finally {
      setLoadingRekapAbsen(false);
    }
  }, []);

  const loadCcmDrive = useCallback(async (forceRefresh = false) => {
    setLoadingCcm(true);
    setCcmError(null);
    try {
      const res = await fetchCcmDriveDataset(forceRefresh);
      setCcmDataset(res.dataset);
      setCcmLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setCcmError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data PDF CCM dari folder Google Drive.'
      );
    } finally {
      setLoadingCcm(false);
    }
  }, []);

  const refreshAllLiveSheets = useCallback(
    (showToast: boolean) => {
      const target = activeInputRef.current;
      loadFromPublicSheet(target, showToast);
      loadAgentSheet(target);
      loadPnpSheet(target);
      loadTeamLeaderKpiSheet(target);
      loadSupervisorKpiSheet(target);
      loadSupportKpiSheet(target);
      loadQadKpiSheet(target);
      loadCutiSheets();
      loadSdmSheets();
      loadTudinSheets();
      loadRekapAbsenSheets();
      loadCcmDrive(showToast);
    },
    [
      loadFromPublicSheet,
      loadAgentSheet,
      loadPnpSheet,
      loadTeamLeaderKpiSheet,
      loadSupervisorKpiSheet,
      loadSupportKpiSheet,
      loadQadKpiSheet,
      loadCutiSheets,
      loadSdmSheets,
      loadTudinSheets,
      loadRekapAbsenSheets,
      loadCcmDrive,
    ]
  );

  // Initial load from Google Sheets only after portal session is chosen
  useEffect(() => {
    if (!portalSession) return;
    refreshAllLiveSheets(false);
  }, [portalSession, refreshAllLiveSheets]);

  // Tab focus auto-refresh + scheduled interval (5m / 24h)
  useEffect(() => {
    if (!portalSession) return;
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastFetchedAtMsRef.current < 5000) return;
      refreshAllLiveSheets(false);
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
            refreshAllLiveSheets(false);
          }, intervalMs)
        : null;

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (timer !== null) window.clearInterval(timer);
    };
  }, [portalSession, refreshAllLiveSheets, filters.syncCadence]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeView, activeSubmenu]);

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
      const originSource:
        | 'performance'
        | 'division'
        | 'divisions-module'
        | 'attendance' =
        activeView === 'performance'
          ? 'performance'
          : activeView === 'attendance'
            ? 'attendance'
            : activeView === 'divisions'
              ? 'divisions-module'
              : 'division';
      if (item.kind === 'kpi-supervisor') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'division' : originSource,
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('kpi-supervisor');
        return;
      }
      if (item.kind === 'kpi-team-leader') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'division' : originSource,
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('kpi-team-leader');
        return;
      }
      if (item.kind === 'kpi-agent') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'division' : originSource,
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('kpi-agent');
        setKpiAgentTab('overview');
        return;
      }
      if (item.kind === 'agent-list') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'division' : originSource,
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('agent-list');
        return;
      }
      if (item.kind === 'kpi-support') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'division' : originSource,
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('kpi-support');
        return;
      }
      if (item.kind === 'kpi-qad') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'division' : originSource,
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('kpi-qad');
        return;
      }
      if (item.kind === 'pnp-list') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'division' : originSource,
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('pnp-list');
        return;
      }
      if (item.kind === 'sisa-cuti') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'attendance' : 'division',
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('sisa-cuti');
        return;
      }
      if (item.kind === 'kelengkapan-sdm') {
        setActiveLiveOrigin({
          source:
            originSource === 'divisions-module'
              ? 'divisions-module'
              : 'division',
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('kelengkapan-sdm');
        return;
      }
      if (item.kind === 'tudin-tushift') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'attendance' : 'division',
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('tudin-tushift');
        return;
      }
      if (item.kind === 'rekap-absen') {
        setActiveLiveOrigin({
          source: originSource === 'attendance' ? 'attendance' : 'division',
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('rekap-absen');
        return;
      }
      if (item.kind === 'ccm-drive') {
        setActiveLiveOrigin({
          source:
            originSource === 'divisions-module'
              ? 'divisions-module'
              : 'division',
          divisionId: division.id,
          submenuId: item.id,
        });
        setActiveView('ccm-drive');
        return;
      }
      setActiveSubmenu({ divisionId: division.id, submenuId: item.id });
      setActiveView('submenu');
    },
    [activeView]
  );

  const handleOpenLiveViewFromOverview = useCallback(
    (target: OverviewLiveTarget) => {
      setActiveLiveOrigin({ source: 'overview' });
      if (target === 'kpi-agent') {
        setKpiAgentTab('overview');
      }
      setActiveView(target);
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
  const isKpiChildView =
    activeView === 'kpi-supervisor' ||
    activeView === 'kpi-team-leader' ||
    activeView === 'kpi-agent' ||
    activeView === 'agent-list' ||
    activeView === 'kpi-support' ||
    activeView === 'kpi-qad';
  const isLiveSheetView =
    isKpiChildView ||
    activeView === 'pnp-list' ||
    activeView === 'sisa-cuti' ||
    activeView === 'kelengkapan-sdm' ||
    activeView === 'tudin-tushift' ||
    activeView === 'rekap-absen' ||
    activeView === 'ccm-drive';

  const originDivisionName = activeLiveOrigin.divisionId
    ? texts.divisionNames[activeLiveOrigin.divisionId]
    : null;

  const liveContextEyebrow = (() => {
    const viewName =
      activeView === 'kpi-supervisor'
        ? texts.kpiSupervisorBreadcrumbName
        : activeView === 'kpi-team-leader'
          ? texts.kpiTeamLeaderBreadcrumbName
          : activeView === 'kpi-agent'
            ? texts.kpiBreadcrumbName
            : activeView === 'agent-list'
              ? texts.agentBreadcrumbName
              : activeView === 'kpi-support'
                ? texts.kpiSupportBreadcrumbName
                : activeView === 'kpi-qad'
                  ? texts.kpiQadBreadcrumbName
                  : activeView === 'sisa-cuti'
                    ? texts.cutiBreadcrumbName
                    : activeView === 'kelengkapan-sdm'
                      ? texts.sdmBreadcrumbName
                      : activeView === 'tudin-tushift'
                        ? texts.tudinBreadcrumbName
                        : activeView === 'rekap-absen'
                          ? texts.absenBreadcrumbName
                          : activeView === 'ccm-drive'
                            ? texts.ccmBreadcrumbName
                            : (activeLiveOrigin.submenuId &&
                                texts.submenuLabels[activeLiveOrigin.submenuId]) ??
                              texts.pnpBreadcrumbName;

    if (activeLiveOrigin.source === 'overview') {
      return `01. ${texts.moduleTitles.overview} · Ringkasan Live · ${viewName}`;
    }
    if (activeView === 'kelengkapan-sdm') {
      const prefix =
        activeLiveOrigin.source === 'divisions-module'
          ? `05. ${texts.moduleTitles.divisions}`
          : originDivisionName ?? `05. ${texts.moduleTitles.divisions}`;
      return `${prefix} · Sheet "FORMAT CREATE NIK" · ${viewName}`;
    }
    if (activeView === 'ccm-drive') {
      const prefix =
        activeLiveOrigin.source === 'divisions-module'
          ? `05. ${texts.moduleTitles.divisions}`
          : originDivisionName ?? `05. ${texts.moduleTitles.divisions}`;
      return `${prefix} · Folder Drive CCM (Konseling & Verifikasi PDF) · ${viewName}`;
    }
    if (activeView === 'sisa-cuti') {
      const prefix =
        activeLiveOrigin.source === 'attendance'
          ? `04. ${texts.moduleTitles.attendance}`
          : originDivisionName ?? `04. ${texts.moduleTitles.attendance}`;
      return `${prefix} · Sheet "Resume ALL & Detail Cuti" · ${viewName}`;
    }
    if (activeView === 'tudin-tushift') {
      const prefix =
        activeLiveOrigin.source === 'attendance'
          ? `04. ${texts.moduleTitles.attendance}`
          : originDivisionName ?? `04. ${texts.moduleTitles.attendance}`;
      return `${prefix} · Folder Drive Jan–Nov (Sheet "Resume" & "Rekap Tudin & Tusift") · ${viewName}`;
    }
    if (activeView === 'rekap-absen') {
      const prefix =
        activeLiveOrigin.source === 'attendance'
          ? `04. ${texts.moduleTitles.attendance}`
          : originDivisionName ?? `04. ${texts.moduleTitles.attendance}`;
      return `${prefix} · Folder Drive Jan–Nov (Sheet "REKAP", "REAL", & "Rekap Tidak Hadir") · ${viewName}`;
    }
    if (activeView === 'pnp-list') {
      return `${originDivisionName ?? texts.moduleTitles.divisions} · Sheet "PNP" · ${viewName}`;
    }
    if (
      (activeLiveOrigin.source === 'division' ||
        activeLiveOrigin.source === 'divisions-module') &&
      originDivisionName
    ) {
      const groupName =
        activeLiveOrigin.divisionId === 'team-leader'
          ? texts.performanceKpiDropdownLabel
          : 'KPI 2026';
      return `${originDivisionName} · ${groupName} · ${viewName}`;
    }
    return `03. ${texts.moduleTitles.performance} · ${texts.performanceKpiDropdownLabel} · ${viewName}`;
  })();

  const liveBackLabel =
    activeLiveOrigin.source === 'overview'
      ? `Kembali ke 01. ${texts.moduleTitles.overview}`
      : activeLiveOrigin.source === 'attendance'
        ? `Kembali ke 04. ${texts.moduleTitles.attendance}`
        : activeLiveOrigin.source === 'divisions-module'
          ? `Kembali ke 05. ${texts.moduleTitles.divisions}`
          : activeLiveOrigin.source === 'division' && originDivisionName
            ? `Kembali ke ${originDivisionName}`
            : `Kembali ke 03. ${texts.moduleTitles.performance}`;

  const handleLiveBack = useCallback(() => {
    if (activeLiveOrigin.source === 'overview') {
      setActiveView('overview');
      return;
    }
    if (activeLiveOrigin.source === 'attendance') {
      setActiveView('attendance');
      return;
    }
    if (activeLiveOrigin.source === 'divisions-module') {
      setActiveView('divisions');
      return;
    }
    if (activeLiveOrigin.source === 'division') {
      if (activeLiveOrigin.divisionId) {
        setFilters((prev) => ({
          ...prev,
          division: activeLiveOrigin.divisionId!,
        }));
      }
      setActiveView('divisions');
      return;
    }
    setActiveView('performance');
  }, [activeLiveOrigin]);

  const showDivisionKpisFromOrigin =
    (activeLiveOrigin.source !== 'division' &&
      activeLiveOrigin.source !== 'divisions-module') ||
    activeLiveOrigin.divisionId !== 'team-leader';

  const breadcrumbPrefix = isLiveSheetView
    ? activeLiveOrigin.source === 'overview'
      ? `01. ${texts.moduleTitles.overview}`
      : activeView === 'kelengkapan-sdm' || activeView === 'ccm-drive'
        ? activeLiveOrigin.source === 'divisions-module'
          ? `05. ${texts.moduleTitles.divisions}`
          : originDivisionName ?? `05. ${texts.moduleTitles.divisions}`
        : activeView === 'sisa-cuti' ||
            activeView === 'tudin-tushift' ||
            activeView === 'rekap-absen'
          ? activeLiveOrigin.source === 'attendance'
            ? `04. ${texts.moduleTitles.attendance}`
            : originDivisionName ?? `04. ${texts.moduleTitles.attendance}`
          : activeView === 'pnp-list'
            ? originDivisionName ?? `05. ${texts.moduleTitles.divisions}`
            : (activeLiveOrigin.source === 'division' ||
                  activeLiveOrigin.source === 'divisions-module') &&
                originDivisionName
              ? `${originDivisionName} · ${
                  activeLiveOrigin.divisionId === 'team-leader'
                    ? texts.performanceKpiDropdownLabel
                    : 'KPI 2026'
                }`
              : `03. ${texts.moduleTitles.performance} · ${texts.performanceKpiDropdownLabel}`
    : activeView === 'submenu' && resolvedSubmenu
      ? texts.divisionNames[resolvedSubmenu.division.id]
      : texts.brandTitle;

  const breadcrumbTitle =
    activeView === 'kpi-supervisor'
      ? texts.kpiSupervisorBreadcrumbName
      : activeView === 'kpi-team-leader'
        ? texts.kpiTeamLeaderBreadcrumbName
        : activeView === 'kpi-agent'
          ? texts.kpiBreadcrumbName
          : activeView === 'agent-list'
            ? texts.agentBreadcrumbName
            : activeView === 'kpi-support'
              ? texts.kpiSupportBreadcrumbName
              : activeView === 'kpi-qad'
                ? texts.kpiQadBreadcrumbName
                : activeView === 'sisa-cuti'
                  ? texts.cutiBreadcrumbName
                  : activeView === 'tudin-tushift'
                    ? texts.tudinBreadcrumbName
                    : activeView === 'rekap-absen'
                      ? texts.absenBreadcrumbName
                      : activeView === 'ccm-drive'
                        ? texts.ccmBreadcrumbName
                        : activeView === 'kelengkapan-sdm'
                          ? texts.sdmBreadcrumbName
                          : activeView === 'pnp-list'
                            ? (activeLiveOrigin.submenuId &&
                                texts.submenuLabels[activeLiveOrigin.submenuId]) ??
                              texts.pnpBreadcrumbName
                            : activeView === 'submenu' && resolvedSubmenu
                              ? texts.submenuLabels[resolvedSubmenu.item.id] ??
                                resolvedSubmenu.item.label
                              : activeModuleMeta
                                ? `${activeModuleMeta.code}. ${
                                    texts.moduleTitles[activeModuleMeta.id] ??
                                    activeModuleMeta.title
                                  }`
                                : texts.hubBreadcrumbTitle;

  const activeDivisionId: DivisionId | null =
    isLiveSheetView &&
    (activeLiveOrigin.source === 'division' ||
      activeLiveOrigin.source === 'divisions-module')
      ? activeLiveOrigin.divisionId ?? null
      : activeView === 'submenu'
        ? activeSubmenu?.divisionId ?? null
        : filters.division !== 'ALL'
          ? filters.division
          : null;

  const activeModuleForTheme: ModuleId =
    activeView === 'kpi-supervisor' ||
    activeView === 'kpi-team-leader' ||
    activeView === 'kpi-agent' ||
    activeView === 'agent-list' ||
    activeView === 'kpi-support' ||
    activeView === 'kpi-qad'
      ? 'performance'
      : activeView === 'sisa-cuti' ||
          activeView === 'tudin-tushift' ||
          activeView === 'rekap-absen'
        ? 'attendance'
        : activeView === 'pnp-list' ||
            activeView === 'kelengkapan-sdm' ||
            activeView === 'ccm-drive'
          ? 'divisions'
          : activeView === 'submenu'
            ? resolvedSubmenu?.item.module ?? 'divisions'
            : activeView;
  const activeTheme = MODULE_THEMES[activeModuleForTheme];
  const activeModuleCode =
    ANALYTICS_MODULES.find((m) => m.id === activeModuleForTheme)?.code ?? '01';

  const effectiveEditMode = Boolean(ownerSession && isEditMode);
  const anySheetSyncing =
    syncingSheet ||
    loadingAgentSheet ||
    loadingPnpSheet ||
    loadingTeamLeaderKpi ||
    loadingSupervisorKpi ||
    loadingSupportKpi ||
    loadingQadKpi ||
    loadingCutiSheet ||
    loadingSdmSheet ||
    loadingTudinSheet ||
    loadingRekapAbsen ||
    loadingCcm;

  const pageTransitionKey =
    activeView === 'submenu' && activeSubmenu
      ? `submenu:${activeSubmenu.divisionId}:${activeSubmenu.submenuId}`
      : activeView;

  if (!portalSession) {
    return (
      <>
        <PortalLoginGate
          onAuthenticated={handlePortalAuthenticated}
          onAuthenticatedOwner={handleVerifyOwner}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-800 dark:border dark:border-slate-700 text-white text-xs font-medium shadow-lg max-w-sm"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  if (portalSession.role === 'agent') {
    return (
      <>
        <AgentSelfServiceView
          token={portalSession.token}
          agent={portalSession.agent}
          profile={selfAgentProfile}
          scheduleDirectory={publicShiftSchedules}
          isSyncing={anySheetSyncing}
          lastSyncedAt={
            rekapAbsenLastSyncedAt ||
            agentLastSyncedAt ||
            cutiLastSyncedAt ||
            sdmLastSyncedAt
          }
          onRefresh={() => refreshAllLiveSheets(true)}
          onLogout={handleLogoutPortal}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-800 dark:border dark:border-slate-700 text-white text-xs font-medium shadow-lg max-w-sm"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex text-slate-900 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        activeDivisionId={activeDivisionId}
        onSelectModule={(modId) => {
          if (modId === 'overview') {
            setFilters((prev) => ({ ...prev, division: 'ALL' }));
          }
          setActiveView(modId);
        }}
        onSelectDivision={handleSelectDivisionFromSidebar}
        onSelectKpiSupervisor={() => {
          setActiveLiveOrigin({ source: 'performance' });
          setActiveView('kpi-supervisor');
        }}
        onSelectKpiTeamLeader={() => {
          setActiveLiveOrigin({ source: 'performance' });
          setActiveView('kpi-team-leader');
        }}
        onSelectKpiAgent={() => {
          setActiveLiveOrigin({ source: 'performance' });
          setActiveView('kpi-agent');
          setKpiAgentTab('overview');
        }}
        onSelectAgentList={() => {
          setActiveLiveOrigin({ source: 'performance' });
          setActiveView('agent-list');
        }}
        onSelectKpiSupport={() => {
          setActiveLiveOrigin({ source: 'performance' });
          setActiveView('kpi-support');
        }}
        onSelectKpiQad={() => {
          setActiveLiveOrigin({ source: 'performance' });
          setActiveView('kpi-qad');
        }}
        savedLinks={savedLinks}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        publicSource={publicSource}
        texts={texts}
        isEditMode={effectiveEditMode}
        onUpdateText={handleUpdateText}
        onUpdateModuleTitle={handleUpdateModuleTitle}
        onUpdateDivisionName={handleUpdateDivisionName}
        onUpdatePerformanceKpiLabel={(v) =>
          handleUpdateText('performanceKpiDropdownLabel', v)
        }
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Clean breadcrumb on left + Edit Teks, Mode Animasi, Mode Light/Dark, Overview & Refresh on right */}
        <header
          className={`sticky top-0 z-30 h-16 bg-white/75 dark:bg-slate-900/75 backdrop-blur-md ${activeTheme.topBarBorderClass} px-3 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-2.5 transition-colors`}
        >
          <TopRouteLoadingBar
            routeKey={pageTransitionKey}
            isSyncing={anySheetSyncing}
          />
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/75 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>

            <span
              className={`hidden sm:inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${activeTheme.codeBadgeActiveClass} shrink-0`}
            >
              {activeModuleCode}
            </span>

            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
                {breadcrumbPrefix}
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {breadcrumbTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setGlobalSearchOpen(true)}
              aria-label="Cari Profil Agent atau PERNER (Ctrl+K)"
              title="Pencarian Cepat Profil Agent Lintas Divisi (Ctrl+K)"
              className="inline-flex items-center gap-1.5 sm:gap-2 h-8 sm:h-9 px-2 sm:px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Search className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" aria-hidden="true" />
              <span className="hidden xl:inline text-slate-500 dark:text-slate-400">
                Cari Agent / PERNER...
              </span>
              <span className="hidden md:inline xl:hidden">Cari</span>
              <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-700/80 text-slate-500 dark:text-slate-300 border border-slate-200/80 dark:border-slate-600">
                Ctrl+K
              </kbd>
            </button>

            {activeView !== 'overview' && (
              <button
                type="button"
                onClick={() => {
                  setFilters((prev) => ({ ...prev, division: 'ALL' }));
                  setActiveView('overview');
                }}
                className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">01. {texts.moduleTitles.overview}</span>
                <span className="sm:hidden">01</span>
              </button>
            )}

            <button
              type="button"
              aria-pressed={effectiveEditMode}
              onClick={handleToggleEditMode}
              className={`inline-flex items-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-lg border text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                effectiveEditMode
                  ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                  : 'border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              {effectiveEditMode ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : !ownerSession ? (
                <Lock className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              ) : (
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{effectiveEditMode ? 'Selesai' : <><span className="hidden sm:inline">Edit Teks</span><span className="sm:hidden">Edit</span></>}</span>
            </button>

            <button
              type="button"
              aria-pressed={animationEnabled}
              aria-label={
                animationEnabled
                  ? 'Mode Animasi Aktif, klik untuk nonaktifkan ke tampilan klasik'
                  : 'Mode Animasi Non-Aktif, klik untuk aktifkan animasi transisi'
              }
              title={
                animationEnabled
                  ? 'Mode Animasi Aktif (klik untuk kembali ke tampilan klasik tanpa animasi)'
                  : 'Mode Animasi Non-Aktif (klik untuk mengaktifkan transisi halaman & count-up)'
              }
              onClick={() => {
                const next = toggleAnimationMode();
                setToastMessage(
                  next
                    ? 'Mode Animasi Aktif: transisi halaman & hitung angka diaktifkan.'
                    : 'Mode Animasi Non-Aktif: tampilan kembali ke versi klasik tanpa animasi.'
                );
              }}
              className={`inline-flex items-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-lg border text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                animationEnabled
                  ? 'border-indigo-200/90 bg-indigo-50/90 text-indigo-800 hover:bg-indigo-100/80 dark:border-indigo-500/40 dark:bg-indigo-500/20 dark:text-indigo-200 dark:hover:bg-indigo-500/30'
                  : 'border-slate-200/90 bg-white/80 text-slate-600 hover:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {animationEnabled ? (
                <Zap className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
              ) : (
                <ZapOff className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {animationEnabled ? 'Mode Animasi: Aktif' : 'Mode Animasi: Non-Aktif'}
              </span>
              <span className="hidden sm:inline md:hidden">
                {animationEnabled ? 'Animasi' : 'Klasik'}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={themeMode === 'dark'}
              aria-label={
                themeMode === 'dark'
                  ? 'Mode Dark (Midnight Navy Glass) aktif, klik untuk ubah ke Mode Light'
                  : 'Mode Light (Frosted Slate Mist) aktif, klik untuk ubah ke Mode Dark'
              }
              title={
                themeMode === 'dark'
                  ? 'Mode Dark: Midnight Navy Glass (klik untuk pindah ke Mode Light)'
                  : 'Mode Light: Frosted Slate Mist (klik untuk pindah ke Mode Dark)'
              }
              onClick={() => {
                const next = toggleThemeMode();
                setToastMessage(
                  next === 'dark'
                    ? 'Mode Dark aktif: Midnight Navy Glass.'
                    : 'Mode Light aktif: Frosted Slate Mist.'
                );
              }}
              className={`inline-flex items-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-lg border text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                themeMode === 'dark'
                  ? 'border-sky-500/40 bg-slate-800/90 text-sky-200 hover:bg-slate-700/90'
                  : 'border-slate-200/90 bg-white/80 text-slate-700 hover:bg-white'
              }`}
            >
              {themeMode === 'dark' ? (
                <Moon className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {themeMode === 'dark' ? 'Mode Dark' : 'Mode Light'}
              </span>
              <span className="hidden sm:inline md:hidden">
                {themeMode === 'dark' ? 'Dark' : 'Light'}
              </span>
            </button>

            <button
              type="button"
              disabled={anySheetSyncing}
              onClick={() => refreshAllLiveSheets(true)}
              aria-label="Muat Ulang Data Sheet"
              title="Muat Ulang Data Sheet"
              className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${anySheetSyncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {anySheetSyncing ? 'Memuat...' : 'Muat Ulang'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogoutPortal}
              aria-label="Keluar atau ganti akses portal"
              title="Keluar / Ganti Akses Portal"
              className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-500/15 dark:hover:text-rose-200 dark:hover:border-rose-500/40 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Keluar</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto space-y-5">
          {effectiveEditMode && (
            <div className="bg-blue-50/85 dark:bg-blue-950/60 backdrop-blur-md border border-blue-200 dark:border-blue-500/35 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-blue-950 dark:text-blue-100 space-y-0.5">
                <p className="font-semibold">Mode Edit Teks Aktif</p>
                <p className="text-blue-800 dark:text-blue-200/90">
                  Klik teks bertanda garis putus-putus di dashboard atau sidebar untuk mengubahnya secara manual. Semua perubahan tersimpan otomatis.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleResetAllTexts}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-blue-300 dark:border-blue-400/40 bg-white/90 dark:bg-slate-800 text-xs font-medium text-blue-800 dark:text-blue-200 hover:bg-blue-100/60 dark:hover:bg-slate-700 whitespace-nowrap"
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

          <AnimatedPageViewport pageKey={pageTransitionKey}>
          {activeView === 'overview' && (
            <OverviewDashboardPage
              divisionFilter={filters.division}
              selectedPeriod={filters.period}
              savedLinks={savedLinks}
              expandedDivisions={expandedDivisions}
              onToggleDivision={handleToggleDivision}
              onSelectSubmenu={handleSelectSubmenu}
              onNavigateModule={(modId) => setActiveView(modId)}
              onOpenLiveView={handleOpenLiveViewFromOverview}
              sdmDataset={sdmDataset}
              cutiDataset={cutiDataset}
              pnpDataset={pnpDataset}
              agentDataset={agentDataset}
              teamLeaderKpiDataset={teamLeaderKpiDataset}
              supportKpiDataset={supportKpiDataset}
              qadKpiDataset={qadKpiDataset}
              supervisorKpiDataset={supervisorKpiDataset}
              tudinDataset={tudinDataset}
              rekapAbsenDataset={rekapAbsenDataset}
              ccmDataset={ccmDataset}
              kpiSummary={summary}
              loadingLiveSheets={anySheetSyncing}
              texts={texts}
              isEditMode={effectiveEditMode}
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
              isEditMode={effectiveEditMode}
              onUpdateModuleTitle={(v) => handleUpdateModuleTitle('activity', v)}
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('activity', v)
              }
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
              isOwnerVerified={Boolean(ownerSession)}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
            />
          )}

          {activeView === 'performance' && (
            <PerformanceDashboardPage
              divisionFilter={filters.division}
              savedLinks={savedLinks}
              onSelectSubmenu={handleSelectSubmenu}
              texts={texts}
              isEditMode={effectiveEditMode}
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
              isOwnerVerified={Boolean(ownerSession)}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
            />
          )}

          {activeView === 'kpi-supervisor' && (
            <DivisionKpiDashboardView
              dataset={supervisorKpiDataset}
              type="supervisor"
              loading={loadingSupervisorKpi}
              error={supervisorKpiError}
              selectedPeriod={filters.period}
              onSelectMonth={handleSelectMonthFromChart}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenKpiOverview={() => {
                setActiveView('kpi-agent');
                setKpiAgentTab('overview');
              }}
              onOpenKpiDetail={() => setActiveView('agent-list')}
              onOpenOtherDivisionKpi={() => setActiveView('kpi-team-leader')}
              otherDivisionKpiLabel={texts.kpiTeamLeaderBreadcrumbName}
              onRefresh={() => loadSupervisorKpiSheet(activeInputRef.current)}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={supervisorLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
            />
          )}

          {activeView === 'kpi-team-leader' && (
            <DivisionKpiDashboardView
              dataset={teamLeaderKpiDataset}
              type="team-leader"
              loading={loadingTeamLeaderKpi}
              error={teamLeaderKpiError}
              selectedPeriod={filters.period}
              onSelectMonth={handleSelectMonthFromChart}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenKpiOverview={() => {
                setActiveView('kpi-agent');
                setKpiAgentTab('overview');
              }}
              onOpenKpiDetail={() => setActiveView('agent-list')}
              onOpenOtherDivisionKpi={() => setActiveView('kpi-supervisor')}
              otherDivisionKpiLabel={texts.kpiSupervisorBreadcrumbName}
              onRefresh={() => loadTeamLeaderKpiSheet(activeInputRef.current)}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={teamLeaderLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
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
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenAgentList={() => setActiveView('agent-list')}
              showDivisionKpis={showDivisionKpisFromOrigin}
              onOpenKpiSupport={() => setActiveView('kpi-support')}
              onOpenKpiQad={() => setActiveView('kpi-qad')}
              texts={texts}
              isEditMode={effectiveEditMode}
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
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenKpiAgent={() => {
                setActiveView('kpi-agent');
                setKpiAgentTab('overview');
              }}
              showDivisionKpis={showDivisionKpisFromOrigin}
              onOpenKpiSupport={() => setActiveView('kpi-support')}
              onOpenKpiQad={() => setActiveView('kpi-qad')}
              onRefresh={() => loadAgentSheet(activeInputRef.current)}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={agentLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
            />
          )}

          {activeView === 'kpi-support' && (
            <DivisionKpiDashboardView
              dataset={supportKpiDataset}
              type="support"
              loading={loadingSupportKpi}
              error={supportKpiError}
              selectedPeriod={filters.period}
              onSelectMonth={handleSelectMonthFromChart}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenKpiOverview={() => {
                setActiveView('kpi-agent');
                setKpiAgentTab('overview');
              }}
              onOpenKpiDetail={() => setActiveView('agent-list')}
              onOpenOtherDivisionKpi={() => setActiveView('kpi-qad')}
              otherDivisionKpiLabel={texts.kpiQadBreadcrumbName}
              onRefresh={() => loadSupportKpiSheet(activeInputRef.current)}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={supportLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
            />
          )}

          {activeView === 'kpi-qad' && (
            <DivisionKpiDashboardView
              dataset={qadKpiDataset}
              type="qad"
              loading={loadingQadKpi}
              error={qadKpiError}
              selectedPeriod={filters.period}
              onSelectMonth={handleSelectMonthFromChart}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenKpiOverview={() => {
                setActiveView('kpi-agent');
                setKpiAgentTab('overview');
              }}
              onOpenKpiDetail={() => setActiveView('agent-list')}
              onOpenOtherDivisionKpi={() => setActiveView('kpi-support')}
              otherDivisionKpiLabel={texts.kpiSupportBreadcrumbName}
              onRefresh={() => loadQadKpiSheet(activeInputRef.current)}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={qadLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
            />
          )}

          {activeView === 'pnp-list' && (
            <PnpDashboardView
              dataset={pnpDataset}
              loading={loadingPnpSheet}
              error={pnpSheetError}
              selectedPeriod={filters.period}
              onSelectMonth={handleSelectMonthFromChart}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenDivisions={() => setActiveView('divisions')}
              onRefresh={() => loadPnpSheet(activeInputRef.current)}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={pnpLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
            />
          )}

          {activeView === 'sisa-cuti' && (
            <RekapCutiDashboardView
              dataset={cutiDataset}
              loading={loadingCutiSheet}
              error={cutiSheetError}
              selectedPeriod={filters.period}
              onSelectMonth={handleSelectMonthFromChart}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenAttendance={() => setActiveView('attendance')}
              onRefresh={loadCutiSheets}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={cutiLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
            />
          )}

          {activeView === 'tudin-tushift' && (
            <TudinTusifDashboardView
              dataset={tudinDataset}
              loading={loadingTudinSheet}
              error={tudinSheetError}
              selectedPeriod={filters.period}
              onSelectMonth={handleSelectMonthFromChart}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenAttendance={() => setActiveView('attendance')}
              onRefresh={loadTudinSheets}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={tudinLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
            />
          )}

          {activeView === 'rekap-absen' && (
            <RekapAbsenDashboardView
              dataset={rekapAbsenDataset}
              loading={loadingRekapAbsen}
              error={rekapAbsenError}
              selectedPeriod={filters.period}
              onSelectMonth={handleSelectMonthFromChart}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenAttendance={() => setActiveView('attendance')}
              onRefresh={loadRekapAbsenSheets}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={rekapAbsenLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
            />
          )}

          {activeView === 'kelengkapan-sdm' && (
            <KelengkapanSdmDashboardView
              dataset={sdmDataset}
              loading={loadingSdmSheet}
              error={sdmSheetError}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenDivisions={() => setActiveView('divisions')}
              onRefresh={loadSdmSheets}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={sdmLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
            />
          )}

          {activeView === 'ccm-drive' && (
            <CcmDashboardView
              dataset={ccmDataset}
              loading={loadingCcm}
              error={ccmError}
              selectedPeriod={filters.period}
              onSelectMonth={handleSelectMonthFromChart}
              contextEyebrow={liveContextEyebrow}
              backLabel={liveBackLabel}
              onBack={handleLiveBack}
              onOpenDivisions={() => setActiveView('divisions')}
              onRefresh={() => loadCcmDrive(true)}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              lastSyncedAt={ccmLastSyncedAt}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
            />
          )}

          {activeView === 'attendance' && (
            <AttendanceDashboardPage
              divisionFilter={filters.division}
              savedLinks={savedLinks}
              onSelectSubmenu={handleSelectSubmenu}
              onOpenTudinTusif={() => {
                setActiveLiveOrigin({
                  source: 'attendance',
                  divisionId: 'support',
                  submenuId: 'sup-tudin-tushift',
                });
                setActiveView('tudin-tushift');
              }}
              tudinDataset={tudinDataset}
              onOpenRekapAbsen={() => {
                setActiveLiveOrigin({
                  source: 'attendance',
                  divisionId: 'support',
                  submenuId: 'sup-rekap-absen',
                });
                setActiveView('rekap-absen');
              }}
              rekapAbsenDataset={rekapAbsenDataset}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateModuleTitle={(v) =>
                handleUpdateModuleTitle('attendance', v)
              }
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('attendance', v)
              }
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
              isOwnerVerified={Boolean(ownerSession)}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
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
              isEditMode={effectiveEditMode}
              onUpdateModuleTitle={(v) =>
                handleUpdateModuleTitle('divisions', v)
              }
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('divisions', v)
              }
              onUpdateDivisionName={handleUpdateDivisionName}
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
              isOwnerVerified={Boolean(ownerSession)}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
              ccmDataset={ccmDataset}
              onOpenCcm={() => {
                setActiveLiveOrigin({
                  source: 'divisions-module',
                  divisionId: 'support',
                  submenuId: 'sup-ccm',
                });
                setActiveView('ccm-drive');
              }}
            />
          )}

          {activeView === 'reporting' && (
            <ReportingDashboardPage
              divisionFilter={filters.division}
              savedLinks={savedLinks}
              onSelectSubmenu={handleSelectSubmenu}
              texts={texts}
              isEditMode={effectiveEditMode}
              onUpdateModuleTitle={(v) =>
                handleUpdateModuleTitle('reporting', v)
              }
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('reporting', v)
              }
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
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
              ownerSession={ownerSession}
              onVerifyOwner={handleVerifyOwner}
              onLockOwner={handleLockOwner}
              onChangeOwnerCode={handleChangeOwnerCode}
              isEditMode={effectiveEditMode}
              onToggleEditMode={handleToggleEditMode}
              onResetTexts={handleResetAllTexts}
              onUpdateModuleTitle={(v) => handleUpdateModuleTitle('settings', v)}
              onUpdateModuleSubtitle={(v) =>
                handleUpdateModuleSubtitle('settings', v)
              }
              onRequireOwner={requestOwnerAction}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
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
              isEditMode={effectiveEditMode}
              onUpdateText={handleUpdateText}
              onUpdateDivisionName={handleUpdateDivisionName}
              onUpdateSubmenuLabel={handleUpdateSubmenuLabel}
              onUpdateSubmenuDescription={handleUpdateSubmenuDescription}
              onUpdateParameterLabel={handleUpdateParameterLabel}
              isOwnerVerified={Boolean(ownerSession)}
              onRequireOwner={requestOwnerAction}
              onRequestOpenSheetUrl={handleRequestOpenSheetUrl}
            />
          )}
          </AnimatedPageViewport>
        </main>
      </div>

      <AgentGlobalSearchModal
        open={globalSearchOpen}
        onClose={() => setGlobalSearchOpen(false)}
        profiles={unifiedAgentProfiles}
        isSyncing={anySheetSyncing}
        onNavigateTarget={handleOpenLiveViewFromOverview}
      />

      <OwnerAuthModal
        open={authModalState.open}
        reason={authModalState.reason}
        onClose={() =>
          setAuthModalState({ open: false, reason: '', pendingAction: null })
        }
        onVerify={handleVerifyOwnerFromModal}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-800 dark:border dark:border-slate-700 text-white text-xs font-medium shadow-lg max-w-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
