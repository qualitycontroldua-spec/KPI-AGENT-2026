import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Users,
} from 'lucide-react';
import {
  DIVISIONS_CONFIG,
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  getSubmenusByModule,
  isKpiSubmenu,
  isLiveBuiltInSubmenu,
} from '../../data/divisionsConfig';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import { EditableText } from '../EditableText';
import { SubmenuModuleGrid } from '../SubmenuModuleGrid';

interface DivisionHrDashboardPageProps {
  divisionFilter: 'ALL' | DivisionId;
  savedLinks: Record<string, string>;
  expandedDivisions: Record<DivisionId, boolean>;
  onToggleDivision: (divisionId: DivisionId) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateModuleTitle: (title: string) => void;
  onUpdateModuleSubtitle: (subtitle: string) => void;
  onUpdateDivisionName: (divisionId: DivisionId, name: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
}

export function DivisionHrDashboardPage({
  divisionFilter,
  savedLinks,
  expandedDivisions,
  onToggleDivision,
  onExpandAll,
  onCollapseAll,
  onSelectSubmenu,
  texts,
  isEditMode,
  onUpdateModuleTitle,
  onUpdateModuleSubtitle,
  onUpdateDivisionName,
  onUpdateSubmenuLabel,
}: DivisionHrDashboardPageProps) {
  const [kpiDropdownOpen, setKpiDropdownOpen] = useState<Record<string, boolean>>({});

  const hrEntries = getSubmenusByModule('divisions');
  const filteredHrEntries =
    divisionFilter === 'ALL'
      ? hrEntries
      : hrEntries.filter((e) => e.division.id === divisionFilter);

  const visibleDivisions =
    divisionFilter === 'ALL'
      ? DIVISIONS_CONFIG
      : DIVISIONS_CONFIG.filter((d) => d.id === divisionFilter);

  const anyExpanded = Object.values(expandedDivisions).some(Boolean);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
        <p className="text-xs font-semibold text-blue-700">
          05 · Division Analytics &amp; Human Resources
        </p>
        <div>
          <EditableText
            as="h2"
            value={texts.moduleTitles.divisions}
            onChange={onUpdateModuleTitle}
            isEditing={isEditMode}
            className="text-xl font-bold tracking-tight text-slate-900"
            ariaLabel="Edit judul Division Analytics"
          />
        </div>
        <div>
          <EditableText
            as="p"
            multiline
            value={texts.moduleSubtitles.divisions}
            onChange={onUpdateModuleSubtitle}
            isEditing={isEditMode}
            className="text-xs text-slate-500"
            ariaLabel="Edit subjudul Division Analytics"
          />
        </div>
      </section>

      {/* 4-Division Scorecard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DIVISIONS_CONFIG.map((division) => {
          const divName = texts.divisionNames[division.id] ?? division.name;
          const total = division.items.length;
          const connected = division.items.filter(
            (item) => isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
          ).length;
          const pct = Math.round((connected / total) * 100);

          return (
            <div
              key={division.id}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                {isEditMode ? (
                  <EditableText
                    value={divName}
                    onChange={(v) => onUpdateDivisionName(division.id, v)}
                    isEditing={true}
                    className="text-sm font-semibold text-slate-900"
                    ariaLabel={`Edit nama divisi ${divName}`}
                  />
                ) : (
                  <span className="text-sm font-semibold text-slate-900">
                    {divName}
                  </span>
                )}
                <Users className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                  {total}
                </span>
                <span className="text-xs text-slate-500">sub-menu</span>
              </div>

              <div className="h-1.5 w-full rounded bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#0f295c] rounded"
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>

              <p className="text-xs text-slate-500 font-mono tabular-nums">
                {connected}/{total} terhubung Google Sheets ({pct}%)
              </p>
            </div>
          );
        })}
      </div>

      {/* Division Comparison Matrix Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-blue-600" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-900">
            Perbandingan Kesiapan Data 4 Divisi (Leader, QAD, Support, SPV)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap">Divisi</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Total Sub-Menu</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Menu KPI</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Sheets Terhubung</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Kesiapan Koneksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {visibleDivisions.map((division) => {
                const divName = texts.divisionNames[division.id] ?? division.name;
                const kpiCount = division.items.filter((i) =>
                  isKpiSubmenu(i)
                ).length;
                const linkedCount = division.items.filter(
                  (i) => isLiveBuiltInSubmenu(i) || Boolean(savedLinks[i.id])
                ).length;
                const readinessPct = Math.round(
                  (linkedCount / division.items.length) * 100
                );

                return (
                  <tr key={division.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      {divName}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {division.items.length}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {kpiCount}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {linkedCount}
                    </td>
                    <td className="py-2.5 px-4 min-w-[160px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded"
                            style={{ width: `${Math.max(4, readinessPct)}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-600 w-10 text-right">
                          {readinessPct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Expandable 4-Division Submenu Explorer */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Struktur Menu 4 Divisi QC2
            </h3>
            <p className="text-xs text-slate-500">
              Buka setiap divisi untuk melihat atau menghubungkan link Google Spreadsheets per sub-menu.
            </p>
          </div>
          <button
            type="button"
            onClick={anyExpanded ? onCollapseAll : onExpandAll}
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap self-start sm:self-auto"
          >
            {anyExpanded ? 'Tutup Semua Divisi' : 'Buka Semua Divisi'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {visibleDivisions.map((division) => {
            const isOpen = Boolean(expandedDivisions[division.id]);
            const divisionTitle = texts.divisionNames[division.id] ?? division.name;

            return (
              <div
                key={division.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="w-full min-h-[46px] px-4 py-2.5 bg-[#0f295c] text-white flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {isEditMode ? (
                      <EditableText
                        value={divisionTitle}
                        onChange={(v) => onUpdateDivisionName(division.id, v)}
                        isEditing={true}
                        className="text-sm font-semibold text-white border-cyan-300/80 bg-white/10 hover:bg-white/20"
                        ariaLabel={`Edit nama divisi ${divisionTitle}`}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleDivision(division.id)}
                        className="text-sm font-semibold truncate text-left"
                      >
                        {divisionTitle}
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
                    aria-label={`Buka/tutup divisi ${divisionTitle}`}
                    className="p-1.5 rounded hover:bg-white/15 text-slate-200 shrink-0"
                  >
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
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

      {/* HR & SDM Sub-menu Connectors */}
      <SubmenuModuleGrid
        title="Sub-Menu SDM, HR &amp; Regulasi (PnP / CCM)"
        subtitle="Hubungkan link Google Sheets untuk Evidence Report SDM, Kelengkapan Data SDM QC2, CCM, dan PnP."
        entries={filteredHrEntries}
        savedLinks={savedLinks}
        onSelectSubmenu={onSelectSubmenu}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateSubmenuLabel={onUpdateSubmenuLabel}
      />
    </div>
  );
}
