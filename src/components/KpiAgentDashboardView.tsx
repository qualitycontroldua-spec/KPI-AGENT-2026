import { ArrowLeft } from 'lucide-react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { DashboardSummary, MonthlyPivotRow } from '../types/kpi';
import { EditableText } from './EditableText';
import { KpiSummaryStrip } from './KpiSummaryStrip';
import { MonthlyMatrixTable } from './MonthlyMatrixTable';
import { ParameterAnalysisView } from './ParameterAnalysisView';
import { TrendChartCard } from './TrendChartCard';

interface KpiAgentDashboardViewProps {
  activeTab: 'overview' | 'parameters';
  onSelectTab: (tab: 'overview' | 'parameters') => void;
  summary: DashboardSummary;
  filteredPivot: MonthlyPivotRow[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  activeParameter: string;
  onSelectParameter: (param: string) => void;
  contextEyebrow: string;
  backLabel: string;
  onBack: () => void;
  onOpenAgentList: () => void;
  showDivisionKpis: boolean;
  onOpenKpiSupport: () => void;
  onOpenKpiQad: () => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateParameterLabel: (parameterKey: string, label: string) => void;
  lastSyncedAt: string | null;
}

export function KpiAgentDashboardView({
  activeTab,
  onSelectTab,
  summary,
  filteredPivot,
  selectedMonth,
  onSelectMonth,
  activeParameter,
  onSelectParameter,
  contextEyebrow,
  backLabel,
  onBack,
  onOpenAgentList,
  showDivisionKpis,
  onOpenKpiSupport,
  onOpenKpiQad,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateParameterLabel,
  lastSyncedAt,
}: KpiAgentDashboardViewProps) {
  const selectedMonthRow =
    selectedMonth !== 'ALL'
      ? filteredPivot.find((m) => m.bulan === selectedMonth) ?? null
      : filteredPivot.length === 1
        ? filteredPivot[0]
        : null;

  const pivotToDisplay =
    filteredPivot.length > 0 ? filteredPivot : summary.monthlyPivot;

  return (
    <div className="space-y-6">
      {/* Unified KPI Agent Overview Header + Ringkasan / Analisis Parameter Switcher */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">{contextEyebrow}</p>
          <div>
            {selectedMonth === 'ALL' ? (
              <EditableText
                as="h2"
                value={texts.kpiSectionTitle}
                onChange={(v) => onUpdateText('kpiSectionTitle', v)}
                isEditing={isEditMode}
                className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
                ariaLabel="Edit judul KPI Agent Overview"
              />
            ) : (
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex flex-wrap items-center gap-1.5">
                <EditableText
                  value={texts.kpiMonthTitlePrefix}
                  onChange={(v) => onUpdateText('kpiMonthTitlePrefix', v)}
                  isEditing={isEditMode}
                  ariaLabel="Edit awalan judul rincian bulan"
                />
                <span>{selectedMonth} 2026</span>
              </h2>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {summary.overallComplianceRate !== null
              ? `${summary.overallComplianceRate}% tingkat kepatuhan (${summary.metRows}/${summary.filledRows} target tercapai)`
              : 'Belum ada data terisi'}{' '}
            · {summary.pendingRows} entri menunggu input
            {lastSyncedAt ? ` · Live Google Sheets (${lastSyncedAt})` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAgentList}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#173a7d] dark:hover:bg-blue-500 whitespace-nowrap"
          >
            <span>{texts.agentBreadcrumbName}</span>
          </button>

          {showDivisionKpis && (
            <>
              <button
                type="button"
                onClick={onOpenKpiSupport}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <span>{texts.kpiSupportBreadcrumbName}</span>
              </button>
              <button
                type="button"
                onClick={onOpenKpiQad}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <span>{texts.kpiQadBreadcrumbName}</span>
              </button>
            </>
          )}

          <div className="flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-800/80 rounded-lg w-fit">
            {isEditMode ? (
              <>
                <div
                  onClick={() => onSelectTab('overview')}
                  className={`px-2 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    activeTab === 'overview'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400'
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
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400'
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
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {texts.kpiOverviewTabLabel}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTab('parameters')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    activeTab === 'parameters'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {texts.kpiParametersTabLabel}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {activeTab === 'overview' && (
        <>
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
            monthlyPivot={pivotToDisplay}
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
            monthlyPivot={pivotToDisplay}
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
          monthlyPivot={pivotToDisplay}
          activeParameter={activeParameter}
          onSelectParameter={onSelectParameter}
          texts={texts}
          isEditMode={isEditMode}
          onUpdateText={onUpdateText}
          onUpdateParameterLabel={onUpdateParameterLabel}
        />
      )}
    </div>
  );
}
