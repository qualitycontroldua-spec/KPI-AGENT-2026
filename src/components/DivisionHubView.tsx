import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';
import {
  DIVISIONS_CONFIG,
  DivisionConfig,
  DivisionId,
  SubmenuItem,
} from '../data/divisionsConfig';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { DashboardSummary } from '../types/kpi';
import { EditableText } from './EditableText';

interface DivisionHubViewProps {
  expandedDivisions: Record<DivisionId, boolean>;
  onToggleDivision: (divisionId: DivisionId) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  onOpenKpiAgent: () => void;
  kpiSummary: DashboardSummary;
  savedLinks: Record<string, string>;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateDivisionName: (divisionId: DivisionId, name: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
}

export function DivisionHubView({
  expandedDivisions,
  onToggleDivision,
  onExpandAll,
  onCollapseAll,
  onSelectSubmenu,
  onOpenKpiAgent,
  kpiSummary,
  savedLinks,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateDivisionName,
  onUpdateSubmenuLabel,
}: DivisionHubViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredDivisions = useMemo(() => {
    if (!normalizedQuery) return DIVISIONS_CONFIG;
    return DIVISIONS_CONFIG.map((division) => {
      const divName = texts.divisionNames[division.id] ?? division.name;
      const divMatch = divName.toLowerCase().includes(normalizedQuery);
      const matchingItems = divMatch
        ? division.items
        : division.items.filter((item) => {
            const label = texts.submenuLabels[item.id] ?? item.label;
            return label.toLowerCase().includes(normalizedQuery);
          });
      return {
        ...division,
        items: matchingItems,
      };
    }).filter((d) => d.items.length > 0);
  }, [normalizedQuery, texts.divisionNames, texts.submenuLabels]);

  const anyExpanded = Object.values(expandedDivisions).some(Boolean);

  return (
    <div className="space-y-6">
      {/* Main Hub Header + Quick Access to KPI Agent 2026 */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <div>
            <EditableText
              as="p"
              value={texts.hubEyebrow}
              onChange={(v) => onUpdateText('hubEyebrow', v)}
              isEditing={isEditMode}
              className="text-xs font-semibold tracking-wide uppercase text-blue-700"
              ariaLabel="Edit label atas Dashboard Utama"
            />
          </div>
          <div>
            <EditableText
              as="h2"
              value={texts.hubTitle}
              onChange={(v) => onUpdateText('hubTitle', v)}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900"
              ariaLabel="Edit judul Dashboard Utama"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.hubSubtitle}
              onChange={(v) => onUpdateText('hubSubtitle', v)}
              isEditing={isEditMode}
              className="text-xs text-slate-500"
              ariaLabel="Edit subjudul Dashboard Utama"
            />
          </div>
        </div>

        {isEditMode ? (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0f295c] text-white text-xs font-semibold shrink-0">
            <BarChart3 className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
            <EditableText
              value={texts.hubQuickKpiLabel}
              onChange={(v) => onUpdateText('hubQuickKpiLabel', v)}
              isEditing={true}
              className="text-white border-cyan-300/80 bg-white/10 hover:bg-white/20"
              ariaLabel="Edit teks tombol akses cepat KPI"
            />
            <button
              type="button"
              onClick={onOpenKpiAgent}
              className="ml-1 inline-flex items-center gap-1 rounded px-2 py-1 bg-white/15 hover:bg-white/25 text-white whitespace-nowrap"
              title="Buka halaman KPI"
            >
              <span>Buka</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenKpiAgent}
            className="inline-flex items-center justify-between sm:justify-center gap-3 px-4 py-2.5 rounded-lg bg-[#0f295c] text-white text-xs font-semibold hover:bg-[#173a7d] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <BarChart3 className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {texts.hubQuickKpiLabel} ({kpiSummary.filledRows}/{kpiSummary.totalRows} entri)
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        )}
      </section>

      {/* Search & Expand/Collapse Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <label htmlFor="hub-menu-search" className="sr-only">
            Cari divisi atau sub-menu
          </label>
          <input
            id="hub-menu-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={texts.hubSearchPlaceholder}
            className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={anyExpanded ? onCollapseAll : onExpandAll}
            className="h-10 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            {anyExpanded ? 'Tutup Semua Divisi' : 'Buka Semua Divisi'}
          </button>
        </div>
      </div>

      {/* 4 Division Dropdown Cards (2x2 Grid matching Reference Screenshot) */}
      {filteredDivisions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          Tidak ada sub-menu yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filteredDivisions.map((division) => {
            const isOpen =
              normalizedQuery.length > 0 || Boolean(expandedDivisions[division.id]);
            const divisionTitle =
              texts.divisionNames[division.id] ?? division.name;

            return (
              <section
                key={division.id}
                id={`division-card-${division.id}`}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs"
              >
                {isEditMode ? (
                  <div className="w-full min-h-[48px] px-4 py-2.5 bg-[#0f295c] text-white flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span
                        className="h-2 w-2 rounded-full bg-cyan-400 shrink-0"
                        aria-hidden="true"
                      />
                      <EditableText
                        value={divisionTitle}
                        onChange={(v) => onUpdateDivisionName(division.id, v)}
                        isEditing={true}
                        className="text-sm font-semibold text-white border-cyan-300/80 bg-white/10 hover:bg-white/20"
                        ariaLabel={`Edit nama divisi ${divisionTitle}`}
                      />
                      <span className="text-xs text-slate-300 font-normal whitespace-nowrap">
                        · {division.items.length} menu
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleDivision(division.id)}
                      aria-expanded={isOpen}
                      aria-controls={`division-panel-${division.id}`}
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
                ) : (
                  <button
                    type="button"
                    onClick={() => onToggleDivision(division.id)}
                    aria-expanded={isOpen}
                    aria-controls={`division-panel-${division.id}`}
                    className="w-full min-h-[48px] px-4 py-3 bg-[#0f295c] hover:bg-[#153675] text-white flex items-center justify-between gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-2 w-2 rounded-full bg-cyan-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold truncate">
                        {divisionTitle}
                      </span>
                      <span className="text-xs text-slate-300 font-normal whitespace-nowrap">
                        · {division.items.length} menu
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-200 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-200 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                )}

                {isOpen && (
                  <div
                    id={`division-panel-${division.id}`}
                    className="divide-y divide-slate-100 bg-white"
                  >
                    {division.items.map((item) => {
                      const isKpiAgent = item.kind === 'kpi-agent';
                      const isDivisionKpi = item.kind === 'kpi-division';
                      const hasSavedLink = Boolean(savedLinks[item.id]);
                      const itemLabel =
                        texts.submenuLabels[item.id] ?? item.label;

                      if (isEditMode) {
                        return (
                          <div
                            key={item.id}
                            className={`w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-3 text-sm ${
                              isKpiAgent
                                ? 'bg-blue-50/70 text-blue-900 font-semibold'
                                : 'text-slate-700'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <EditableText
                                value={itemLabel}
                                onChange={(v) => onUpdateSubmenuLabel(item.id, v)}
                                isEditing={true}
                                className="text-sm"
                                ariaLabel={`Edit nama sub-menu ${itemLabel}`}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => onSelectSubmenu(division, item)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-blue-700 hover:bg-blue-100/70 shrink-0"
                            >
                              <span>Buka</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectSubmenu(division, item)}
                          className={`w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                            isKpiAgent
                              ? 'bg-blue-50/70 hover:bg-blue-100/70 text-blue-900 font-semibold'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="truncate">{itemLabel}</span>

                          <span className="flex items-center gap-2 shrink-0 text-xs">
                            {isKpiAgent && (
                              <span className="text-blue-700 font-medium whitespace-nowrap">
                                Live Sheets
                              </span>
                            )}
                            {isDivisionKpi && (
                              <span className="text-slate-500 font-normal whitespace-nowrap">
                                {hasSavedLink ? 'Terhubung' : 'KPI'}
                              </span>
                            )}
                            {!isKpiAgent && !isDivisionKpi && hasSavedLink && (
                              <span className="text-emerald-700 font-normal whitespace-nowrap">
                                Link tersimpan
                              </span>
                            )}
                            <ArrowRight
                              className={`h-3.5 w-3.5 ${
                                isKpiAgent ? 'text-blue-700' : 'text-slate-400'
                              }`}
                              aria-hidden="true"
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
