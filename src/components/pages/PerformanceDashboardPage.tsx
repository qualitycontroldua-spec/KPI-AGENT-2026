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
} from '../../data/divisionsConfig';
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
}: PerformanceDashboardPageProps) {
  const [perfKpiDropdownOpen, setPerfKpiDropdownOpen] = useState(false);

  const allPerfEntries = getSubmenusByModule('performance');
  const filteredAllPerf =
    divisionFilter === 'ALL'
      ? allPerfEntries
      : allPerfEntries.filter((e) => e.division.id === divisionFilter);

  // Exclude items belonging to the Performance KPI dropdown from the flat grid
  // so KPI Agent 2026 is revealed specifically inside the Performance KPI dropdown.
  const gridEntries = filteredAllPerf.filter(
    ({ item }) => item.parentGroup !== 'performance-kpi'
  );

  const kpiAgentMatch = findDivisionAndSubmenu('team-leader', 'tl-kpi-agent-2026');
  const agentListMatch = findDivisionAndSubmenu('team-leader', 'tl-agent-2026');
  const pnpListMatch = findDivisionAndSubmenu('team-leader', 'tl-pnp-2026');
  const showPerfKpiDropdown =
    Boolean(kpiAgentMatch || agentListMatch || pnpListMatch) &&
    (divisionFilter === 'ALL' || divisionFilter === 'team-leader');

  const connectedCount = filteredAllPerf.filter(
    ({ item }) =>
      item.kind === 'kpi-agent' ||
      item.kind === 'agent-list' ||
      item.kind === 'pnp-list' ||
      Boolean(savedLinks[item.id])
  ).length;
  const kpiEvalCount = filteredAllPerf.filter(
    ({ item }) =>
      item.kind === 'kpi-agent' ||
      item.kind === 'agent-list' ||
      item.kind === 'pnp-list' ||
      item.kind === 'kpi-division' ||
      item.cadence === 'Monthly'
  ).length;
  const qualityCount = filteredAllPerf.filter(
    ({ item }) => item.cadence === 'Quality' || item.cadence === 'Coaching'
  ).length;

  const categoryCounts = [
    {
      label: 'KPI & Evaluasi Bulanan',
      count: filteredAllPerf.filter(
        ({ item }) =>
          item.kind === 'kpi-agent' ||
          item.kind === 'agent-list' ||
          item.kind === 'pnp-list' ||
          item.kind === 'kpi-division' ||
          item.cadence === 'Monthly'
      ).length,
    },
    {
      label: 'Quality, Tapping, QMS & SOP',
      count: filteredAllPerf.filter(({ item }) => item.cadence === 'Quality').length,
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
        <p className="text-xs font-semibold text-blue-700">
          03 · Performance &amp; Quality Dashboard
        </p>
        <div>
          <EditableText
            as="h2"
            value={texts.moduleTitles.performance}
            onChange={onUpdateModuleTitle}
            isEditing={isEditMode}
            className="text-xl font-bold tracking-tight text-slate-900"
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
            className="text-xs text-slate-500"
            ariaLabel="Edit subjudul Performance Dashboard"
          />
        </div>
      </section>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Menu Performance</span>
            <Layers className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {filteredAllPerf.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {divisionFilter === 'ALL'
              ? 'Tersebar di 4 divisi QC2'
              : 'Pada divisi terpilih'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>KPI &amp; Performance</span>
            <Target className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {kpiEvalCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Termasuk dropdown Performance KPI
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Quality &amp; Coaching</span>
            <Award className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {qualityCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            QMS, Hasil Tapping, SOP, Pembinaan
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Sheets Terhubung</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {connectedCount}/{filteredAllPerf.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {lastSyncedAt ? `Live sync ${lastSyncedAt}` : 'Siap koneksi Google Sheets'}
          </p>
        </div>
      </div>

      {/* Expandable Performance KPI Sub-Menu Dropdown -> reveals KPI Agent 2026 */}
      {showPerfKpiDropdown && kpiAgentMatch && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-500">
                {texts.divisionNames['team-leader']} · Sub-Menu Dropdown
              </p>
              <div className="flex items-center gap-2">
                {isEditMode ? (
                  <EditableText
                    as="h3"
                    value={texts.performanceKpiDropdownLabel}
                    onChange={onUpdatePerformanceKpiLabel}
                    isEditing={true}
                    className="text-base font-semibold text-slate-900"
                    ariaLabel="Edit nama dropdown Performance KPI"
                  />
                ) : (
                  <h3 className="text-base font-semibold text-slate-900">
                    {texts.performanceKpiDropdownLabel}
                  </h3>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Klik sub-menu {texts.performanceKpiDropdownLabel} untuk membuka daftar dropdown yang berisi{' '}
                {kpiAgentMatch ? texts.submenuLabels[kpiAgentMatch.item.id] ?? kpiAgentMatch.item.label : 'KPI Agent 2026'},{' '}
                {agentListMatch ? texts.submenuLabels[agentListMatch.item.id] ?? agentListMatch.item.label : 'AGENT'}, dan{' '}
                {pnpListMatch ? texts.submenuLabels[pnpListMatch.item.id] ?? pnpListMatch.item.label : 'PNP'}.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPerfKpiDropdownOpen((prev) => !prev)}
              aria-expanded={perfKpiDropdownOpen}
              className="inline-flex items-center justify-between gap-2 h-10 px-4 rounded-lg bg-[#0f295c] text-white text-xs font-semibold hover:bg-[#173a7d] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{texts.performanceKpiDropdownLabel}</span>
              {perfKpiDropdownOpen ? (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {perfKpiDropdownOpen && (
            <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-3 space-y-2.5">
              {kpiAgentMatch && (
                <div className="rounded-lg border border-blue-200 bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-blue-700 font-medium">
                      <BarChart3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {texts.divisionNames['team-leader']} · Live Google Sheets
                        {lastSyncedAt ? ` · ${lastSyncedAt}` : ''}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {isEditMode ? (
                        <EditableText
                          value={
                            texts.submenuLabels[kpiAgentMatch.item.id] ??
                            kpiAgentMatch.item.label
                          }
                          onChange={(v) =>
                            onUpdateSubmenuLabel(kpiAgentMatch.item.id, v)
                          }
                          isEditing={true}
                          ariaLabel="Edit nama KPI Agent 2026"
                        />
                      ) : (
                        <span>
                          {texts.submenuLabels[kpiAgentMatch.item.id] ??
                            kpiAgentMatch.item.label}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Dashboard lengkap KPI Agent 2026 (Ringkasan &amp; Analisis Parameter Bulanan).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectSubmenu(kpiAgentMatch.division, kpiAgentMatch.item)
                    }
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap shrink-0"
                  >
                    <span>
                      Buka{' '}
                      {texts.submenuLabels[kpiAgentMatch.item.id] ??
                        kpiAgentMatch.item.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {agentListMatch && (
                <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
                      <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {texts.divisionNames['team-leader']} · Sheet &ldquo;agent&rdquo; · Live Google Sheets
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {isEditMode ? (
                        <EditableText
                          value={
                            texts.submenuLabels[agentListMatch.item.id] ??
                            agentListMatch.item.label
                          }
                          onChange={(v) =>
                            onUpdateSubmenuLabel(agentListMatch.item.id, v)
                          }
                          isEditing={true}
                          ariaLabel="Edit nama AGENT"
                        />
                      ) : (
                        <span>
                          {texts.submenuLabels[agentListMatch.item.id] ??
                            agentListMatch.item.label}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Data performa individual per Agent, Ranking YTD, Team Leader, dan rincian 12 bulan.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectSubmenu(agentListMatch.division, agentListMatch.item)
                    }
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0f295c] text-white text-xs font-semibold hover:bg-[#173a7d] whitespace-nowrap shrink-0"
                  >
                    <span>
                      Buka{' '}
                      {texts.submenuLabels[agentListMatch.item.id] ??
                        agentListMatch.item.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
              {pnpListMatch && (
                <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
                      <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {texts.divisionNames['team-leader']} · Sheet &ldquo;PNP&rdquo; · Live Google Sheets
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {isEditMode ? (
                        <EditableText
                          value={
                            texts.submenuLabels[pnpListMatch.item.id] ??
                            pnpListMatch.item.label
                          }
                          onChange={(v) =>
                            onUpdateSubmenuLabel(pnpListMatch.item.id, v)
                          }
                          isEditing={true}
                          ariaLabel="Edit nama PNP"
                        />
                      ) : (
                        <span>
                          {texts.submenuLabels[pnpListMatch.item.id] ??
                            pnpListMatch.item.label}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Monitoring hasil tes PNP bulanan seluruh personel QC2 (Supervisor, Team Leader, QAD, Support, dan Agent).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectSubmenu(pnpListMatch.division, pnpListMatch.item)
                    }
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0f295c] text-white text-xs font-semibold hover:bg-[#173a7d] whitespace-nowrap shrink-0"
                  >
                    <span>
                      Buka{' '}
                      {texts.submenuLabels[pnpListMatch.item.id] ??
                        pnpListMatch.item.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Komposisi Sub-Menu Performance &amp; Quality
          </h3>
          <div className="space-y-3">
            {categoryCounts.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700">{row.label}</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {row.count} sub-menu
                  </span>
                </div>
                <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded"
                    style={{
                      width: `${Math.max(4, Math.round((row.count / maxCategory) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Sebaran Menu Performance per Divisi
          </h3>
          <div className="space-y-3">
            {DIVISIONS_CONFIG.map((division) => {
              const items = allPerfEntries.filter(
                (e) => e.division.id === division.id
              );
              const linked = items.filter(
                ({ item }) =>
                  item.kind === 'kpi-agent' ||
                  item.kind === 'agent-list' ||
                  item.kind === 'pnp-list' ||
                  Boolean(savedLinks[item.id])
              ).length;
              const maxDiv = Math.max(1, allPerfEntries.length);
              return (
                <div key={division.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {texts.divisionNames[division.id] ?? division.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {items.length} menu · {linked} terhubung
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#0f295c] rounded"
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

      {/* Other Performance & Quality Sub-menus across 4 divisions */}
      <SubmenuModuleGrid
        title="Sub-Menu Performance, KPI Divisi &amp; Quality Lainnya"
        subtitle="Hubungkan KPI 2026 Supervisor/Support, Performance 2026, Hasil Tapping, QMS, SOP, dan Improvement dari Google Spreadsheets."
        entries={gridEntries}
        savedLinks={savedLinks}
        onSelectSubmenu={onSelectSubmenu}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateSubmenuLabel={onUpdateSubmenuLabel}
      />
    </div>
  );
}
