import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileCheck2,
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
import { DIVISION_THEMES, MODULE_THEMES } from '../../data/moduleThemes';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import { CcmDataset } from '../../services/ccmDriveParser';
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
  isOwnerVerified: boolean;
  onRequestOpenSheetUrl: (url: string) => void;
  ccmDataset?: CcmDataset | null;
  onOpenCcm?: () => void;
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
  isOwnerVerified,
  onRequestOpenSheetUrl,
  ccmDataset = null,
  onOpenCcm,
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
  const theme = MODULE_THEMES.divisions;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section
        className={`${theme.headerSurfaceClass} border ${theme.headerBorderClass} rounded-xl p-5 flex items-start gap-3.5 shadow-2xs`}
      >
        <div
          className={`h-10 w-10 rounded-xl ${theme.iconBoxClass} flex items-center justify-center shrink-0 mt-0.5`}
        >
          <Users className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 min-w-0 flex-1">
          <p className={`text-xs font-semibold ${theme.eyebrowTextClass}`}>
            05 · Division Analytics &amp; Human Resources
          </p>
          <div>
            <EditableText
              as="h2"
              value={texts.moduleTitles.divisions}
              onChange={onUpdateModuleTitle}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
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
              className="text-xs text-slate-600 dark:text-slate-300"
              ariaLabel="Edit subjudul Division Analytics"
            />
          </div>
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
          const divTheme = DIVISION_THEMES[division.id];

          return (
            <div
              key={division.id}
              className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 space-y-2.5 hover:border-rose-300 dark:hover:border-rose-500/50 hover:shadow-sm transition-all shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                {isEditMode ? (
                  <EditableText
                    value={divName}
                    onChange={(v) => onUpdateDivisionName(division.id, v)}
                    isEditing={true}
                    className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                    ariaLabel={`Edit nama divisi ${divName}`}
                  />
                ) : (
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {divName}
                  </span>
                )}
                <Users className={`h-4 w-4 ${divTheme.iconColorClass} shrink-0`} aria-hidden="true" />
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {total}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">sub-menu</span>
              </div>

              <div className="h-1.5 w-full rounded bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${divTheme.barFillClass} rounded transition-all`}
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {connected}/{total} terhubung Google Sheets ({pct}%)
              </p>
            </div>
          );
        })}
      </div>

      {/* Section Divider */}
      <div className="flex items-center gap-3 pt-1">
        <span className={`h-1.5 w-6 rounded-full ${theme.dividerAccentClass} shrink-0`} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Matriks Perbandingan 4 Divisi
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

      {/* Division Comparison Matrix Table */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Perbandingan Kesiapan Data 4 Divisi (Leader, QAD, Support, SPV)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-4 whitespace-nowrap">Divisi</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Total Sub-Menu</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Menu KPI</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Sheets Terhubung</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Kesiapan Koneksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50 text-sm">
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
                const divTheme = DIVISION_THEMES[division.id];

                return (
                  <tr key={division.id} className="hover:bg-rose-50/40 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {divName}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {division.items.length}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {kpiCount}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {linkedCount}
                    </td>
                    <td className="py-2.5 px-4 min-w-[160px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full ${divTheme.barFillClass} rounded transition-all`}
                            style={{ width: `${Math.max(4, readinessPct)}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 w-10 text-right">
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

      {/* Section Divider */}
      <div className="flex items-center gap-3 pt-1">
        <span className="h-1.5 w-6 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Struktur Menu 4 Divisi &amp; HR / SDM
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

      {/* Expandable 4-Division Submenu Explorer */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Struktur Menu 4 Divisi QC2
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Buka setiap divisi untuk melihat atau menghubungkan link Google Spreadsheets per sub-menu.
            </p>
          </div>
          <button
            type="button"
            onClick={anyExpanded ? onCollapseAll : onExpandAll}
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-rose-50 dark:hover:bg-slate-700 hover:border-rose-200 dark:hover:border-rose-500/40 hover:text-rose-800 dark:hover:text-rose-200 whitespace-nowrap self-start sm:self-auto transition-colors"
          >
            {anyExpanded ? 'Tutup Semua Divisi' : 'Buka Semua Divisi'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {visibleDivisions.map((division) => {
            const isOpen = Boolean(expandedDivisions[division.id]);
            const divisionTitle = texts.divisionNames[division.id] ?? division.name;
            const divTheme = DIVISION_THEMES[division.id];

            return (
              <div
                key={division.id}
                className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl overflow-hidden shadow-2xs"
              >
                <div
                  className={`w-full min-h-[46px] px-4 py-2.5 ${divTheme.headerBgClass} text-white flex items-center justify-between gap-3`}
                >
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
                    <span className="text-xs text-white/80 whitespace-nowrap font-mono tabular-nums">
                      · {division.items.length} menu
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleDivision(division.id)}
                    aria-expanded={isOpen}
                    aria-label={`Buka/tutup divisi ${divisionTitle}`}
                    className="p-1.5 rounded hover:bg-white/15 text-white/90 shrink-0"
                  >
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {isOpen && (
                  <div className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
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
                          <div key={groupKey} className="bg-slate-50/50 dark:bg-slate-800/40">
                            <button
                              type="button"
                              onClick={() =>
                                setKpiDropdownOpen((prev) => ({
                                  ...prev,
                                  [groupKey]: !prev[groupKey],
                                }))
                              }
                              aria-expanded={isGroupExpanded}
                              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors"
                            >
                              <span className="truncate">{groupLabel}</span>
                              <span className="flex items-center gap-1.5 shrink-0 text-xs text-slate-500 dark:text-slate-400">
                                <span>{groupItems.length} menu</span>
                                {isGroupExpanded ? (
                                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </span>
                            </button>

                            {isGroupExpanded && (
                              <div className="bg-amber-50/60 dark:bg-amber-950/35 border-t border-amber-100 dark:border-amber-500/25 divide-y divide-amber-100/80 dark:divide-amber-500/20">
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
                                          className="text-xs font-medium text-amber-800 dark:text-amber-300 hover:underline shrink-0"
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
                                      className="w-full pl-7 pr-4 py-2.5 flex items-center justify-between gap-3 text-left text-sm font-semibold text-amber-950 dark:text-amber-100 hover:bg-amber-100/70 dark:hover:bg-amber-900/40 transition-colors"
                                    >
                                      <span className="truncate">{childLabel}</span>
                                      <span className="flex items-center gap-2 shrink-0 text-xs">
                                        <span className="text-amber-800 dark:text-amber-300 font-medium">
                                          Live Sheets
                                        </span>
                                        <ArrowRight
                                          className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300"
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
                              className="text-xs font-medium text-rose-700 dark:text-rose-300 hover:underline shrink-0"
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
                              ? 'font-medium text-rose-950 dark:text-rose-100 bg-rose-50/40 dark:bg-rose-950/30 hover:bg-rose-50 dark:hover:bg-rose-950/45'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50/80 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <span className="truncate">{itemLabel}</span>
                          <span className="flex items-center gap-2 shrink-0 text-xs">
                            {isLiveDirect ? (
                              <span className="text-rose-700 dark:text-rose-300 font-medium">
                                Live Sheets
                              </span>
                            ) : hasSavedLink ? (
                              <span className="text-emerald-700 dark:text-emerald-400">Terhubung</span>
                            ) : null}
                            <ArrowRight
                              className={`h-3.5 w-3.5 ${
                                isLiveDirect
                                  ? 'text-rose-700 dark:text-rose-300'
                                  : 'text-slate-400 dark:text-slate-500'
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

      {/* Live CCM PDF Drive Highlight Banner */}
      {onOpenCcm && (
        <section className="bg-indigo-50/75 dark:bg-indigo-950/45 backdrop-blur-md border border-indigo-200/90 dark:border-indigo-500/35 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-indigo-800 dark:text-indigo-200">
                  Live PDF Drive · Divisi Support
                </span>
                <span className="text-indigo-500 dark:text-indigo-400">·</span>
                <span className="font-mono tabular-nums text-indigo-700 dark:text-indigo-300">
                  {ccmDataset
                    ? `${ccmDataset.totals.totalDocuments} PDF (${ccmDataset.totals.konselingCount} Konseling · ${ccmDataset.totals.verifikasiCount} Verifikasi)`
                    : 'Folder Drive Jan–Okt'}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                CCM QC2 — Arsip Konseling &amp; Verifikasi PDF
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {ccmDataset
                  ? `${ccmDataset.totals.uniqueAgents} agent tercatat · Kelengkapan verifikasi ${ccmDataset.totals.verificationRatePct}% (${ccmDataset.totals.belumVerifikasiCount} kasus belum ada PDF verifikasi).`
                  : 'Pantau seluruh arsip PDF Konseling & Verifikasi per bulan lengkap dengan preview dokumen.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenCcm}
            className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg bg-indigo-700 dark:bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-800 dark:hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Buka Dashboard CCM</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* HR & SDM Sub-menu Connectors */}
      <SubmenuModuleGrid
        title="Sub-Menu SDM, HR &amp; Regulasi (PnP / CCM)"
        subtitle="Kelengkapan Data SDM QC2 & CCM (PDF Drive) sudah terhubung permanen; sub-menu lainnya siap ditempel link Google Sheets."
        entries={filteredHrEntries}
        savedLinks={savedLinks}
        onSelectSubmenu={onSelectSubmenu}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateSubmenuLabel={onUpdateSubmenuLabel}
        moduleId="divisions"
        isOwnerVerified={isOwnerVerified}
        onRequestOpenSheetUrl={onRequestOpenSheetUrl}
      />
    </div>
  );
}
