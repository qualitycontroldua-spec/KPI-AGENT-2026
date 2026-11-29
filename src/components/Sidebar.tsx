import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Users,
  X,
} from 'lucide-react';
import {
  ANALYTICS_MODULES,
  DIVISIONS_CONFIG,
  DivisionId,
  ModuleId,
  getAllSubmenus,
  isLiveBuiltInSubmenu,
} from '../data/divisionsConfig';
import { DIVISION_THEMES, MODULE_THEMES } from '../data/moduleThemes';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { PublicSheetSource } from '../types/kpi';
import { EditableText } from './EditableText';

export type NavTab = 'overview' | 'parameters';
export type AppView =
  | ModuleId
  | 'submenu'
  | 'kpi-supervisor'
  | 'kpi-team-leader'
  | 'kpi-agent'
  | 'agent-list'
  | 'kpi-support'
  | 'kpi-qad'
  | 'pnp-list'
  | 'sisa-cuti'
  | 'kelengkapan-sdm'
  | 'tudin-tushift'
  | 'rekap-absen'
  | 'ccm-drive';

interface SidebarProps {
  activeView: AppView;
  activeDivisionId: DivisionId | null;
  onSelectModule: (moduleId: ModuleId) => void;
  onSelectDivision: (divisionId: DivisionId) => void;
  onSelectKpiSupervisor: () => void;
  onSelectKpiTeamLeader: () => void;
  onSelectKpiAgent: () => void;
  onSelectAgentList: () => void;
  onSelectKpiSupport: () => void;
  onSelectKpiQad: () => void;
  savedLinks: Record<string, string>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  publicSource: PublicSheetSource | null;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateModuleTitle: (moduleId: ModuleId, title: string) => void;
  onUpdateDivisionName: (divisionId: DivisionId, name: string) => void;
  onUpdatePerformanceKpiLabel: (label: string) => void;
}

const MODULE_ICONS: Record<ModuleId, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  activity: ClipboardList,
  performance: BarChart3,
  attendance: CalendarCheck,
  divisions: Users,
  reporting: FileText,
  settings: Settings,
};

export function Sidebar({
  activeView,
  activeDivisionId,
  onSelectModule,
  onSelectDivision,
  onSelectKpiSupervisor,
  onSelectKpiTeamLeader,
  onSelectKpiAgent,
  onSelectAgentList,
  onSelectKpiSupport,
  onSelectKpiQad,
  savedLinks,
  mobileOpen,
  onCloseMobile,
  publicSource,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateModuleTitle,
  onUpdateDivisionName,
  onUpdatePerformanceKpiLabel,
}: SidebarProps) {
  const isKpiViewActive =
    activeView === 'kpi-supervisor' ||
    activeView === 'kpi-team-leader' ||
    activeView === 'kpi-agent' ||
    activeView === 'agent-list' ||
    activeView === 'kpi-support' ||
    activeView === 'kpi-qad';

  const [perfKpiDropdownOpen, setPerfKpiDropdownOpen] = useState(isKpiViewActive);

  const allSubmenus = getAllSubmenus();
  const connectedCount = allSubmenus.filter(
    ({ item }) => isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
  ).length;
  const connectedPct =
    allSubmenus.length > 0
      ? Math.round((connectedCount / allSubmenus.length) * 100)
      : 0;

  const kpiSupervisorLabel =
    texts.submenuLabels['spv-kpi-supervisor'] ?? texts.kpiSupervisorBreadcrumbName;
  const kpiLeaderLabel =
    texts.submenuLabels['tl-kpi-leader'] ?? texts.kpiTeamLeaderBreadcrumbName;
  const kpiAgentLabel =
    texts.submenuLabels['tl-kpi-agent-2026'] ?? texts.kpiBreadcrumbName;
  const agentListLabel =
    texts.submenuLabels['tl-agent-2026'] ?? texts.agentBreadcrumbName;
  const kpiSupportLabel =
    texts.submenuLabels['sup-kpi-support'] ?? texts.kpiSupportBreadcrumbName;
  const kpiQadLabel =
    texts.submenuLabels['sup-kpi-qad'] ?? texts.kpiQadBreadcrumbName;

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white/74 dark:bg-slate-900/75 backdrop-blur-md border-r border-white/70 dark:border-slate-700/60 overflow-y-auto transition-colors">
      <div>
        <div className="flex min-h-16 items-center justify-between px-5 py-3 bg-[#0f295c]/95 dark:bg-[#09142c]/95 text-white border-b border-[#193b7a] dark:border-slate-800/80 gap-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <div>
              <EditableText
                as="span"
                value={texts.brandTitle}
                onChange={(v) => onUpdateText('brandTitle', v)}
                isEditing={isEditMode}
                className="text-base font-bold tracking-tight text-white border-cyan-300/80 bg-white/10 hover:bg-white/20"
                ariaLabel="Edit judul portal"
              />
            </div>
            <div>
              <EditableText
                as="span"
                value={texts.brandSubtitle}
                onChange={(v) => onUpdateText('brandSubtitle', v)}
                isEditing={isEditMode}
                className="text-[11px] text-blue-200 border-cyan-300/80 bg-white/10 hover:bg-white/20"
                ariaLabel="Edit subjudul portal"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu navigasi"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-blue-100 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Navigasi utama" className="p-3 space-y-4">
          {/* Looker Studio 01 - 07 Modules */}
          <div className="space-y-1">
            <div className="px-3 pb-1">
              <EditableText
                as="p"
                value={texts.sidebarKpiSectionTitle}
                onChange={(v) => onUpdateText('sidebarKpiSectionTitle', v)}
                isEditing={isEditMode}
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                ariaLabel="Edit judul menu analisis"
              />
            </div>

            {ANALYTICS_MODULES.map((mod) => {
              const Icon = MODULE_ICONS[mod.id];
              const theme = MODULE_THEMES[mod.id];
              const isActive =
                activeView === mod.id ||
                (mod.id === 'performance' && isKpiViewActive) ||
                (mod.id === 'attendance' &&
                  (activeView === 'sisa-cuti' ||
                    activeView === 'tudin-tushift' ||
                    activeView === 'rekap-absen')) ||
                (mod.id === 'divisions' &&
                  (activeView === 'kelengkapan-sdm' ||
                    activeView === 'pnp-list' ||
                    activeView === 'ccm-drive'));
              const modTitle = texts.moduleTitles[mod.id] ?? mod.title;
              const isPerformance = mod.id === 'performance';

              return (
                <div key={mod.id} className="space-y-1">
                  {isEditMode ? (
                    <div
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive ? theme.sidebarActiveClass : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-5 rounded text-[10px] font-mono tabular-nums font-semibold shrink-0 ${
                            isActive
                              ? theme.codeBadgeActiveClass
                              : 'bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {mod.code}
                        </span>
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? theme.eyebrowTextClass : 'text-slate-400 dark:text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <EditableText
                          value={modTitle}
                          onChange={(v) => onUpdateModuleTitle(mod.id, v)}
                          isEditing={true}
                          className="text-sm font-medium"
                          ariaLabel={`Edit nama menu ${modTitle}`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectModule(mod.id);
                          onCloseMobile();
                        }}
                        aria-label={`Buka ${modTitle}`}
                        className="p-1 rounded text-slate-500 dark:text-slate-400 hover:bg-blue-100 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-300 shrink-0"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectModule(mod.id);
                        onCloseMobile();
                      }}
                      aria-current={activeView === mod.id ? 'page' : undefined}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isActive
                          ? theme.sidebarActiveClass
                          : `text-slate-700 dark:text-slate-300 ${theme.sidebarHoverClass}`
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-6 h-5 rounded text-[10px] font-mono tabular-nums font-semibold shrink-0 transition-colors ${
                          isActive
                            ? theme.codeBadgeActiveClass
                            : 'bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {mod.code}
                      </span>
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? theme.eyebrowTextClass : 'text-slate-400 dark:text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{modTitle}</span>
                    </button>
                  )}

                  {/* Expandable Sub-Menu Dropdown: Performance KPI -> KPI Agent 2026 */}
                  {isPerformance && (
                    <div className="pl-6 space-y-1">
                      {isEditMode ? (
                        <div className="flex items-center justify-between gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100/75 dark:bg-slate-800/75">
                          <EditableText
                            value={texts.performanceKpiDropdownLabel}
                            onChange={onUpdatePerformanceKpiLabel}
                            isEditing={true}
                            className="text-xs font-medium"
                            ariaLabel="Edit nama dropdown Performance KPI"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPerfKpiDropdownOpen((prev) => !prev)
                            }
                            aria-expanded={perfKpiDropdownOpen}
                            aria-label="Toggle dropdown Performance KPI"
                            className="p-0.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                          >
                            {perfKpiDropdownOpen ? (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPerfKpiDropdownOpen((prev) => !prev)}
                          aria-expanded={perfKpiDropdownOpen}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                            isKpiViewActive
                              ? 'text-blue-700 dark:text-blue-200 bg-blue-50/80 dark:bg-blue-500/20'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <span className="truncate">
                            {texts.performanceKpiDropdownLabel}
                          </span>
                          {perfKpiDropdownOpen ? (
                            <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      )}

                      {perfKpiDropdownOpen && (
                        <div className="pl-3 border-l border-slate-300/70 dark:border-slate-700 ml-2 space-y-1">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectKpiSupervisor();
                              onCloseMobile();
                            }}
                            aria-current={
                              activeView === 'kpi-supervisor' ? 'page' : undefined
                            }
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                              activeView === 'kpi-supervisor'
                                ? 'bg-[#0f295c] dark:bg-blue-600 text-white'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <span className="truncate">{kpiSupervisorLabel}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectKpiTeamLeader();
                              onCloseMobile();
                            }}
                            aria-current={
                              activeView === 'kpi-team-leader' ? 'page' : undefined
                            }
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                              activeView === 'kpi-team-leader'
                                ? 'bg-[#0f295c] dark:bg-blue-600 text-white'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <span className="truncate">{kpiLeaderLabel}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectKpiAgent();
                              onCloseMobile();
                            }}
                            aria-current={
                              activeView === 'kpi-agent' ? 'page' : undefined
                            }
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                              activeView === 'kpi-agent'
                                ? 'bg-[#0f295c] dark:bg-blue-600 text-white'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <span className="truncate">{kpiAgentLabel}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectAgentList();
                              onCloseMobile();
                            }}
                            aria-current={
                              activeView === 'agent-list' ? 'page' : undefined
                            }
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                              activeView === 'agent-list'
                                ? 'bg-[#0f295c] dark:bg-blue-600 text-white'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <span className="truncate">{agentListLabel}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectKpiSupport();
                              onCloseMobile();
                            }}
                            aria-current={
                              activeView === 'kpi-support' ? 'page' : undefined
                            }
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                              activeView === 'kpi-support'
                                ? 'bg-[#0f295c] dark:bg-blue-600 text-white'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <span className="truncate">{kpiSupportLabel}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectKpiQad();
                              onCloseMobile();
                            }}
                            aria-current={
                              activeView === 'kpi-qad' ? 'page' : undefined
                            }
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                              activeView === 'kpi-qad'
                                ? 'bg-[#0f295c] dark:bg-blue-600 text-white'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <span className="truncate">{kpiQadLabel}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 4 Divisi Shortcut */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-700/60 space-y-1">
            <div className="px-3 pb-1">
              <EditableText
                as="p"
                value={texts.sidebarDivisionsSectionTitle}
                onChange={(v) =>
                  onUpdateText('sidebarDivisionsSectionTitle', v)
                }
                isEditing={isEditMode}
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500"
                ariaLabel="Edit judul seksi 4 divisi"
              />
            </div>

            {DIVISIONS_CONFIG.map((division) => {
              const isHighlighted = activeDivisionId === division.id;
              const divName = texts.divisionNames[division.id] ?? division.name;
              const divTheme = DIVISION_THEMES[division.id];

              if (isEditMode) {
                return (
                  <div
                    key={division.id}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${
                      isHighlighted ? divTheme.sidebarActiveClass : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0 flex-1">
                      <FolderKanban
                        className={`h-4 w-4 shrink-0 ${divTheme.iconColorClass}`}
                        aria-hidden="true"
                      />
                      <EditableText
                        value={divName}
                        onChange={(v) => onUpdateDivisionName(division.id, v)}
                        isEditing={true}
                        className="text-sm font-medium"
                        ariaLabel={`Edit nama divisi ${divName}`}
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDivision(division.id);
                        onCloseMobile();
                      }}
                      aria-label={`Buka divisi ${divName}`}
                      className="p-1 rounded text-slate-500 dark:text-slate-400 hover:bg-blue-100 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-300 shrink-0"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              }

              return (
                <button
                  key={division.id}
                  type="button"
                  onClick={() => {
                    onSelectDivision(division.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isHighlighted
                      ? divTheme.sidebarActiveClass
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <FolderKanban
                      className={`h-4 w-4 shrink-0 ${divTheme.iconColorClass}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{divName}</span>
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                    {division.items.length}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200/80 dark:border-slate-700/60 space-y-3">
        <div className="space-y-1">
          <EditableText
            as="p"
            value={texts.sidebarProgressLabel}
            onChange={(v) => onUpdateText('sidebarProgressLabel', v)}
            isEditing={isEditMode}
            className="text-xs font-medium text-slate-700 dark:text-slate-200"
            ariaLabel="Edit judul koneksi sumber data"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {connectedCount}/{allSubmenus.length} sub-menu terhubung ·{' '}
            {connectedPct}%
          </p>
          <div
            className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden mt-2"
            role="progressbar"
            aria-valuenow={connectedCount}
            aria-valuemin={0}
            aria-valuemax={allSubmenus.length}
            aria-label="Persentase koneksi Google Sheets sub-menu"
          >
            <div
              className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-200"
              style={{ width: `${connectedPct}%` }}
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
          <FileSpreadsheet
            className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
              publicSource ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
            }`}
            aria-hidden="true"
          />
          <span>
            {publicSource
              ? `Terhubung ke Google Sheets · ${publicSource.lastSyncedAt}`
              : 'Menghubungkan ke Google Sheets...'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
