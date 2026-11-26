import {
  ArrowRight,
  BarChart3,
  FileSpreadsheet,
  FolderKanban,
  Home,
  LayoutDashboard,
  X,
} from 'lucide-react';
import { DIVISIONS_CONFIG, DivisionId } from '../data/divisionsConfig';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { DashboardSummary, PublicSheetSource } from '../types/kpi';
import { EditableText } from './EditableText';

export type NavTab = 'overview' | 'parameters';
export type AppView = 'hub' | 'kpi-agent' | 'submenu';

interface SidebarProps {
  activeView: AppView;
  activeKpiTab: NavTab;
  activeDivisionId: DivisionId | null;
  onSelectHub: () => void;
  onSelectKpiTab: (tab: NavTab) => void;
  onSelectDivision: (divisionId: DivisionId) => void;
  summary: DashboardSummary;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  publicSource: PublicSheetSource | null;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateDivisionName: (divisionId: DivisionId, name: string) => void;
}

export function Sidebar({
  activeView,
  activeKpiTab,
  activeDivisionId,
  onSelectHub,
  onSelectKpiTab,
  onSelectDivision,
  summary,
  mobileOpen,
  onCloseMobile,
  publicSource,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateDivisionName,
}: SidebarProps) {
  const kpiNavItems: {
    id: NavTab;
    label: string;
    textKey: 'sidebarKpiOverviewLabel' | 'sidebarKpiParametersLabel';
    icon: typeof LayoutDashboard;
  }[] = [
    {
      id: 'overview',
      label: texts.sidebarKpiOverviewLabel,
      textKey: 'sidebarKpiOverviewLabel',
      icon: LayoutDashboard,
    },
    {
      id: 'parameters',
      label: texts.sidebarKpiParametersLabel,
      textKey: 'sidebarKpiParametersLabel',
      icon: BarChart3,
    },
  ];

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 overflow-y-auto">
      <div>
        <div className="flex min-h-16 items-center justify-between px-5 py-2.5 border-b border-slate-200 gap-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <div>
              <EditableText
                as="span"
                value={texts.brandTitle}
                onChange={(v) => onUpdateText('brandTitle', v)}
                isEditing={isEditMode}
                className="text-base font-bold tracking-tight text-slate-900"
                ariaLabel="Edit judul portal"
              />
            </div>
            <div>
              <EditableText
                as="span"
                value={texts.brandSubtitle}
                onChange={(v) => onUpdateText('brandSubtitle', v)}
                isEditing={isEditMode}
                className="text-[11px] text-slate-500"
                ariaLabel="Edit subjudul portal"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu navigasi"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Navigasi utama" className="p-3 space-y-5">
          {/* Main Hub */}
          <div className="space-y-1">
            {isEditMode ? (
              <div
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                  activeView === 'hub' ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <Home className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                  <EditableText
                    value={texts.sidebarHubLabel}
                    onChange={(v) => onUpdateText('sidebarHubLabel', v)}
                    isEditing={true}
                    className="text-sm font-medium"
                    ariaLabel="Edit label menu Dashboard Utama"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectHub();
                    onCloseMobile();
                  }}
                  aria-label="Buka Dashboard Utama"
                  className="p-1 rounded text-slate-500 hover:bg-blue-100 hover:text-blue-700 shrink-0"
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSelectHub();
                  onCloseMobile();
                }}
                aria-current={activeView === 'hub' ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  activeView === 'hub'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Home
                  className={`h-4 w-4 shrink-0 ${
                    activeView === 'hub' ? 'text-blue-600' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{texts.sidebarHubLabel}</span>
              </button>
            )}
          </div>

          {/* KPI Agent 2026 Direct Section */}
          <div className="space-y-1">
            <div className="px-3">
              <EditableText
                as="p"
                value={texts.sidebarKpiSectionTitle}
                onChange={(v) => onUpdateText('sidebarKpiSectionTitle', v)}
                isEditing={isEditMode}
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                ariaLabel="Edit judul seksi KPI sidebar"
              />
            </div>
            {kpiNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeView === 'kpi-agent' && activeKpiTab === item.id;

              if (isEditMode) {
                return (
                  <div
                    key={item.id}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-blue-600' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <EditableText
                        value={item.label}
                        onChange={(v) => onUpdateText(item.textKey, v)}
                        isEditing={true}
                        className="text-sm font-medium"
                        ariaLabel={`Edit label menu ${item.label}`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectKpiTab(item.id);
                        onCloseMobile();
                      }}
                      aria-label={`Buka ${item.label}`}
                      className="p-1 rounded text-slate-500 hover:bg-blue-100 hover:text-blue-700 shrink-0"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectKpiTab(item.id);
                    onCloseMobile();
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-blue-600' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* 4 Divisi Shortcut */}
          <div className="space-y-1">
            <div className="px-3">
              <EditableText
                as="p"
                value={texts.sidebarDivisionsSectionTitle}
                onChange={(v) =>
                  onUpdateText('sidebarDivisionsSectionTitle', v)
                }
                isEditing={isEditMode}
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                ariaLabel="Edit judul seksi 4 divisi"
              />
            </div>
            {DIVISIONS_CONFIG.map((division) => {
              const isHighlighted = activeDivisionId === division.id;
              const divName = texts.divisionNames[division.id] ?? division.name;

              if (isEditMode) {
                return (
                  <div
                    key={division.id}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${
                      isHighlighted ? 'bg-slate-100 text-slate-900' : 'text-slate-600'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0 flex-1">
                      <FolderKanban
                        className={`h-4 w-4 shrink-0 ${
                          isHighlighted ? 'text-blue-600' : 'text-slate-400'
                        }`}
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
                      className="p-1 rounded text-slate-500 hover:bg-blue-100 hover:text-blue-700 shrink-0"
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
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isHighlighted
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <FolderKanban
                      className={`h-4 w-4 shrink-0 ${
                        isHighlighted ? 'text-blue-600' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{divName}</span>
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    {division.items.length}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 space-y-3">
        <div className="space-y-1">
          <EditableText
            as="p"
            value={texts.sidebarProgressLabel}
            onChange={(v) => onUpdateText('sidebarProgressLabel', v)}
            isEditing={isEditMode}
            className="text-xs font-medium text-slate-700"
            ariaLabel="Edit judul progres kelengkapan data"
          />
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            {summary.completedMonths}/{summary.totalMonths} bulan lengkap ·{' '}
            {summary.filledRows}/{summary.totalRows} entri
          </p>
          <div
            className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden mt-2"
            role="progressbar"
            aria-valuenow={summary.filledRows}
            aria-valuemin={0}
            aria-valuemax={summary.totalRows}
            aria-label="Persentase kelengkapan entri KPI 2026"
          >
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{
                width: `${
                  summary.totalRows > 0
                    ? Math.round((summary.filledRows / summary.totalRows) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
          <FileSpreadsheet
            className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
              publicSource ? 'text-emerald-600' : 'text-slate-400'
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
