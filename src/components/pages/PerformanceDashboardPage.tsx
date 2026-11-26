import {
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  getSubmenusByModule,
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
import { ParameterAnalysisView } from '../ParameterAnalysisView';
import { SubmenuModuleGrid } from '../SubmenuModuleGrid';

interface PerformanceDashboardPageProps {
  activeTab: 'overview' | 'parameters';
  onSelectTab: (tab: 'overview' | 'parameters') => void;
  summary: DashboardSummary;
  filteredPivot: MonthlyPivotRow[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  activeParameter: string;
  onSelectParameter: (param: string) => void;
  divisionFilter: 'ALL' | DivisionId;
  savedLinks: Record<string, string>;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateModuleTitle: (title: string) => void;
  onUpdateModuleSubtitle: (subtitle: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
  onUpdateParameterLabel: (parameterKey: string, label: string) => void;
  lastSyncedAt: string | null;
}

export function PerformanceDashboardPage({
  activeTab,
  onSelectTab,
  summary,
  filteredPivot,
  selectedMonth,
  onSelectMonth,
  activeParameter,
  onSelectParameter,
  divisionFilter,
  savedLinks,
  onSelectSubmenu,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateModuleTitle,
  onUpdateModuleSubtitle,
  onUpdateSubmenuLabel,
  onUpdateParameterLabel,
  lastSyncedAt,
}: PerformanceDashboardPageProps) {
  const selectedMonthRow =
    selectedMonth !== 'ALL'
      ? filteredPivot.find((m) => m.bulan === selectedMonth) ?? null
      : filteredPivot.length === 1
        ? filteredPivot[0]
        : null;

  const allPerfEntries = getSubmenusByModule('performance');
  const filteredEntries =
    divisionFilter === 'ALL'
      ? allPerfEntries
      : allPerfEntries.filter((e) => e.division.id === divisionFilter);

  return (
    <div className="space-y-6">
      {/* Header + Ringkasan / Analisis Parameter Switcher */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-xs font-semibold text-blue-700">
            03 · Performance Dashboard &amp; {texts.kpiBreadcrumbName}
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
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit shrink-0">
          {isEditMode ? (
            <>
              <div
                onClick={() => onSelectTab('overview')}
                className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  activeTab === 'overview'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600'
                }`}
              >
                <EditableText
                  value={texts.kpiOverviewTabLabel}
                  onChange={(v) => onUpdateText('kpiOverviewTabLabel', v)}
                  isEditing={true}
                  ariaLabel="Edit nama tab Ringkasan"
                />
              </div>
              <div
                onClick={() => onSelectTab('parameters')}
                className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  activeTab === 'parameters'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600'
                }`}
              >
                <EditableText
                  value={texts.kpiParametersTabLabel}
                  onChange={(v) => onUpdateText('kpiParametersTabLabel', v)}
                  isEditing={true}
                  ariaLabel="Edit nama tab Analisis Parameter"
                />
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onSelectTab('overview')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeTab === 'overview'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {texts.kpiOverviewTabLabel}
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('parameters')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeTab === 'parameters'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {texts.kpiParametersTabLabel}
              </button>
            </>
          )}
        </div>
      </section>

      {activeTab === 'overview' && (
        <>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2">
            <div>
              {selectedMonth === 'ALL' ? (
                <EditableText
                  as="h3"
                  value={texts.kpiSectionTitle}
                  onChange={(v) => onUpdateText('kpiSectionTitle', v)}
                  isEditing={isEditMode}
                  className="text-lg font-bold tracking-tight text-slate-900"
                  ariaLabel="Edit judul performa KPI Agent 2026"
                />
              ) : (
                <h3 className="text-lg font-bold tracking-tight text-slate-900 flex flex-wrap items-center gap-1.5">
                  <EditableText
                    value={texts.kpiMonthTitlePrefix}
                    onChange={(v) => onUpdateText('kpiMonthTitlePrefix', v)}
                    isEditing={isEditMode}
                    ariaLabel="Edit awalan judul rincian bulan"
                  />
                  <span>{selectedMonth} 2026</span>
                </h3>
              )}
              <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                {summary.overallComplianceRate !== null
                  ? `${summary.overallComplianceRate}% tingkat kepatuhan (${summary.metRows}/${summary.filledRows} target tercapai)`
                  : 'Belum ada data terisi'}{' '}
                · {summary.pendingRows} entri menunggu input
                {lastSyncedAt ? ` · Live Google Sheets (${lastSyncedAt})` : ''}
              </p>
            </div>
          </div>

          <KpiSummaryStrip
            parameterStats={summary.parameterStats}
            selectedMonthRow={selectedMonthRow}
            activeParameter={activeParameter}
            onSelectParameter={onSelectParameter}
            parameterLabels={texts.parameterLabels}
            isEditMode={isEditMode}
            onUpdateParameterLabel={onUpdateParameterLabel}
          />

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

          <MonthlyMatrixTable
            monthlyPivot={filteredPivot.length > 0 ? filteredPivot : summary.monthlyPivot}
            selectedMonth={selectedMonth}
            onSelectMonth={onSelectMonth}
            texts={texts}
            isEditMode={isEditMode}
            onUpdateText={onUpdateText}
            onUpdateParameterLabel={onUpdateParameterLabel}
          />
        </>
      )}

      {activeTab === 'parameters' && (
        <ParameterAnalysisView
          parameterStats={summary.parameterStats}
          monthlyPivot={filteredPivot.length > 0 ? filteredPivot : summary.monthlyPivot}
          activeParameter={activeParameter}
          onSelectParameter={onSelectParameter}
          texts={texts}
          isEditMode={isEditMode}
          onUpdateText={onUpdateText}
          onUpdateParameterLabel={onUpdateParameterLabel}
        />
      )}

      {/* Performance & Quality Sub-menus across 4 divisions */}
      <SubmenuModuleGrid
        title="Sub-Menu Performance, KPI Divisi &amp; Quality"
        subtitle="Hubungkan KPI 2026 Supervisor/Support, Hasil Tapping, QMS, SOP, dan Improvement dari Google Spreadsheets."
        entries={filteredEntries}
        savedLinks={savedLinks}
        onSelectSubmenu={onSelectSubmenu}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateSubmenuLabel={onUpdateSubmenuLabel}
      />
    </div>
  );
}
