import { ArrowRight, CheckCircle2, FileSpreadsheet, TrendingUp } from 'lucide-react';
import {
  DIVISIONS_CONFIG,
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  getAllSubmenus,
} from '../../data/divisionsConfig';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import {
  DashboardSummary,
  MonthlyPivotRow,
} from '../../types/kpi';
import { EditableText } from '../EditableText';
import { KpiSummaryStrip } from '../KpiSummaryStrip';
import { TrendChartCard } from '../TrendChartCard';
import { MonthlyMatrixTable } from '../MonthlyMatrixTable';

interface OverviewDashboardPageProps {
  summary: DashboardSummary;
  filteredPivot: MonthlyPivotRow[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  activeParameter: string;
  onSelectParameter: (param: string) => void;
  divisionFilter: 'ALL' | DivisionId;
  savedLinks: Record<string, string>;
  expandedDivisions: Record<DivisionId, boolean>;
  onToggleDivision: (divisionId: DivisionId) => void;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  onNavigateModule: (moduleId: 'performance' | 'divisions' | 'settings') => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateDivisionName: (divisionId: DivisionId, name: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
  onUpdateParameterLabel: (parameterKey: string, label: string) => void;
}

export function OverviewDashboardPage({
  summary,
  filteredPivot,
  selectedMonth,
  onSelectMonth,
  activeParameter,
  onSelectParameter,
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
  onUpdateParameterLabel,
}: OverviewDashboardPageProps) {
  const selectedMonthRow =
    selectedMonth !== 'ALL'
      ? filteredPivot.find((m) => m.bulan === selectedMonth) ?? null
      : filteredPivot.length === 1
        ? filteredPivot[0]
        : null;

  const allSubmenus = getAllSubmenus();
  const connectedCount =
    allSubmenus.filter(
      ({ item }) => item.kind === 'kpi-agent' || Boolean(savedLinks[item.id])
    ).length;

  const visibleDivisions =
    divisionFilter === 'ALL'
      ? DIVISIONS_CONFIG
      : DIVISIONS_CONFIG.filter((d) => d.id === divisionFilter);

  const strongestParam = [...summary.parameterStats]
    .filter((s) => s.complianceRate !== null)
    .sort((a, b) => (b.complianceRate ?? 0) - (a.complianceRate ?? 0))[0];

  const consumeStat = summary.parameterStats.find(
    (s) => s.parameter === 'CONSUME ORDER'
  );

  return (
    <div className="space-y-6">
      {/* Executive Header Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <div>
            <EditableText
              as="p"
              value={texts.hubEyebrow}
              onChange={(v) => onUpdateText('hubEyebrow', v)}
              isEditing={isEditMode}
              className="text-xs font-semibold text-blue-700"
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
              className="text-xs text-slate-500"
              ariaLabel="Edit subjudul Main Dashboard"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateModule('settings')}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            <span>
              {connectedCount}/{allSubmenus.length} Sumber Sheets
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateModule('performance')}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0f295c] text-white text-xs font-semibold hover:bg-[#173a7d] transition-colors whitespace-nowrap"
          >
            <span>{texts.hubQuickKpiLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 5 Live KPI Cards */}
      <KpiSummaryStrip
        parameterStats={summary.parameterStats}
        selectedMonthRow={selectedMonthRow}
        activeParameter={activeParameter}
        onSelectParameter={onSelectParameter}
        parameterLabels={texts.parameterLabels}
        isEditMode={isEditMode}
        onUpdateParameterLabel={onUpdateParameterLabel}
      />

      {/* Looker Studio Multi-Chart Analytics Grid: Trend Chart (2 cols) + Executive Insights & Division Connectivity (1 col) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-start">
        <div className="xl:col-span-2">
          <TrendChartCard
            monthlyPivot={filteredPivot.length > 0 ? filteredPivot : summary.monthlyPivot}
            parameterStats={summary.parameterStats}
            activeParameter={activeParameter}
            onSelectParameter={onSelectParameter}
            selectedMonth={selectedMonth}
            onSelectMonth={onSelectMonth}
            texts={texts}
            isEditMode={isEditMode}
            onUpdateText={onUpdateText}
            onUpdateParameterLabel={onUpdateParameterLabel}
          />
        </div>

        <div className="space-y-4">
          {/* Executive Insights */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900">
                Executive Insight
              </h3>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Tingkat kepatuhan KPI Agent 2026 mencapai{' '}
                  <strong className="font-mono tabular-nums text-slate-900">
                    {summary.overallComplianceRate ?? 0}%
                  </strong>{' '}
                  ({summary.metRows}/{summary.filledRows} target tercapai).
                </span>
              </li>

              {consumeStat && consumeStat.bestMonth && (
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-blue-600 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Puncak produktivitas{' '}
                    <strong className="text-slate-900">
                      {texts.parameterLabels['CONSUME ORDER'] ?? 'Consume Order'}
                    </strong>{' '}
                    terjadi pada{' '}
                    <strong className="text-slate-900">
                      {consumeStat.bestMonth}
                    </strong>{' '}
                    ({consumeStat.max} / Day, rata-rata {consumeStat.averageDisplay}).
                  </span>
                </li>
              )}

              {strongestParam && (
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-blue-600 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Konsistensi tertinggi:{' '}
                    <strong className="text-slate-900">
                      {texts.parameterLabels[strongestParam.parameter] ??
                        strongestParam.label}
                    </strong>{' '}
                    ({strongestParam.metCount}/{strongestParam.filledCount} bulan lulus).
                  </span>
                </li>
              )}

              <li className="pt-2 border-t border-slate-100 text-slate-500">
                {summary.pendingRows > 0
                  ? `${summary.pendingRows} entri (November–Desember) menunggu pengisian di Google Spreadsheet asli.`
                  : 'Seluruh 12 bulan tahun 2026 sudah terisi lengkap.'}
              </li>
            </ul>
          </section>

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
                const linked = division.items.filter(
                  (item) =>
                    item.kind === 'kpi-agent' || Boolean(savedLinks[item.id])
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
                        className="h-full bg-[#0f295c] rounded transition-all duration-200"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Monthly Matrix Table */}
      <MonthlyMatrixTable
        monthlyPivot={filteredPivot.length > 0 ? filteredPivot : summary.monthlyPivot}
        selectedMonth={selectedMonth}
        onSelectMonth={onSelectMonth}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateText={onUpdateText}
        onUpdateParameterLabel={onUpdateParameterLabel}
      />

      {/* Direct Access to 4 Divisions & Sub-menus */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Akses Cepat 4 Divisi &amp; Sub-Menu
            </h3>
            <p className="text-xs text-slate-500">
              Klik sub-menu untuk membuka dashboard analitik atau menempelkan link Google Spreadsheet.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {visibleDivisions.map((division) => {
            const isOpen = Boolean(expandedDivisions[division.id]);
            const divTitle = texts.divisionNames[division.id] ?? division.name;

            return (
              <div
                key={division.id}
                id={`division-card-${division.id}`}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="w-full min-h-[46px] px-4 py-2.5 bg-[#0f295c] text-white flex items-center justify-between gap-3">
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
                      const isKpiAgent = item.kind === 'kpi-agent';
                      const hasSavedLink = Boolean(savedLinks[item.id]);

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
                            isKpiAgent
                              ? 'bg-blue-50/70 hover:bg-blue-100/70 text-blue-900 font-semibold'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="truncate">{itemLabel}</span>
                          <span className="flex items-center gap-2 shrink-0 text-xs">
                            {isKpiAgent && (
                              <span className="text-blue-700 font-medium">
                                Live Sheets
                              </span>
                            )}
                            {!isKpiAgent && hasSavedLink && (
                              <span className="text-emerald-700">Terhubung</span>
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
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
