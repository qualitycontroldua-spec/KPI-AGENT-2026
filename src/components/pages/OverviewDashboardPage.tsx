import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  FolderKanban,
  Layers,
} from 'lucide-react';
import {
  ANALYTICS_MODULES,
  DIVISIONS_CONFIG,
  DivisionConfig,
  DivisionId,
  ModuleId,
  SubmenuItem,
  getAllSubmenus,
  getSubmenusByModule,
  isLiveBuiltInSubmenu,
} from '../../data/divisionsConfig';
import { DIVISION_THEMES, MODULE_THEMES } from '../../data/moduleThemes';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import { EditableText } from '../EditableText';

interface OverviewDashboardPageProps {
  divisionFilter: 'ALL' | DivisionId;
  savedLinks: Record<string, string>;
  expandedDivisions: Record<DivisionId, boolean>;
  onToggleDivision: (divisionId: DivisionId) => void;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  onNavigateModule: (
    moduleId:
      | 'activity'
      | 'performance'
      | 'attendance'
      | 'divisions'
      | 'reporting'
      | 'settings'
  ) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateDivisionName: (divisionId: DivisionId, name: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
}

export function OverviewDashboardPage({
  divisionFilter,
  savedLinks,
  expandedDivisions,
  onToggleDivision,
  onSelectSubmenu,
  onNavigateModule,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateDivisionName,
  onUpdateSubmenuLabel,
}: OverviewDashboardPageProps) {
  const [kpiDropdownOpen, setKpiDropdownOpen] = useState<Record<string, boolean>>({});

  const allSubmenus = getAllSubmenus();
  const connectedCount = allSubmenus.filter(
    ({ item }) => isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
  ).length;
  const readinessPct = Math.round((connectedCount / allSubmenus.length) * 100);

  const visibleDivisions =
    divisionFilter === 'ALL'
      ? DIVISIONS_CONFIG
      : DIVISIONS_CONFIG.filter((d) => d.id === divisionFilter);

  const operationalModules = ANALYTICS_MODULES.filter(
    (m) => m.id !== 'overview' && m.id !== 'settings'
  );

  const moduleChartRows = operationalModules.map((mod) => {
    const modId = mod.id as Exclude<typeof mod.id, 'overview' | 'settings'>;
    const entries = getSubmenusByModule(modId);
    const filtered =
      divisionFilter === 'ALL'
        ? entries
        : entries.filter((e) => e.division.id === divisionFilter);
    const linked = filtered.filter(
      ({ item }) => isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
    ).length;
    return {
      id: modId,
      code: mod.code,
      title: texts.moduleTitles[mod.id] ?? mod.title,
      total: filtered.length,
      linked,
    };
  });
  const maxModTotal = Math.max(1, ...moduleChartRows.map((r) => r.total));

  const theme = MODULE_THEMES.overview;

  return (
    <div className="space-y-6">
      {/* Executive Header Card */}
      <section
        className={`${theme.headerSurfaceClass} border ${theme.headerBorderClass} rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-2xs`}
      >
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div
            className={`h-10 w-10 rounded-xl ${theme.iconBoxClass} flex items-center justify-center shrink-0 mt-0.5`}
          >
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <div>
              <EditableText
                as="p"
                value={texts.hubEyebrow}
                onChange={(v) => onUpdateText('hubEyebrow', v)}
                isEditing={isEditMode}
                className={`text-xs font-semibold ${theme.eyebrowTextClass}`}
                ariaLabel="Edit label atas Executive Overview"
              />
            </div>
            <div>
              <EditableText
                as="h2"
                value={texts.hubTitle}
                onChange={(v) => onUpdateText('hubTitle', v)}
                isEditing={isEditMode}
                className="text-xl font-bold tracking-tight text-slate-900"
                ariaLabel="Edit judul Main Dashboard"
              />
            </div>
            <div>
              <EditableText
                as="p"
                multiline
                value={texts.hubSubtitle}
                onChange={(v) => onUpdateText('hubSubtitle', v)}
                isEditing={isEditMode}
                className="text-xs text-slate-600"
                ariaLabel="Edit subjudul Main Dashboard"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateModule('settings')}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            <span>
              {connectedCount}/{allSubmenus.length} Sumber Sheets
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateModule('performance')}
            className={`inline-flex items-center gap-2 h-9 px-4 rounded-lg ${theme.primaryButtonClass} text-xs font-semibold transition-colors whitespace-nowrap`}
          >
            <span>{texts.hubQuickKpiLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 4 Portal Executive KPI Cards (No KPI Agent 2026 split data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Divisi QC2 Aktif</span>
            <FolderKanban className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {visibleDivisions.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Supervisor · Team Leader · Support · QAD
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Sub-Menu Portal</span>
            <Layers className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {visibleDivisions.reduce((acc, d) => acc + d.items.length, 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tersebar di {operationalModules.length} modul analitik
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Sumber Sheets Terhubung</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {connectedCount}/{allSubmenus.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {readinessPct}% kesiapan koneksi data
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Modul Analisis</span>
            <BarChart3 className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {operationalModules.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Activity · Performance · Attendance · HR · Report
          </p>
        </div>
      </div>

      {/* Looker Studio Multi-Chart Analytics Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-start">
        <section className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Distribusi Sub-Menu per Modul Analitik (02 – 06)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik modul di bawah untuk langsung membuka halaman dashboard terkait.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {moduleChartRows.map((row) => {
              const rowTheme = MODULE_THEMES[row.id as ModuleId];
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() =>
                    onNavigateModule(
                      row.id as
                        | 'activity'
                        | 'performance'
                        | 'attendance'
                        | 'divisions'
                        | 'reporting'
                    )
                  }
                  className="w-full text-left rounded-lg px-2.5 py-2 border border-transparent hover:border-slate-200 hover:bg-slate-50/80 transition-all space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold text-slate-800 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-5 rounded text-[10px] font-mono tabular-nums font-semibold ${rowTheme.codeBadgeActiveClass}`}
                      >
                        {row.code}
                      </span>
                      <span>{row.title}</span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {row.total} menu · {row.linked} terhubung
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full ${rowTheme.barFillClass} rounded transition-all duration-200`}
                      style={{
                        width: `${Math.max(5, Math.round((row.total / maxModTotal) * 100))}%`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="space-y-4">
          {/* Division Sub-menu Connectivity Chart */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Koneksi Google Sheets Divisi
              </h3>
              <button
                type="button"
                onClick={() => onNavigateModule('divisions')}
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                Detail Divisi
              </button>
            </div>

            <div className="space-y-3">
              {DIVISIONS_CONFIG.map((division) => {
                const divName = texts.divisionNames[division.id] ?? division.name;
                const divTheme = DIVISION_THEMES[division.id];
                const linked = division.items.filter(
                  (item) =>
                    isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
                ).length;
                const pct = Math.round((linked / division.items.length) * 100);
                return (
                  <div key={division.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{divName}</span>
                      <span className="font-mono tabular-nums text-slate-500">
                        {linked}/{division.items.length} menu
                      </span>
                    </div>
                    <div className="h-2 w-full rounded bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full ${divTheme.barFillClass} rounded transition-all duration-200`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Portal Structure Guide */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Navigasi KPI &amp; Sumber Data
            </h3>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Dashboard lengkap <strong>{texts.kpiBreadcrumbName}</strong> tersimpan utuh di dalam dropdown{' '}
                  <strong>{texts.performanceKpiDropdownLabel}</strong> (pada menu 03. Performance atau divisi Team Leader).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-blue-600 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Setiap sub-menu divisi dapat dihubungkan langsung ke Google Spreadsheets masing-masing melalui kartu di bawah atau halaman 07. Settings.
                </span>
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* Direct Access to 4 Divisions & Sub-menus */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center gap-3">
          <span className={`h-1.5 w-6 rounded-full ${theme.dividerAccentClass} shrink-0`} />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
            Akses Cepat 4 Divisi &amp; Sub-Menu
          </h3>
          <div className="h-px flex-1 bg-slate-200" />
        </div>
        <p className="text-xs text-slate-500">
          Klik sub-menu untuk membuka workspace Google Spreadsheet, atau klik{' '}
          {texts.performanceKpiDropdownLabel} pada Team Leader untuk membuka{' '}
          {texts.kpiBreadcrumbName}.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {visibleDivisions.map((division) => {
            const isOpen = Boolean(expandedDivisions[division.id]);
            const divTitle = texts.divisionNames[division.id] ?? division.name;
            const divTheme = DIVISION_THEMES[division.id];

            return (
              <div
                key={division.id}
                id={`division-card-${division.id}`}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:shadow-sm transition-shadow"
              >
                <div
                  className={`w-full min-h-[46px] px-4 py-2.5 ${divTheme.headerBgClass} text-white flex items-center justify-between gap-3`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {isEditMode ? (
                      <EditableText
                        value={divTitle}
                        onChange={(v) => onUpdateDivisionName(division.id, v)}
                        isEditing={true}
                        className="text-sm font-semibold text-white border-cyan-300/80 bg-white/10 hover:bg-white/20"
                        ariaLabel={`Edit nama divisi ${divTitle}`}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleDivision(division.id)}
                        className="text-sm font-semibold truncate text-left hover:underline"
                      >
                        {divTitle}
                      </button>
                    )}
                    <span className="text-xs text-slate-300 whitespace-nowrap">
                      · {division.items.length} menu
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleDivision(division.id)}
                    aria-expanded={isOpen}
                    className="text-xs text-slate-200 hover:text-white px-2 py-1 rounded hover:bg-white/10 whitespace-nowrap"
                  >
                    {isOpen ? 'Tutup' : 'Lihat Menu'}
                  </button>
                </div>

                {isOpen && (
                  <div className="divide-y divide-slate-100">
                    {division.items.map((item) => {
                      const itemLabel = texts.submenuLabels[item.id] ?? item.label;
                      const groupKey = item.parentGroup;
                      const isLiveDirect = isLiveBuiltInSubmenu(item);
                      const hasSavedLink = Boolean(savedLinks[item.id]);

                      if (groupKey) {
                        const groupItems = division.items.filter(
                          (i) => i.parentGroup === groupKey
                        );
                        if (groupItems[0]?.id !== item.id) {
                          return null;
                        }

                        const groupLabel =
                          groupKey === 'performance-kpi'
                            ? texts.performanceKpiDropdownLabel
                            : 'KPI 2026';
                        const isGroupExpanded = Boolean(kpiDropdownOpen[groupKey]);

                        return (
                          <div key={groupKey} className="bg-slate-50/50">
                            <button
                              type="button"
                              onClick={() =>
                                setKpiDropdownOpen((prev) => ({
                                  ...prev,
                                  [groupKey]: !prev[groupKey],
                                }))
                              }
                              aria-expanded={isGroupExpanded}
                              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-100/80 transition-colors"
                            >
                              <span className="truncate">{groupLabel}</span>
                              <span className="flex items-center gap-1.5 shrink-0 text-xs text-slate-500">
                                <span>{groupItems.length} menu</span>
                                {isGroupExpanded ? (
                                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </span>
                            </button>

                            {isGroupExpanded && (
                              <div className="bg-blue-50/60 border-t border-blue-100 divide-y divide-blue-100/80">
                                {groupItems.map((child) => {
                                  const childLabel =
                                    texts.submenuLabels[child.id] ?? child.label;
                                  if (isEditMode) {
                                    return (
                                      <div
                                        key={child.id}
                                        className="pl-7 pr-4 py-2 flex items-center justify-between gap-2 text-sm"
                                      >
                                        <EditableText
                                          value={childLabel}
                                          onChange={(v) =>
                                            onUpdateSubmenuLabel(child.id, v)
                                          }
                                          isEditing={true}
                                          ariaLabel={`Edit nama sub-menu ${childLabel}`}
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onSelectSubmenu(division, child)
                                          }
                                          className="text-xs font-medium text-blue-700 hover:underline shrink-0"
                                        >
                                          Buka
                                        </button>
                                      </div>
                                    );
                                  }

                                  return (
                                    <button
                                      key={child.id}
                                      type="button"
                                      onClick={() =>
                                        onSelectSubmenu(division, child)
                                      }
                                      className="w-full pl-7 pr-4 py-2.5 flex items-center justify-between gap-3 text-left text-sm font-semibold text-blue-900 hover:bg-blue-100/70 transition-colors"
                                    >
                                      <span className="truncate">{childLabel}</span>
                                      <span className="flex items-center gap-2 shrink-0 text-xs">
                                        <span className="text-blue-700 font-medium">
                                          Live Sheets
                                        </span>
                                        <ArrowRight
                                          className="h-3.5 w-3.5 text-blue-700"
                                          aria-hidden="true"
                                        />
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      }

                      if (isEditMode) {
                        return (
                          <div
                            key={item.id}
                            className="px-4 py-2 flex items-center justify-between gap-2 text-sm"
                          >
                            <EditableText
                              value={itemLabel}
                              onChange={(v) => onUpdateSubmenuLabel(item.id, v)}
                              isEditing={true}
                              ariaLabel={`Edit nama sub-menu ${itemLabel}`}
                            />
                            <button
                              type="button"
                              onClick={() => onSelectSubmenu(division, item)}
                              className="text-xs font-medium text-blue-700 hover:underline shrink-0"
                            >
                              Buka
                            </button>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectSubmenu(division, item)}
                          className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left text-sm transition-colors ${
                            isLiveDirect
                              ? 'font-medium text-blue-900 bg-blue-50/30 hover:bg-blue-50'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate">{itemLabel}</span>
                          <span className="flex items-center gap-2 shrink-0 text-xs">
                            {isLiveDirect ? (
                              <span className="text-blue-700 font-medium">
                                Live Sheets
                              </span>
                            ) : hasSavedLink ? (
                              <span className="text-emerald-700">Terhubung</span>
                            ) : null}
                            <ArrowRight
                              className={`h-3.5 w-3.5 ${
                                isLiveDirect ? 'text-blue-700' : 'text-slate-400'
                              }`}
                              aria-hidden="true"
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
