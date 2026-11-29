import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Award,
  BarChart3,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileCheck2,
  FileSpreadsheet,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  DIVISIONS_CONFIG,
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  getAllSubmenus,
  isLiveBuiltInSubmenu,
} from '../../data/divisionsConfig';
import { DIVISION_THEMES, MODULE_THEMES } from '../../data/moduleThemes';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import { DashboardSummary } from '../../types/kpi';
import { AgentSheetDataset } from '../../services/agentSheetParser';
import { RekapCutiDataset } from '../../services/cutiSheetParser';
import { DivisionKpiDataset } from '../../services/divisionKpiParser';
import { PnpSheetDataset } from '../../services/pnpSheetParser';
import { SdmSheetDataset } from '../../services/sdmSheetParser';
import { TudinTusifDataset } from '../../services/tudinTusifParser';
import { RekapAbsenDataset } from '../../services/rekapAbsenParser';
import { CcmDataset } from '../../services/ccmDriveParser';
import { buildOverviewResume } from '../../utils/overviewResume';
import { EditableText } from '../EditableText';
import { AnimatedCard, AnimatedCountUp } from '../DashboardMotion';
import {
  AgeDistributionColumnChart,
  InteractiveDonutChart,
  MonthlyComparisonChart,
} from '../charts/OverviewCharts';

export type OverviewLiveTarget =
  | 'kpi-supervisor'
  | 'kpi-team-leader'
  | 'kpi-agent'
  | 'agent-list'
  | 'kpi-support'
  | 'kpi-qad'
  | 'pnp-list'
  | 'sisa-cuti'
  | 'kelengkapan-sdm'
  | 'tudin-tushift'
  | 'rekap-absen'
  | 'ccm-drive';

interface OverviewDashboardPageProps {
  divisionFilter: 'ALL' | DivisionId;
  selectedPeriod: string;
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
  onOpenLiveView: (target: OverviewLiveTarget) => void;
  sdmDataset: SdmSheetDataset | null;
  cutiDataset: RekapCutiDataset | null;
  pnpDataset: PnpSheetDataset | null;
  agentDataset: AgentSheetDataset | null;
  teamLeaderKpiDataset: DivisionKpiDataset | null;
  supportKpiDataset: DivisionKpiDataset | null;
  qadKpiDataset: DivisionKpiDataset | null;
  supervisorKpiDataset: DivisionKpiDataset | null;
  tudinDataset?: TudinTusifDataset | null;
  rekapAbsenDataset?: RekapAbsenDataset | null;
  ccmDataset?: CcmDataset | null;
  kpiSummary: DashboardSummary;
  loadingLiveSheets?: boolean;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateDivisionName: (divisionId: DivisionId, name: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
}

type DemographicDonutTab = 'gender' | 'education' | 'marital';
type KpiVisualTab = 'monthly' | 'tl-ranking';

export function OverviewDashboardPage({
  divisionFilter,
  selectedPeriod,
  savedLinks,
  expandedDivisions,
  onToggleDivision,
  onSelectSubmenu,
  onNavigateModule,
  onOpenLiveView,
  sdmDataset,
  cutiDataset,
  pnpDataset,
  agentDataset,
  teamLeaderKpiDataset,
  supportKpiDataset,
  qadKpiDataset,
  supervisorKpiDataset,
  tudinDataset = null,
  rekapAbsenDataset = null,
  ccmDataset = null,
  kpiSummary,
  loadingLiveSheets = false,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateDivisionName,
  onUpdateSubmenuLabel,
}: OverviewDashboardPageProps) {
  const [kpiDropdownOpen, setKpiDropdownOpen] = useState<Record<string, boolean>>({});
  const [demographicTab, setDemographicTab] =
    useState<DemographicDonutTab>('gender');
  const [kpiVisualTab, setKpiVisualTab] = useState<KpiVisualTab>('monthly');

  const resume = useMemo(
    () =>
      buildOverviewResume({
        sdmDataset,
        cutiDataset,
        pnpDataset,
        agentDataset,
        teamLeaderKpiDataset,
        supportKpiDataset,
        qadKpiDataset,
        supervisorKpiDataset,
        tudinDataset,
        rekapAbsenDataset,
        ccmDataset,
        kpiSummary,
        divisionFilter,
        selectedPeriod,
      }),
    [
      sdmDataset,
      cutiDataset,
      pnpDataset,
      agentDataset,
      teamLeaderKpiDataset,
      supportKpiDataset,
      qadKpiDataset,
      supervisorKpiDataset,
      tudinDataset,
      rekapAbsenDataset,
      ccmDataset,
      kpiSummary,
      divisionFilter,
      selectedPeriod,
    ]
  );

  const allSubmenus = getAllSubmenus();
  const connectedCount = allSubmenus.filter(
    ({ item }) => isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
  ).length;

  const theme = MODULE_THEMES.overview;

  const activeDonutSlices =
    demographicTab === 'gender'
      ? resume.sdm.genderSlices
      : demographicTab === 'education'
        ? resume.sdm.educationSlices
        : resume.sdm.maritalSlices;

  const maxPositionCount = Math.max(
    1,
    ...resume.sdm.positionBars.map((p) => p.count)
  );
  const maxTlScore = Math.max(
    100,
    ...resume.kpi.teamLeaderRanking.map((tl) => tl.avgHasilYtd ?? 0)
  );
  const maxCutiUsage = Math.max(
    1,
    ...resume.cuti.topGroupsByUsage.map((g) => g.totalTerpakai)
  );
  const maxTudinMonth = Math.max(
    1,
    ...resume.tudin.monthlyBreakdown.map((m) => m.tudinTotal + m.tusiftTotal)
  );
  const maxAbsenMonth = Math.max(
    1,
    ...resume.absen.monthlyTrend.map((m) => m.totalKetidakhadiran)
  );
  const maxCcmMonth = Math.max(
    1,
    ...resume.ccm.monthlyTrend.map((m) =>
      Math.max(m.konselingCount, m.verifikasiCount)
    )
  );
  const overallKpiNumber = Number.parseFloat(resume.kpi.overallAvgDisplay);
  const overallKpiDecimals = resume.kpi.overallAvgDisplay.includes('.')
    ? (resume.kpi.overallAvgDisplay.split('.')[1]?.replace('%', '').length ?? 1)
    : 0;

  return (
    <div className="space-y-6">
      {/* 1. Executive Hero Summary Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f295c] via-[#153675] to-[#1d4ed8] text-white p-5 sm:p-6 shadow-sm">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200 font-medium">
              <EditableText
                as="span"
                value={texts.hubEyebrow}
                onChange={(v) => onUpdateText('hubEyebrow', v)}
                isEditing={isEditMode}
                className={`text-xs font-semibold uppercase tracking-wider text-blue-200 ${
                  isEditMode ? 'border-blue-300/60 bg-white/10' : ''
                }`}
                ariaLabel="Edit label atas Executive Overview"
              />
              <span aria-hidden="true" className="text-blue-300/60">
                ·
              </span>
              <span className="font-mono tabular-nums text-blue-100">
                {resume.connectedSourceCount}/{resume.totalLiveSources} Sumber Live Terhubung
              </span>
              {loadingLiveSheets && (
                <span className="text-blue-200 text-[11px]">
                  (Menyinkronkan...)
                </span>
              )}
            </div>

            <div>
              <EditableText
                as="h2"
                value={texts.hubTitle}
                onChange={(v) => onUpdateText('hubTitle', v)}
                isEditing={isEditMode}
                className={`text-xl sm:text-2xl font-bold tracking-tight text-white ${
                  isEditMode ? 'border-blue-300/70 bg-white/10' : ''
                }`}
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
                className={`text-xs sm:text-sm text-blue-100/90 max-w-3xl leading-relaxed ${
                  isEditMode ? 'border-blue-300/70 bg-white/10' : ''
                }`}
                ariaLabel="Edit subjudul Main Dashboard"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateModule('settings')}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-white/25 bg-white/10 text-xs font-medium text-white hover:bg-white/20 transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              <span className="font-mono tabular-nums">
                {connectedCount}/{allSubmenus.length} Sumber Sheets
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateModule('performance')}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-white text-[#0f295c] hover:bg-blue-50 dark:hover:bg-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shadow-xs"
            >
              <span>{texts.hubQuickKpiLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. 6 Executive Resume KPI Cards (Clickable to Live Dashboards) */}
      <section
        aria-label="Ringkasan Metrik Utama QC2"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
      >
        <AnimatedCard index={0} hoverLift className="flex">
        <button
          type="button"
          onClick={() => onOpenLiveView('kelengkapan-sdm')}
          className="group w-full text-left bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 hover:border-blue-300 dark:hover:border-blue-500/50 rounded-xl p-4 shadow-2xs transition-all hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total SDM QC2
            </span>
            <span className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
              <Users className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            <AnimatedCountUp value={resume.sdm.available ? resume.sdm.total : null} />
          </p>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums leading-snug">
            {resume.sdm.available
              ? `${resume.sdm.maleCount} Pria · ${resume.sdm.femaleCount} Wanita${
                  resume.sdm.avgAgeYears !== null
                    ? ` · Avg ${resume.sdm.avgAgeYears} thn`
                    : ''
                }`
              : 'Menunggu data SDM QC2'}
          </p>
          <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
            <span>Detail SDM &amp; NIK</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </button>
        </AnimatedCard>

        <AnimatedCard index={1} hoverLift className="flex">
        <button
          type="button"
          onClick={() => onNavigateModule('performance')}
          className="group w-full text-left bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 hover:border-amber-300 dark:hover:border-amber-500/50 rounded-xl p-4 shadow-2xs transition-all hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Rata-Rata KPI Divisi
            </span>
            <span className="h-8 w-8 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            <AnimatedCountUp
              value={Number.isFinite(overallKpiNumber) ? overallKpiNumber : null}
              decimals={overallKpiDecimals}
              suffix="%"
              emptyDisplay={resume.kpi.overallAvgDisplay}
            />
          </p>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums leading-snug">
            SPV {resume.kpi.supervisorAvg !== null ? `${resume.kpi.supervisorAvg}%` : '—'} · TL{' '}
            {resume.kpi.teamLeaderAvg !== null ? `${resume.kpi.teamLeaderAvg}%` : '—'} · Sup{' '}
            {resume.kpi.supportAvg !== null ? `${resume.kpi.supportAvg}%` : '—'} · QAD{' '}
            {resume.kpi.qadAvg !== null ? `${resume.kpi.qadAvg}%` : '—'}
          </p>
          <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 group-hover:translate-x-0.5 transition-transform">
            <span>Buka 03. Performance</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </button>
        </AnimatedCard>

        <AnimatedCard index={2} hoverLift className="flex">
        <button
          type="button"
          onClick={() => onOpenLiveView('pnp-list')}
          className="group w-full text-left bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 hover:border-emerald-300 dark:hover:border-emerald-500/50 rounded-xl p-4 shadow-2xs transition-all hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Evaluasi PNP QC2
            </span>
            <span className="h-8 w-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Award className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            <AnimatedCountUp
              value={resume.pnp.avgScore}
              decimals={resume.pnp.avgScore !== null && !Number.isInteger(resume.pnp.avgScore) ? 1 : 0}
              suffix="%"
            />
          </p>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums leading-snug">
            {resume.pnp.available
              ? `${resume.pnp.totalParticipants} peserta · Kelulusan ${resume.pnp.passRate ?? 0}%`
              : 'Menunggu data PNP'}
          </p>
          <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform">
            <span>Lihat Hasil PNP</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </button>
        </AnimatedCard>

        <AnimatedCard index={3} hoverLift className="flex">
        <button
          type="button"
          onClick={() => onOpenLiveView('sisa-cuti')}
          className="group w-full text-left bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 hover:border-indigo-300 dark:hover:border-indigo-500/50 rounded-xl p-4 shadow-2xs transition-all hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Saldo Sisa Cuti QC2
            </span>
            <span className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            <AnimatedCountUp
              value={resume.cuti.available ? resume.cuti.totalSisa : null}
              suffix=" hari"
            />
          </p>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums leading-snug">
            {resume.cuti.available
              ? `${resume.cuti.totalTerpakai} terpakai · ${resume.cuti.totalPersonnel} personel`
              : 'Menunggu data Rekap Cuti'}
          </p>
          <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
            <span>Lihat Rekap Cuti</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </button>
        </AnimatedCard>

        <AnimatedCard index={4} hoverLift className="flex">
        <button
          type="button"
          onClick={() => onOpenLiveView('tudin-tushift')}
          className="group w-full text-left bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 hover:border-rose-300 dark:hover:border-rose-500/50 rounded-xl p-4 shadow-2xs transition-all hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Rekap Tudin &amp; Tusift
            </span>
            <span className="h-8 w-8 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            <AnimatedCountUp
              value={resume.tudin.available ? resume.tudin.totalSubmissions : null}
              suffix=" form"
            />
          </p>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums leading-snug">
            {resume.tudin.available
              ? `Tudin ${resume.tudin.tudinCount} · Tusift ${resume.tudin.tusiftCount} · ${resume.tudin.uniqueViolationPersonnel} org >2x`
              : 'Menunggu data Drive Jan–Nov'}
          </p>
          <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-400 group-hover:translate-x-0.5 transition-transform">
            <span>Lihat Rekap Tudin Tusift</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </button>
        </AnimatedCard>

        <AnimatedCard index={5} hoverLift className="flex">
        <button
          type="button"
          onClick={() => onOpenLiveView('rekap-absen')}
          className="group w-full text-left bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 hover:border-teal-300 dark:hover:border-teal-500/50 rounded-xl p-4 shadow-2xs transition-all hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Rekap Absen QC2
            </span>
            <span className="h-8 w-8 rounded-lg bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            <AnimatedCountUp
              value={resume.absen.available ? resume.absen.attendanceRatePct : null}
              decimals={Number.isInteger(resume.absen.attendanceRatePct) ? 0 : 1}
              suffix="%"
            />
          </p>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums leading-snug">
            {resume.absen.available
              ? `HK ${resume.absen.hkRealisasi.toLocaleString('id-ID')}/${resume.absen.hkRoster.toLocaleString('id-ID')} · ${resume.absen.totalKetidakhadiran} hr tidak hadir`
              : 'Menunggu data Drive Jan–Nov'}
          </p>
          <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400 group-hover:translate-x-0.5 transition-transform">
            <span>Lihat Absen &amp; Jadwal REAL</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </button>
        </AnimatedCard>
      </section>

      {/* 3. Section: Demografi & Profil SDM QC2 */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-1.5 w-6 rounded-full bg-blue-600 shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 truncate">
              Demografi &amp; Kesiapan SDM QC2
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenLiveView('kelengkapan-sdm')}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            Detail SDM QC2 →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {/* Card 1: Donut Chart (Gender / Pendidikan / Status Nikah) */}
          <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Proporsi SDM QC2
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Arahkan kursor atau klik kategori untuk rincian.
                </p>
              </div>
              <div
                role="tablist"
                aria-label="Pilih kategori proporsi SDM"
                className="inline-flex items-center p-0.5 bg-slate-100/90 dark:bg-slate-800/80 rounded-lg"
              >
                {(
                  [
                    { id: 'gender', label: 'Gender' },
                    { id: 'education', label: 'Pendidikan' },
                    { id: 'marital', label: 'Status' },
                  ] as const
                ).map((tab) => {
                  const active = demographicTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setDemographicTab(tab.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors ${
                        active
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <InteractiveDonutChart
              slices={activeDonutSlices}
              centerValue={resume.sdm.total}
              centerLabel="Total SDM"
            />
          </div>

          {/* Card 2: Age Distribution Stacked Column Chart */}
          <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Distribusi Usia Personel QC2
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sebaran kelompok usia &amp; rasio Laki-Laki vs Perempuan.
              </p>
            </div>

            <AgeDistributionColumnChart
              buckets={resume.sdm.ageBuckets}
              avgAgeYears={resume.sdm.avgAgeYears}
              minAgeYears={resume.sdm.minAgeYears}
              maxAgeYears={resume.sdm.maxAgeYears}
              ageValidCount={resume.sdm.ageValidCount}
            />
          </div>

          {/* Card 3: Position Composition + Create NIK Readiness */}
          <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Komposisi Jabatan &amp; Kesiapan NIK
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Distribusi posisi operasional &amp; kelengkapan berkas HR.
              </p>
            </div>

            <div className="space-y-2.5">
              {resume.sdm.positionBars.length > 0 ? (
                resume.sdm.positionBars.slice(0, 5).map((pos) => {
                  const pct = Math.round((pos.count / maxPositionCount) * 100);
                  return (
                    <div key={pos.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                          {pos.name}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                          {pos.count} org ({pos.readyCount} siap)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-[#0f295c] dark:bg-blue-500 rounded transition-all duration-200"
                          style={{ width: `${Math.max(5, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500 py-6 text-center">
                  Menunggu data jabatan SDM QC2...
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Kesiapan Dokumen Create NIK
                </span>
                <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                  {resume.sdm.readyCount}/{resume.sdm.total} ({resume.sdm.readyPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-500 rounded transition-all duration-200"
                  style={{ width: `${Math.max(4, resume.sdm.readyPct)}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                Rata-rata kelengkapan kolom: {resume.sdm.avgCompletenessPct}% ·{' '}
                {resume.sdm.incompleteCount} perlu dilengkapi
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Section: Perbandingan KPI & Performa 4 Divisi */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-1.5 w-6 rounded-full bg-amber-500 shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 truncate">
              Perbandingan KPI &amp; Performa Lintas Divisi
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateModule('performance')}
            className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            Buka 03. Performance →
          </button>
        </div>

        {/* 4 Division Comparison Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {resume.kpi.divisionCards.map((card) => {
            const divTheme = DIVISION_THEMES[card.id];
            const isHighlighted =
              divisionFilter === 'ALL' || divisionFilter === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onOpenLiveView(card.viewTarget)}
                className={`group text-left bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border rounded-xl p-4 shadow-2xs flex flex-col justify-between gap-3 transition-all hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  divisionFilter === card.id
                    ? 'border-blue-500 ring-2 ring-blue-500/20'
                    : 'border-white/75 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600'
                } ${!isHighlighted ? 'opacity-65 hover:opacity-100' : ''}`}
              >
                <div className="space-y-2.5 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span
                        className={`h-2.5 w-2.5 rounded-xs ${divTheme.barFillClass} shrink-0`}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {card.divisionName}
                      </span>
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {card.personnelCount} org
                    </span>
                  </div>

                  <div>
                    <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {card.scoreLabel}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {card.unitLabel}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400 shrink-0">Top</span>
                      {card.topPerformerName ? (
                        <span className="inline-flex items-center justify-end gap-1 min-w-0 font-medium text-slate-800 dark:text-slate-200">
                          <span className="truncate">{card.topPerformerName}</span>
                          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                            ({card.topPerformerScore ?? '—'}%)
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">—</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400 font-sans">Skor PNP</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {card.pnpAvg !== null ? `${card.pnpAvg}%` : '—'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between gap-2 w-full">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-snug">
                    {card.note}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 group-hover:text-blue-700 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Chart Switcher: Monthly Cross-Division Trend vs 5 Team Leader Ranking */}
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {kpiVisualTab === 'monthly'
                  ? 'Tren Bulanan KPI & PNP Lintas Divisi'
                  : 'Peringkat Performa 5 Team Leader (KPI Agent Detail)'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {kpiVisualTab === 'monthly'
                  ? 'Bandingkan tren KPI Supervisor, KPI Team Leader, KPI Support, KPI QAD, kepatuhan KPI Agent, dan skor PNP per bulan.'
                  : 'Rata-rata hasil YTD seluruh agent binaan masing-masing Team Leader.'}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Pilih tampilan grafik perbandingan KPI"
              className="inline-flex items-center p-1 bg-slate-100/90 dark:bg-slate-800/80 rounded-lg self-start sm:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={kpiVisualTab === 'monthly'}
                onClick={() => setKpiVisualTab('monthly')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  kpiVisualTab === 'monthly'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Tren Bulanan Lintas Divisi
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={kpiVisualTab === 'tl-ranking'}
                onClick={() => setKpiVisualTab('tl-ranking')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  kpiVisualTab === 'tl-ranking'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Performa 5 Team Leader
              </button>
            </div>
          </div>

          {kpiVisualTab === 'monthly' ? (
            <MonthlyComparisonChart
              series={resume.kpi.monthlySeries}
              divisionFilter={divisionFilter}
            />
          ) : resume.kpi.teamLeaderRanking.length > 0 ? (
            <div className="space-y-3 pt-1">
              {resume.kpi.teamLeaderRanking.map((tl, idx) => {
                const score = tl.avgHasilYtd ?? 0;
                const widthPct = Math.round((score / maxTlScore) * 100);
                return (
                  <div
                    key={tl.tl}
                    className="rounded-lg border border-slate-100 dark:border-slate-700/60 bg-slate-50/60 dark:bg-slate-800/50 p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`inline-flex items-center justify-center h-5 w-5 rounded font-mono tabular-nums text-[11px] font-bold shrink-0 ${
                            idx === 0
                              ? 'bg-amber-500 text-white'
                              : 'bg-blue-600 text-white'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {tl.tl}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums shrink-0">
                          · {tl.agentCount} agent
                        </span>
                        {tl.topAgentName && (
                          <span className="hidden md:inline text-slate-500 dark:text-slate-400 truncate">
                            · Top: <strong className="font-medium text-slate-700 dark:text-slate-200">{tl.topAgentName}</strong> ({tl.topAgentHasil ?? '—'}%)
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 font-mono tabular-nums shrink-0">
                        <span className="text-slate-600 dark:text-slate-300">
                          Consume/hr:{' '}
                          <strong className="text-slate-900 dark:text-slate-100">
                            {tl.avgConsumeYtd !== null
                              ? tl.avgConsumeYtd.toFixed(1)
                              : '—'}
                          </strong>
                        </span>
                        <span className="font-bold text-blue-700 dark:text-blue-400">
                          {tl.avgHasilYtd !== null
                            ? `${tl.avgHasilYtd.toFixed(2)}%`
                            : '—'}
                        </span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded bg-slate-200/70 dark:bg-slate-700/70 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 dark:bg-blue-500 rounded transition-all duration-200"
                        style={{ width: `${Math.max(8, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => onOpenLiveView('agent-list')}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                >
                  Lihat Rincian {resume.kpi.agentCount} Agent →
                </button>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-slate-400 dark:text-slate-500">
              Menunggu data sheet KPI Agent Detail...
            </div>
          )}
        </div>
      </section>

      {/* 5. Section: Ringkasan Evaluasi PNP & Saldo Cuti QC2 */}
      <section className="space-y-3.5">
        <div className="flex items-center gap-2.5">
          <span className="h-1.5 w-6 rounded-full bg-emerald-600 shrink-0" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 whitespace-nowrap">
            Evaluasi PNP &amp; Saldo Sisa Cuti QC2
          </h3>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700/70" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Left: PNP by Position */}
          <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Capaian Skor PNP per Posisi
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Rata-rata nilai evaluasi pengetahuan produk &amp; prosedur seluruh divisi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLiveView('pnp-list')}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
              >
                Detail PNP →
              </button>
            </div>

            {resume.pnp.byPosition.length > 0 ? (
              <div className="space-y-3">
                {resume.pnp.byPosition.map((pos) => {
                  const score = pos.avgScore ?? 0;
                  const pct = Math.min(100, Math.max(0, score));
                  return (
                    <div key={pos.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {pos.name}{' '}
                          <span className="text-slate-400 dark:text-slate-500 font-mono tabular-nums">
                            ({pos.memberCount} org)
                          </span>
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                          {pos.avgScore !== null ? `${pos.avgScore}%` : '—'}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 dark:bg-emerald-500 rounded transition-all duration-200"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-8 text-center">
                Menunggu data sheet PNP...
              </p>
            )}

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Peserta
                </p>
                <p className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {resume.pnp.totalParticipants}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Rata-Rata Skor
                </p>
                <p className="text-xs font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {resume.pnp.avgScore !== null ? `${resume.pnp.avgScore}%` : '—'}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Kelulusan
                </p>
                <p className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {resume.pnp.passRate !== null ? `${resume.pnp.passRate}%` : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Cuti Balance Donut + Top Group Usage */}
          <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Status Kuota &amp; Pemakaian Cuti QC2
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Total jatah {resume.cuti.totalJatah} hari · Terpakai{' '}
                  {resume.cuti.totalTerpakai} hari ({resume.cuti.usagePct}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLiveView('sisa-cuti')}
                className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
              >
                Detail Cuti →
              </button>
            </div>

            <InteractiveDonutChart
              slices={resume.cuti.statusSlices}
              centerValue={resume.cuti.totalSisa}
              centerLabel="Hari Tersisa"
              emptyText="Menunggu data Rekap Sisa Cuti..."
            />

            {resume.cuti.topGroupsByUsage.length > 0 && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Pemakaian Cuti Tertinggi per Tim / Atasan
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {resume.cuti.topGroupsByUsage.slice(0, 4).map((grp) => {
                    const widthPct = Math.round(
                      (grp.totalTerpakai / maxCutiUsage) * 100
                    );
                    return (
                      <div key={grp.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                            {grp.name}
                          </span>
                          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                            {grp.totalTerpakai} hr · sisa {grp.totalSisa}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 dark:bg-indigo-500 rounded transition-all duration-200"
                            style={{ width: `${Math.max(5, widthPct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5B. Section: Resume Rekap Tudin & Tusift QC2 */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-1.5 w-6 rounded-full bg-rose-600 shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 truncate">
              Resume Rekap Tudin &amp; Tusift QC2
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenLiveView('tudin-tushift')}
            className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline whitespace-nowrap shrink-0"
          >
            Detail Tudin &amp; Tusift →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left: 4 Category Breakdown + Monthly Tudin vs Tusift Bars */}
          <div className="lg:col-span-7 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Aktivitas Tukar Dinas &amp; Tukar Shift ({resume.tudin.monthsCount || 11} Bulan)
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                  {resume.tudin.available
                    ? `${resume.tudin.totalSubmissions} entri form (Tudin ${resume.tudin.tudinCount} · Tusift ${resume.tudin.tusiftCount}) · ${resume.tudin.totalPersonnel} personel terdata`
                    : 'Menunggu sinkronisasi folder Google Drive Tudin & Tusift...'}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300 shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" />
                  Tudin
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-teal-600" />
                  Tusift
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  {
                    key: 'tudinMengajukan' as const,
                    label: 'Tudin (Mengajukan)',
                    total: resume.tudin.tudinMengajukanTotal,
                    viol: resume.tudin.categoryViolations.tudinMengajukan,
                    boxCls: 'border-blue-100 dark:border-blue-500/25 bg-blue-50/50 dark:bg-blue-500/10',
                    labelCls: 'text-blue-800 dark:text-blue-300',
                  },
                  {
                    key: 'tudinDiajukan' as const,
                    label: 'Tudin (Diajukan)',
                    total: resume.tudin.tudinDiajukanTotal,
                    viol: resume.tudin.categoryViolations.tudinDiajukan,
                    boxCls: 'border-blue-100 dark:border-blue-500/25 bg-blue-50/50 dark:bg-blue-500/10',
                    labelCls: 'text-blue-800 dark:text-blue-300',
                  },
                  {
                    key: 'tusiftMengajukan' as const,
                    label: 'Tusift (Mengajukan)',
                    total: resume.tudin.tusiftMengajukanTotal,
                    viol: resume.tudin.categoryViolations.tusiftMengajukan,
                    boxCls: 'border-teal-100 dark:border-teal-500/25 bg-teal-50/50 dark:bg-teal-500/10',
                    labelCls: 'text-teal-800 dark:text-teal-300',
                  },
                  {
                    key: 'tusiftDiajukan' as const,
                    label: 'Tusift (Diajukan)',
                    total: resume.tudin.tusiftDiajukanTotal,
                    viol: resume.tudin.categoryViolations.tusiftDiajukan,
                    boxCls: 'border-teal-100 dark:border-teal-500/25 bg-teal-50/50 dark:bg-teal-500/10',
                    labelCls: 'text-teal-800 dark:text-teal-300',
                  },
                ] as const
              ).map((cat) => (
                <div
                  key={cat.key}
                  className={`rounded-lg border p-2.5 ${cat.boxCls}`}
                >
                  <p className={`text-[11px] font-medium ${cat.labelCls}`}>
                    {cat.label}
                  </p>
                  <p className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {cat.total}x
                  </p>
                  <p
                    className={`mt-0.5 text-[10px] font-mono tabular-nums font-semibold ${
                      cat.viol > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Maks 2x/bln ·{' '}
                    {cat.viol > 0 ? `${cat.viol} kasus >2x` : 'Aman (≤2x)'}
                  </p>
                </div>
              ))}
            </div>

            {resume.tudin.monthlyBreakdown.length > 0 ? (
              <div className="space-y-2 pt-1">
                {resume.tudin.monthlyBreakdown.map((m) => {
                  const tudinPct = Math.round((m.tudinTotal / maxTudinMonth) * 100);
                  const tusiftPct = Math.round(
                    (m.tusiftTotal / maxTudinMonth) * 100
                  );
                  return (
                    <div key={m.month} className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between text-xs gap-2">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                          <span>{m.shortLabel}</span>
                          {m.violationPersonnelCount > 0 && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-rose-100 dark:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 text-[10px] font-bold">
                              <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
                              {m.violationPersonnelCount} org (&gt;2x)
                            </span>
                          )}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-400">
                          Tudin {m.tudinTotal} · Tusift {m.tusiftTotal} ({m.detailCount} form)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                        {m.tudinTotal > 0 && (
                          <div
                            className="h-full bg-blue-600"
                            style={{ width: `${Math.max(3, tudinPct)}%` }}
                          />
                        )}
                        {m.tusiftTotal > 0 && (
                          <div
                            className="h-full bg-teal-600"
                            style={{ width: `${Math.max(3, tusiftPct)}%` }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-8 text-center">
                {resume.tudin.available
                  ? 'Tidak ada catatan Tudin & Tusift pada periode yang dipilih.'
                  : 'Menunggu sinkronisasi 11 file folder Google Drive Tudin & Tusift...'}
              </p>
            )}
          </div>

          {/* Right: Rule Compliance Summary & >2x Personnel Highlights */}
          <div className="lg:col-span-5 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Notifikasi Batas Maks 2x per Kategori / Bulan
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Setiap bulan masing-masing maks 2x: Tudin (Mengajukan), Tudin (Diajukan), Tusift (Mengajukan), dan Tusift (Diajukan).
                  </p>
                </div>
                {resume.tudin.available && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold shrink-0 ${
                      resume.tudin.uniqueViolationPersonnel > 0
                        ? 'bg-rose-100 dark:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
                        : 'bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {resume.tudin.uniqueViolationPersonnel > 0 ? (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{resume.tudin.uniqueViolationPersonnel} org &gt;2x</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Semua ≤ 2x</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {resume.tudin.violationHighlights.length > 0 ? (
                <div className="divide-y divide-rose-100 dark:divide-rose-500/20 border border-rose-200 dark:border-rose-500/30 rounded-lg bg-rose-50/40 dark:bg-rose-500/10 overflow-hidden">
                  {resume.tudin.violationHighlights.map((item) => (
                    <div
                      key={`${item.month}-${item.nama}`}
                      className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-rose-950 dark:text-rose-200 truncate">
                          {item.nama}
                        </p>
                        <p className="text-[11px] text-rose-800/80 dark:text-rose-300/80 truncate">
                          {item.shortMonth} · {item.categoriesLabel} · TL: {item.tl}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-600 text-white font-mono tabular-nums text-[11px] font-bold shrink-0">
                        {item.maxCount}x / maks 2x
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-slate-100 dark:border-slate-700/60 bg-slate-50/70 dark:bg-slate-800/50 p-4 text-xs text-slate-600 dark:text-slate-300">
                  {resume.tudin.available
                    ? 'Seluruh personel mematuhi batas maksimal 2x per kategori pada periode ini.'
                    : 'Menunggu data Resume Tudin & Tusift dari Google Drive...'}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenLiveView('tudin-tushift')}
              className="w-full h-9 px-3.5 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white hover:bg-[#173a7d] dark:hover:bg-blue-500 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Buka Dashboard Rekap Tudin &amp; Tusift</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 5C. Section: Resume Rekap Absensi & Kehadiran QC2 */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-1.5 w-6 rounded-full bg-teal-600 shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 truncate">
              Resume Rekap Absensi &amp; Kehadiran QC2
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenLiveView('rekap-absen')}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
          >
            Detail Rekap Absen &amp; Jadwal REAL →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left: Monthly Attendance Rate % & Stacked Ketidakhadiran Diagram */}
          <div className="lg:col-span-7 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Grafik Kehadiran HK &amp; Ketidakhadiran Bulanan ({resume.absen.monthsCount || 11} Bulan)
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                  {resume.absen.available
                    ? `Realisasi HK ${resume.absen.attendanceRatePct}% (${resume.absen.hkRealisasi.toLocaleString('id-ID')}/${resume.absen.hkRoster.toLocaleString('id-ID')}) · Produktivitas ${resume.absen.productivityRatePct}%`
                    : 'Menunggu sinkronisasi 11 file folder Google Drive Rekap Absen...'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300 shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600" />
                  Cuti
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
                  CTF
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-pink-600" />
                  CM
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-rose-600" />
                  CDK/OP/CIK
                </span>
              </div>
            </div>

            {resume.absen.monthlyTrend.length > 0 ? (
              <div className="space-y-2.5">
                {resume.absen.monthlyTrend.map((m) => {
                  const cutiW = Math.round((m.cuti / maxAbsenMonth) * 100);
                  const ctfW = Math.round((m.ctf / maxAbsenMonth) * 100);
                  const cmW = Math.round((m.cm / maxAbsenMonth) * 100);
                  const otherAbs = m.cudak + m.opname + m.cik + m.alpha;
                  const otherW = Math.round((otherAbs / maxAbsenMonth) * 100);

                  return (
                    <div key={m.month} className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {m.shortLabel}{' '}
                          <span className="font-mono tabular-nums text-[11px] text-teal-700 dark:text-teal-400 font-semibold">
                            · {m.attendanceRatePct}% HK
                          </span>
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-400">
                          {m.totalKetidakhadiran} hr (CT {m.cuti} · CTF {m.ctf} · CM {m.cm} · Lain {otherAbs})
                        </span>
                      </div>
                      <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                        {m.cuti > 0 && (
                          <div
                            className="h-full bg-indigo-600"
                            style={{ width: `${Math.max(2, cutiW)}%` }}
                          />
                        )}
                        {m.ctf > 0 && (
                          <div
                            className="h-full bg-amber-500"
                            style={{ width: `${Math.max(2, ctfW)}%` }}
                          />
                        )}
                        {m.cm > 0 && (
                          <div
                            className="h-full bg-pink-600"
                            style={{ width: `${Math.max(2, cmW)}%` }}
                          />
                        )}
                        {otherAbs > 0 && (
                          <div
                            className="h-full bg-rose-600"
                            style={{ width: `${Math.max(2, otherW)}%` }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-8 text-center">
                {resume.absen.available
                  ? 'Tidak ada data absensi pada periode ini.'
                  : 'Menunggu sinkronisasi 11 file folder Google Drive Rekap Absen...'}
              </p>
            )}
          </div>

          {/* Right: Interactive Absence Composition Donut + Key Metrics + CTA */}
          <div className="lg:col-span-5 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Diagram Komposisi Ketidakhadiran QC2
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Proporsi Cuti, CTF, CM, Cuti Mendadak, Opname, &amp; Izin Khusus.
                </p>
              </div>

              <InteractiveDonutChart
                slices={resume.absen.absenceSlices}
                centerValue={resume.absen.totalKetidakhadiran}
                centerLabel="Hari Absen"
                emptyText="Menunggu data Rekap Absen QC2..."
              />
            </div>

            <div className="space-y-3">
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    Total WIO
                  </p>
                  <p className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {resume.absen.wio.toLocaleString('id-ID')} hr
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    Shift Allowance
                  </p>
                  <p className="text-xs font-bold font-mono tabular-nums text-teal-700 dark:text-teal-400">
                    {resume.absen.shiftAllowance.toLocaleString('id-ID')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    Log Tidak Hadir
                  </p>
                  <p className="text-xs font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {resume.absen.tidakHadirLogCount} entri
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenLiveView('rekap-absen')}
                className="w-full h-9 px-3.5 rounded-lg bg-teal-700 text-white hover:bg-teal-800 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Buka Dashboard Rekap Absen &amp; Jadwal REAL</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5D. Section: Resume CCM (Konseling & Verifikasi PDF QC2) */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-1.5 w-6 rounded-full bg-indigo-600 shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 truncate">
              Resume CCM — Arsip Konseling &amp; Verifikasi PDF QC2
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenLiveView('ccm-drive')}
            className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
          >
            Detail CCM &amp; Preview PDF →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left: Monthly Konseling vs Verifikasi PDF Bar Chart */}
          <div className="lg:col-span-7 min-w-0 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Grafik Dokumen CCM per Bulan (Konseling vs Verifikasi)
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                  {resume.ccm.available
                    ? `${resume.ccm.totalDocuments} file PDF (${resume.ccm.konselingCount} Konseling · ${resume.ccm.verifikasiCount} Verifikasi) · Kelengkapan ${resume.ccm.verificationRatePct}%`
                    : 'Menunggu sinkronisasi folder Google Drive CCM...'}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300 shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600" />
                  Konseling
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
                  Verifikasi
                </span>
              </div>
            </div>

            {resume.ccm.monthlyTrend.length > 0 ? (
              <div className="space-y-2.5">
                {resume.ccm.monthlyTrend.map((m) => {
                  const kW = Math.round((m.konselingCount / maxCcmMonth) * 100);
                  const vW = Math.round((m.verifikasiCount / maxCcmMonth) * 100);

                  return (
                    <div key={m.month} className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {m.shortLabel}
                          {m.belumVerifikasiCount > 0 && (
                            <span className="ml-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                              · {m.belumVerifikasiCount} belum verif
                            </span>
                          )}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-400">
                          K: <strong className="text-indigo-700 dark:text-indigo-400">{m.konselingCount}</strong> · V:{' '}
                          <strong className="text-emerald-700 dark:text-emerald-400">{m.verifikasiCount}</strong>
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="h-1.5 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          {m.konselingCount > 0 && (
                            <div
                              className="h-full bg-indigo-600 rounded"
                              style={{ width: `${Math.max(4, kW)}%` }}
                            />
                          )}
                        </div>
                        <div className="h-1.5 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          {m.verifikasiCount > 0 && (
                            <div
                              className="h-full bg-emerald-600 rounded"
                              style={{ width: `${Math.max(4, vW)}%` }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 py-8 text-center">
                Tidak ada dokumen CCM pada periode yang dipilih.
              </p>
            )}
          </div>

          {/* Right: CCM Status Donut + Key Metrics + CTA */}
          <div className="lg:col-span-5 min-w-0 bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Diagram Kelengkapan Verifikasi CCM
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Perbandingan berkas Konseling yang sudah memiliki PDF Verifikasi.
                </p>
              </div>

              <InteractiveDonutChart
                slices={resume.ccm.statusSlices}
                centerValue={resume.ccm.totalDocuments}
                centerLabel="File PDF"
                emptyText="Menunggu data CCM PDF..."
              />
            </div>

            <div className="space-y-3">
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    Total Agent
                  </p>
                  <p className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    <AnimatedCountUp value={resume.ccm.uniqueAgents} suffix=" org" />
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    Terverifikasi
                  </p>
                  <p className="text-xs font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    <AnimatedCountUp
                      value={resume.ccm.verificationRatePct}
                      decimals={Number.isInteger(resume.ccm.verificationRatePct) ? 0 : 1}
                      suffix="%"
                    />
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    Belum Verif
                  </p>
                  <p className="text-xs font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    <AnimatedCountUp value={resume.ccm.belumVerifikasiCount} suffix=" kasus" />
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenLiveView('ccm-drive')}
                className="w-full h-9 px-3.5 rounded-lg bg-indigo-700 text-white hover:bg-indigo-800 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buka Dashboard CCM &amp; Preview PDF</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PRESERVED AT BOTTOM: Direct Access to 4 Divisions & Sub-menus */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center gap-3">
          <span className={`h-1.5 w-6 rounded-full ${theme.dividerAccentClass} shrink-0`} />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Akses Cepat 4 Divisi &amp; Sub-Menu
          </h3>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700/70" />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Klik sub-menu untuk membuka workspace Google Spreadsheet, atau klik{' '}
          {texts.performanceKpiDropdownLabel} pada Team Leader untuk membuka{' '}
          {texts.kpiBreadcrumbName}.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {DIVISIONS_CONFIG.map((division) => {
            const isOpen = Boolean(expandedDivisions[division.id]);
            const divTitle = texts.divisionNames[division.id] ?? division.name;
            const divTheme = DIVISION_THEMES[division.id];

            return (
              <div
                key={division.id}
                id={`division-card-${division.id}`}
                className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl overflow-hidden shadow-2xs hover:shadow-sm transition-shadow"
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
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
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
                              className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors"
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
                              <div className="bg-blue-50/60 dark:bg-blue-950/35 border-t border-blue-100 dark:border-blue-800/40 divide-y divide-blue-100/80 dark:divide-blue-800/30">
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
                                          className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline shrink-0"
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
                                      className="w-full pl-7 pr-4 py-2.5 flex items-center justify-between gap-3 text-left text-sm font-semibold text-blue-900 dark:text-blue-200 hover:bg-blue-100/70 dark:hover:bg-blue-900/40 transition-colors"
                                    >
                                      <span className="truncate">{childLabel}</span>
                                      <span className="flex items-center gap-2 shrink-0 text-xs">
                                        <span className="text-blue-700 dark:text-blue-400 font-medium">
                                          Live Sheets
                                        </span>
                                        <ArrowRight
                                          className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400"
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
                              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline shrink-0"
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
                              ? 'font-medium text-blue-900 dark:text-blue-200 bg-blue-50/30 dark:bg-blue-500/10 hover:bg-blue-50 dark:hover:bg-blue-500/20'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50/80 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <span className="truncate">{itemLabel}</span>
                          <span className="flex items-center gap-2 shrink-0 text-xs">
                            {isLiveDirect ? (
                              <span className="text-blue-700 dark:text-blue-400 font-medium">
                                Live Sheets
                              </span>
                            ) : hasSavedLink ? (
                              <span className="text-emerald-700 dark:text-emerald-400">Terhubung</span>
                            ) : null}
                            <ArrowRight
                              className={`h-3.5 w-3.5 ${
                                isLiveDirect ? 'text-blue-700 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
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
