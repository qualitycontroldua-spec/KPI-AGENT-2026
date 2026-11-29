import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  Layers,
  Target,
} from 'lucide-react';
import {
  DIVISIONS_CONFIG,
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  findDivisionAndSubmenu,
  getSubmenusByModule,
  isKpiSubmenu,
  isLiveBuiltInSubmenu,
} from '../../data/divisionsConfig';
import { DIVISION_THEMES, MODULE_THEMES } from '../../data/moduleThemes';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import { EditableText } from '../EditableText';
import { SubmenuModuleGrid } from '../SubmenuModuleGrid';

interface PerformanceDashboardPageProps {
  divisionFilter: 'ALL' | DivisionId;
  savedLinks: Record<string, string>;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateModuleTitle: (title: string) => void;
  onUpdateModuleSubtitle: (subtitle: string) => void;
  onUpdatePerformanceKpiLabel: (label: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
  lastSyncedAt: string | null;
  isOwnerVerified: boolean;
  onRequestOpenSheetUrl: (url: string) => void;
}

export function PerformanceDashboardPage({
  divisionFilter,
  savedLinks,
  onSelectSubmenu,
  texts,
  isEditMode,
  onUpdateModuleTitle,
  onUpdateModuleSubtitle,
  onUpdatePerformanceKpiLabel,
  onUpdateSubmenuLabel,
  lastSyncedAt,
  isOwnerVerified,
  onRequestOpenSheetUrl,
}: PerformanceDashboardPageProps) {
  const [perfKpiDropdownOpen, setPerfKpiDropdownOpen] = useState(false);

  const allPerfEntries = getSubmenusByModule('performance');
  const filteredAllPerf =
    divisionFilter === 'ALL'
      ? allPerfEntries
      : allPerfEntries.filter((e) => e.division.id === divisionFilter);

  // Exclude items inside KPI dropdowns (performance-kpi / supervisor-kpi / support-kpi)
  const gridEntries = filteredAllPerf.filter(
    ({ item }) => item.parentGroup === undefined
  );

  // Choose canonical KPI dropdown entries according to divisionFilter (NEVER includes PNP!)
  const kpiSupervisorMatch =
    divisionFilter === 'support'
      ? findDivisionAndSubmenu('support', 'sup-kpi-supervisor')
      : findDivisionAndSubmenu('supervisor', 'spv-kpi-supervisor');

  const kpiLeaderMatch =
    divisionFilter === 'supervisor'
      ? findDivisionAndSubmenu('supervisor', 'spv-kpi-leader')
      : divisionFilter === 'support'
        ? findDivisionAndSubmenu('support', 'sup-kpi-leader')
        : findDivisionAndSubmenu('team-leader', 'tl-kpi-leader');

  const kpiAgentOverviewMatch =
    divisionFilter === 'supervisor'
      ? findDivisionAndSubmenu('supervisor', 'spv-kpi-agent-overview')
      : divisionFilter === 'support'
        ? findDivisionAndSubmenu('support', 'sup-kpi-agent-overview')
        : findDivisionAndSubmenu('team-leader', 'tl-kpi-agent-2026');

  const kpiAgentDetailMatch =
    divisionFilter === 'supervisor'
      ? findDivisionAndSubmenu('supervisor', 'spv-kpi-agent-detail')
      : divisionFilter === 'support'
        ? findDivisionAndSubmenu('support', 'sup-kpi-agent-detail')
        : findDivisionAndSubmenu('team-leader', 'tl-agent-2026');

  const kpiSupportMatch =
    divisionFilter === 'supervisor'
      ? findDivisionAndSubmenu('supervisor', 'spv-kpi-support')
      : findDivisionAndSubmenu('support', 'sup-kpi-support');

  const kpiQadMatch =
    divisionFilter === 'supervisor'
      ? findDivisionAndSubmenu('supervisor', 'spv-kpi-qad')
      : findDivisionAndSubmenu('support', 'sup-kpi-qad');

  // Team Leader ONLY gets KPI Leader + KPI Agent Overview + KPI Agent Detail
  // Supervisor, Support, and ALL get all 6 separated KPIs (never PNP!)
  const showDivisionKpis =
    divisionFilter === 'ALL' ||
    divisionFilter === 'supervisor' ||
    divisionFilter === 'support';

  const dropdownKpiItems = [
    showDivisionKpis && kpiSupervisorMatch
      ? {
          match: kpiSupervisorMatch,
          sheetTag: 'KPI_SUPERVISOR',
          desc: 'Pencapaian KPI Supervisor QC2 (Attendance, Pemenuhan KPI, Kualitas Team, & Improvement Project).',
          primary: false,
        }
      : null,
    kpiLeaderMatch
      ? {
          match: kpiLeaderMatch,
          sheetTag: 'KPI_TEAM_LEADER',
          desc: 'Pencapaian KPI individual Team Leader QC2 (Attendance, Target Harian, Quality Score, & Coaching Team).',
          primary: false,
        }
      : null,
    kpiAgentOverviewMatch
      ? {
          match: kpiAgentOverviewMatch,
          sheetTag: 'KPI_AGENT_OVERVIEW',
          desc: 'Ringkasan & Analisis Parameter bulanan KPI Agent Overview 2026.',
          primary: true,
        }
      : null,
    kpiAgentDetailMatch
      ? {
          match: kpiAgentDetailMatch,
          sheetTag: 'KPI_AGENT_DETAIL',
          desc: 'Data performa individual per Agent, Ranking YTD, Team Leader, dan rincian 12 bulan.',
          primary: false,
        }
      : null,
    showDivisionKpis && kpiSupportMatch
      ? {
          match: kpiSupportMatch,
          sheetTag: 'KPI_SUPPORT',
          desc: 'Pencapaian KPI individual tim Support (Kehadiran, SLA Rekap, Akurasi Data, CCM, Respon Time, & Laporan).',
          primary: false,
        }
      : null,
    showDivisionKpis && kpiQadMatch
      ? {
          match: kpiQadMatch,
          sheetTag: 'KPI_QAD',
          desc: 'Pencapaian KPI individual tim QAD (Kehadiran, Tapping, Improvement Buddy, Quality Layanan, Akurasi, QCO, & Kalibrasi).',
          primary: false,
        }
      : null,
  ].filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const showPerfKpiDropdown =
    dropdownKpiItems.length > 0 && divisionFilter !== 'qad';

  const connectedCount = filteredAllPerf.filter(
    ({ item }) => isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
  ).length;
  const kpiEvalCount = filteredAllPerf.filter(
    ({ item }) => isKpiSubmenu(item) || item.cadence === 'Monthly'
  ).length;
  const qualityCount = filteredAllPerf.filter(
    ({ item }) => item.cadence === 'Quality' || item.cadence === 'Coaching'
  ).length;

  const categoryCounts = [
    {
      label: 'KPI & Evaluasi Bulanan',
      count: filteredAllPerf.filter(
        ({ item }) => isKpiSubmenu(item) || item.cadence === 'Monthly'
      ).length,
    },
    {
      label: 'Quality, Tapping, QMS & SOP',
      count: filteredAllPerf.filter(
        ({ item }) => item.cadence === 'Quality' || item.kind === 'pnp-list'
      ).length,
    },
    {
      label: 'Strategy, Coaching & Proker',
      count: filteredAllPerf.filter(
        ({ item }) =>
          item.cadence === 'Strategy' ||
          item.cadence === 'Coaching' ||
          item.cadence === 'Proker'
      ).length,
    },
  ];
  const maxCategory = Math.max(1, ...categoryCounts.map((c) => c.count));

  const theme = MODULE_THEMES.performance;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section
        className={`${theme.headerSurfaceClass} border ${theme.headerBorderClass} rounded-xl p-5 flex items-start gap-3.5 shadow-2xs`}
      >
        <div
          className={`h-10 w-10 rounded-xl ${theme.iconBoxClass} flex items-center justify-center shrink-0 mt-0.5`}
        >
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 min-w-0 flex-1">
          <p className={`text-xs font-semibold ${theme.eyebrowTextClass}`}>
            03 · Performance &amp; Quality Dashboard
          </p>
          <div>
            <EditableText
              as="h2"
              value={texts.moduleTitles.performance}
              onChange={onUpdateModuleTitle}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              ariaLabel="Edit judul Performance Dashboard"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.moduleSubtitles.performance}
              onChange={onUpdateModuleSubtitle}
              isEditing={isEditMode}
              className="text-xs text-slate-600 dark:text-slate-300"
              ariaLabel="Edit subjudul Performance Dashboard"
            />
          </div>
        </div>
      </section>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-amber-300 dark:hover:border-amber-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Menu Performance</span>
            <Layers className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {filteredAllPerf.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {divisionFilter === 'ALL'
              ? 'Tersebar di 4 divisi QC2'
              : 'Pada divisi terpilih'}
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-amber-300 dark:hover:border-amber-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>KPI &amp; Performance</span>
            <Target className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {kpiEvalCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Termasuk dropdown {texts.performanceKpiDropdownLabel}
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-amber-300 dark:hover:border-amber-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Quality &amp; Coaching</span>
            <Award className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {qualityCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            QMS, Hasil Tapping, SOP, Pembinaan
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-amber-300 dark:hover:border-amber-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Sheets Terhubung</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {connectedCount}/{filteredAllPerf.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {lastSyncedAt ? `Live sync ${lastSyncedAt}` : 'Siap koneksi Google Sheets'}
          </p>
        </div>
      </div>

      {/* Expandable Performance KPI Dropdown -> separated KPI sheets (no PNP) */}
      {showPerfKpiDropdown && (
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {divisionFilter === 'team-leader'
                  ? `${texts.divisionNames['team-leader']} · KPI Leader & KPI Agent (${dropdownKpiItems.length} Sheet)`
                  : divisionFilter === 'ALL'
                    ? `Seluruh Divisi · ${dropdownKpiItems.length} Sheet KPI Terpisah`
                    : `${texts.divisionNames[divisionFilter]} · ${dropdownKpiItems.length} Sheet KPI Terpisah`}
              </p>
              <div className="flex items-center gap-2">
                {isEditMode ? (
                  <EditableText
                    as="h3"
                    value={texts.performanceKpiDropdownLabel}
                    onChange={onUpdatePerformanceKpiLabel}
                    isEditing={true}
                    className="text-base font-semibold text-slate-900 dark:text-slate-100"
                    ariaLabel="Edit nama dropdown Performance KPI"
                  />
                ) : (
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {texts.performanceKpiDropdownLabel}
                  </h3>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Klik sub-menu {texts.performanceKpiDropdownLabel} untuk membuka{' '}
                {dropdownKpiItems
                  .map(
                    ({ match }) =>
                      texts.submenuLabels[match.item.id] ?? match.item.label
                  )
                  .join(', ')}
                . Menu PnP tersedia langsung pada masing-masing divisi.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPerfKpiDropdownOpen((prev) => !prev)}
              aria-expanded={perfKpiDropdownOpen}
              className="inline-flex items-center justify-between gap-2 h-10 px-4 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173a7d] dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                {texts.performanceKpiDropdownLabel} ({dropdownKpiItems.length})
              </span>
              {perfKpiDropdownOpen ? (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {perfKpiDropdownOpen && (
            <div className="border-t border-slate-200/80 dark:border-slate-700/60 bg-slate-50/70 dark:bg-slate-800/50 px-5 py-3 space-y-2.5">
              {dropdownKpiItems.map(({ match, sheetTag, desc, primary }) => {
                const itemLabel =
                  texts.submenuLabels[match.item.id] ?? match.item.label;
                return (
                  <div
                    key={match.item.id}
                    className={`rounded-lg border bg-white/85 dark:bg-slate-900/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      primary
                        ? 'border-blue-200 dark:border-blue-500/40'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div
                        className={`flex items-center gap-2 text-xs font-medium ${
                          primary
                            ? 'text-blue-700 dark:text-blue-300'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {primary ? (
                          <BarChart3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          Sheet &ldquo;{sheetTag}&rdquo; · Live Google Sheets
                          {primary && lastSyncedAt ? ` · ${lastSyncedAt}` : ''}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {isEditMode ? (
                          <EditableText
                            value={itemLabel}
                            onChange={(v) =>
                              onUpdateSubmenuLabel(match.item.id, v)
                            }
                            isEditing={true}
                            ariaLabel={`Edit nama ${itemLabel}`}
                          />
                        ) : (
                          <span>{itemLabel}</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectSubmenu(match.division, match.item)}
                      className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-lg text-white text-xs font-semibold whitespace-nowrap shrink-0 ${
                        primary
                          ? 'bg-blue-600 hover:bg-blue-700'
                          : 'bg-[#0f295c] dark:bg-slate-700 hover:bg-[#173a7d] dark:hover:bg-slate-600'
                      }`}
                    >
                      <span>Buka {itemLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 space-y-3 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Komposisi Sub-Menu Performance &amp; Quality
          </h3>
          <div className="space-y-3">
            {categoryCounts.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{row.label}</span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {row.count} sub-menu
                  </span>
                </div>
                <div className="h-2.5 w-full rounded bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${theme.barFillClass} rounded transition-all`}
                    style={{
                      width: `${Math.max(4, Math.round((row.count / maxCategory) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 space-y-3 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Sebaran Menu Performance per Divisi
          </h3>
          <div className="space-y-3">
            {DIVISIONS_CONFIG.map((division) => {
              const items = allPerfEntries.filter(
                (e) => e.division.id === division.id
              );
              const linked = items.filter(
                ({ item }) =>
                  isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
              ).length;
              const maxDiv = Math.max(1, allPerfEntries.length);
              const divTheme = DIVISION_THEMES[division.id];
              return (
                <div key={division.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {texts.divisionNames[division.id] ?? division.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {items.length} menu · {linked} terhubung
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full ${divTheme.barFillClass} rounded transition-all`}
                      style={{
                        width: `${Math.max(4, Math.round((items.length / maxDiv) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Section Divider */}
      <div className="flex items-center gap-3 pt-1">
        <span className={`h-1.5 w-6 rounded-full ${theme.dividerAccentClass} shrink-0`} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Sub-Menu Performance &amp; Quality ({gridEntries.length})
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

      {/* Other Performance & Quality Sub-menus across 4 divisions */}
      <SubmenuModuleGrid
        title="Sub-Menu Performance, Quality &amp; QMS/PnP Lainnya"
        subtitle="Akses Performance 2026, QMS & PnP (QAD), Hasil Tapping, SOP, dan Improvement dari Google Spreadsheets."
        entries={gridEntries}
        savedLinks={savedLinks}
        onSelectSubmenu={onSelectSubmenu}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateSubmenuLabel={onUpdateSubmenuLabel}
        moduleId="performance"
        isOwnerVerified={isOwnerVerified}
        onRequestOpenSheetUrl={onRequestOpenSheetUrl}
      />
    </div>
  );
}
