import { MONTHS_ORDER, DashboardSummary } from '../types/kpi';
import { AgentSheetDataset, TeamLeaderAggregate } from '../services/agentSheetParser';
import { RekapCutiDataset } from '../services/cutiSheetParser';
import { DivisionKpiDataset } from '../services/divisionKpiParser';
import { PnpSheetDataset, PnpGroupAggregate } from '../services/pnpSheetParser';
import { SdmBreakdownItem, SdmSheetDataset } from '../services/sdmSheetParser';
import {
  TUDIN_TUSIF_CATEGORY_LABELS,
  TudinTusifCategoryKey,
  TudinTusifDataset,
} from '../services/tudinTusifParser';
import { RekapAbsenDataset } from '../services/rekapAbsenParser';
import { CcmDataset } from '../services/ccmDriveParser';
import { DivisionId } from '../data/divisionsConfig';

export interface OverviewSliceItem {
  label: string;
  count: number;
  pct: number;
  color: string;
  sublabel?: string;
}

export interface AgeBucketItem {
  label: string;
  minAge: number;
  maxAge: number;
  count: number;
  pct: number;
  maleCount: number;
  femaleCount: number;
}

export interface DivisionKpiComparisonCard {
  id: DivisionId;
  divisionName: string;
  status: 'connected' | 'pnp-only';
  viewTarget:
    | 'kpi-agent'
    | 'kpi-team-leader'
    | 'kpi-support'
    | 'kpi-qad'
    | 'kpi-supervisor'
    | 'pnp-list';
  personnelCount: number;
  avgScore: number | null;
  scoreLabel: string;
  unitLabel: string;
  topPerformerName: string | null;
  topPerformerScore: number | null;
  consistencyPct: number | null;
  pnpAvg: number | null;
  note: string;
}

export interface MonthlyMultiSeriesPoint {
  bulan: string;
  shortLabel: string;
  teamLeaderKpiAvg: number | null;
  supervisorKpiAvg: number | null;
  supportKpiAvg: number | null;
  qadKpiAvg: number | null;
  agentKpiCompliance: number | null;
  pnpAvg: number | null;
}

export interface OverviewResumeInput {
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
  divisionFilter: 'ALL' | DivisionId;
  selectedPeriod: string;
  referenceDate?: Date;
}

export interface OverviewResumeResult {
  connectedSourceCount: number;
  totalLiveSources: number;
  sdm: {
    available: boolean;
    total: number;
    readyCount: number;
    incompleteCount: number;
    readyPct: number;
    avgCompletenessPct: number;
    maleCount: number;
    femaleCount: number;
    genderSlices: OverviewSliceItem[];
    educationSlices: OverviewSliceItem[];
    maritalSlices: OverviewSliceItem[];
    positionBars: SdmBreakdownItem[];
    topCities: SdmBreakdownItem[];
    ageBuckets: AgeBucketItem[];
    avgAgeYears: number | null;
    minAgeYears: number | null;
    maxAgeYears: number | null;
    ageValidCount: number;
  };
  kpi: {
    connectedDivisionsCount: number;
    overallAvgDisplay: string;
    agentCompliancePct: number | null;
    agentAvgYtd: number | null;
    agentTopName: string | null;
    agentTopScore: number | null;
    agentCount: number;
    teamLeaderAvg: number | null;
    teamLeaderCount: number;
    supportAvg: number | null;
    supportCount: number;
    qadAvg: number | null;
    qadCount: number;
    supervisorAvg: number | null;
    supervisorCount: number;
    divisionCards: DivisionKpiComparisonCard[];
    teamLeaderRanking: TeamLeaderAggregate[];
    monthlySeries: MonthlyMultiSeriesPoint[];
  };
  pnp: {
    available: boolean;
    totalParticipants: number;
    avgScore: number | null;
    passRate: number | null;
    byPosition: PnpGroupAggregate[];
  };
  cuti: {
    available: boolean;
    totalPersonnel: number;
    totalJatah: number;
    totalTerpakai: number;
    totalSisa: number;
    totalCudak: number;
    avgSisa: number;
    usagePct: number;
    statusSlices: OverviewSliceItem[];
    topGroupsByUsage: {
      name: string;
      count: number;
      totalTerpakai: number;
      totalSisa: number;
      avgSisa: number;
    }[];
  };
  tudin: {
    available: boolean;
    monthsCount: number;
    totalPersonnel: number;
    totalSubmissions: number;
    tudinCount: number;
    tusiftCount: number;
    tudinMengajukanTotal: number;
    tudinDiajukanTotal: number;
    tusiftMengajukanTotal: number;
    tusiftDiajukanTotal: number;
    totalTudinResume: number;
    totalTusiftResume: number;
    totalAllResume: number;
    uniqueViolationPersonnel: number;
    totalViolationCases: number;
    categoryViolations: Record<TudinTusifCategoryKey, number>;
    monthlyBreakdown: {
      month: string;
      label: string;
      shortLabel: string;
      tudinTotal: number;
      tusiftTotal: number;
      detailCount: number;
      violationPersonnelCount: number;
    }[];
    violationHighlights: {
      nama: string;
      tl: string;
      month: string;
      shortMonth: string;
      categoriesLabel: string;
      maxCount: number;
    }[];
  };
  absen: {
    available: boolean;
    monthsCount: number;
    totalPersonnel: number;
    hkRoster: number;
    hkRealisasi: number;
    attendanceRatePct: number;
    prodRoster: number;
    prodRealisasi: number;
    productivityRatePct: number;
    libur: number;
    wio: number;
    wfh: number;
    shiftAllowance: number;
    totalKetidakhadiran: number;
    ctf: number;
    alpha: number;
    cudak: number;
    cik: number;
    cuti: number;
    opname: number;
    cm: number;
    tidakHadirLogCount: number;
    absenceSlices: OverviewSliceItem[];
    monthlyTrend: {
      month: string;
      label: string;
      shortLabel: string;
      hkRoster: number;
      hkRealisasi: number;
      attendanceRatePct: number;
      totalKetidakhadiran: number;
      cuti: number;
      ctf: number;
      cudak: number;
      opname: number;
      cik: number;
      cm: number;
      alpha: number;
      shiftAllowance: number;
    }[];
    byTeamLeader: {
      tl: string;
      personnelCount: number;
      hkRoster: number;
      hkRealisasi: number;
      attendanceRatePct: number;
      totalKetidakhadiran: number;
      shiftAllowance: number;
    }[];
  };
  ccm: {
    available: boolean;
    sourceMode: 'live-drive' | 'verified-snapshot';
    monthsCount: number;
    totalDocuments: number;
    konselingCount: number;
    verifikasiCount: number;
    uniqueAgents: number;
    lengkapCount: number;
    belumVerifikasiCount: number;
    tanpaKonselingCount: number;
    repeatAgentsCount: number;
    verificationRatePct: number;
    statusSlices: OverviewSliceItem[];
    monthlyTrend: {
      month: string;
      label: string;
      shortLabel: string;
      konselingCount: number;
      verifikasiCount: number;
      totalDocuments: number;
      belumVerifikasiCount: number;
      lengkapCount: number;
    }[];
    pendingHighlights: {
      agentName: string;
      monthLabel: string;
      stage: string;
      status: 'belum-verifikasi' | 'tanpa-konseling';
    }[];
  };
}

const MONTH_SHORT: Record<string, string> = {
  JANUARI: 'Jan',
  FEBRUARI: 'Feb',
  MARET: 'Mar',
  APRIL: 'Apr',
  MEI: 'Mei',
  JUNI: 'Jun',
  JULI: 'Jul',
  AGUSTUS: 'Agu',
  SEPTEMBER: 'Sep',
  OKTOBER: 'Okt',
  NOVEMBER: 'Nov',
  DESEMBER: 'Des',
};

const DONUT_PALETTE = [
  '#2563eb', // Cobalt Blue
  '#e11d48', // Rose
  '#0d9488', // Teal
  '#d97706', // Amber
  '#4f46e5', // Indigo
  '#64748b', // Slate
];

export function calculateAgeYears(
  rawDate: string | undefined,
  referenceDate: Date = new Date()
): number | null {
  if (!rawDate) return null;
  const v = rawDate.trim();
  if (!v || v === '—' || v === '-' || v === '1899-12-30' || v === '1/1/0001') {
    return null;
  }

  let year = 0;
  let month = 0;
  let day = 0;

  // Match YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = v.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else {
    // Match DD/MM/YYYY or DD-MM-YYYY
    const dmyMatch = v.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
    if (dmyMatch) {
      day = Number(dmyMatch[1]);
      month = Number(dmyMatch[2]);
      year = Number(dmyMatch[3]);
    }
  }

  if (year < 1945 || year > referenceDate.getFullYear() - 15) {
    return null;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  let age = referenceDate.getFullYear() - year;
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();
  if (refMonth < month || (refMonth === month && refDay < day)) {
    age--;
  }
  if (age < 15 || age > 75) return null;
  return age;
}

function toPct(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function buildSlices(
  entries: { label: string; count: number; sublabel?: string }[],
  total: number,
  customColors?: string[]
): OverviewSliceItem[] {
  const palette = customColors ?? DONUT_PALETTE;
  return entries
    .filter((e) => e.count > 0)
    .map((e, idx) => ({
      label: e.label,
      count: e.count,
      pct: toPct(e.count, total),
      color: palette[idx % palette.length],
      sublabel: e.sublabel,
    }));
}

function formatSentenceCase(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '—') return 'Lainnya';
  return trimmed
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function computeDivisionKpiMetrics(dataset: DivisionKpiDataset | null): {
  avgScore: number | null;
  topName: string | null;
  topScore: number | null;
  consistencyPct: number | null;
} {
  if (!dataset || dataset.records.length === 0) {
    return {
      avgScore: null,
      topName: null,
      topScore: null,
      consistencyPct: null,
    };
  }
  const scored = dataset.records.filter((r) => r.finalVal !== null);
  const avgScore =
    scored.length > 0
      ? Number(
          (
            scored.reduce((sum, r) => sum + (r.finalVal ?? 0), 0) /
            scored.length
          ).toFixed(2)
        )
      : null;

  const sortedTop = [...scored].sort(
    (a, b) => (b.finalVal ?? 0) - (a.finalVal ?? 0)
  );
  const top = sortedTop[0];

  const totalHits = dataset.records.reduce(
    (sum, r) => sum + r.consistencyHitCount,
    0
  );
  const totalPossible = dataset.records.reduce(
    (sum, r) => sum + r.consistencyTotalCount,
    0
  );
  const consistencyPct =
    totalPossible > 0 ? Math.round((totalHits / totalPossible) * 100) : null;

  return {
    avgScore,
    topName: top?.nama ?? null,
    topScore: top?.finalVal ?? null,
    consistencyPct,
  };
}

export function buildOverviewResume(
  input: OverviewResumeInput
): OverviewResumeResult {
  const {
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
    selectedPeriod,
    referenceDate = new Date(),
  } = input;

  // Count live datasets loaded
  const connectedSourcesList = [
    kpiSummary.filledRows > 0,
    Boolean(agentDataset && agentDataset.agents.length > 0),
    Boolean(teamLeaderKpiDataset && teamLeaderKpiDataset.records.length > 0),
    Boolean(supportKpiDataset && supportKpiDataset.records.length > 0),
    Boolean(qadKpiDataset && qadKpiDataset.records.length > 0),
    Boolean(supervisorKpiDataset && supervisorKpiDataset.records.length > 0),
    Boolean(pnpDataset && pnpDataset.records.length > 0),
    Boolean(cutiDataset && cutiDataset.records.length > 0),
    Boolean(sdmDataset && sdmDataset.records.length > 0),
    Boolean(tudinDataset && tudinDataset.personSummaries.length > 0),
    Boolean(rekapAbsenDataset && rekapAbsenDataset.personSummaries.length > 0),
    Boolean(ccmDataset && ccmDataset.documents.length > 0),
  ];
  const connectedSourceCount = connectedSourcesList.filter(Boolean).length;

  // 1. SDM & Demografi
  const sdmRecords = sdmDataset?.records ?? [];
  const totalSdm = sdmRecords.length;
  const maleCount = sdmRecords.filter((r) =>
    r.jenisKelamin.toLowerCase().includes('laki')
  ).length;
  const femaleCount = sdmRecords.filter((r) =>
    r.jenisKelamin.toLowerCase().includes('perempuan')
  ).length;
  const otherGender = Math.max(0, totalSdm - maleCount - femaleCount);

  const genderSlices = buildSlices(
    [
      {
        label: 'Laki-Laki',
        count: maleCount,
        sublabel: 'Personel pria QC2',
      },
      {
        label: 'Perempuan',
        count: femaleCount,
        sublabel: 'Personel wanita QC2',
      },
      ...(otherGender > 0
        ? [{ label: 'Belum Diisi', count: otherGender }]
        : []),
    ],
    totalSdm,
    ['#2563eb', '#e11d48', '#94a3b8']
  );

  const educationSlices = buildSlices(
    (sdmDataset?.pendidikanStats ?? []).map((p) => ({
      label: p.name,
      count: p.count,
      sublabel: `${p.readyCount}/${p.count} lengkap`,
    })),
    totalSdm,
    ['#0f295c', '#0d9488', '#d97706', '#4f46e5', '#64748b']
  );

  const maritalCounts = new Map<string, number>();
  for (const r of sdmRecords) {
    const label = formatSentenceCase(r.statusNikah);
    maritalCounts.set(label, (maritalCounts.get(label) ?? 0) + 1);
  }
  const maritalSlices = buildSlices(
    Array.from(maritalCounts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
    totalSdm,
    ['#059669', '#2563eb', '#d97706', '#64748b']
  );

  // Age buckets
  const bucketDefs = [
    { label: '≤ 24 Thn', minAge: 0, maxAge: 24 },
    { label: '25–29 Thn', minAge: 25, maxAge: 29 },
    { label: '30–34 Thn', minAge: 30, maxAge: 34 },
    { label: '35–39 Thn', minAge: 35, maxAge: 39 },
    { label: '≥ 40 Thn', minAge: 40, maxAge: 99 },
  ];
  const bucketAcc = bucketDefs.map((b) => ({
    ...b,
    count: 0,
    maleCount: 0,
    femaleCount: 0,
  }));

  const ages: number[] = [];
  for (const r of sdmRecords) {
    const age = calculateAgeYears(r.tanggalLahir, referenceDate);
    if (age === null) continue;
    ages.push(age);
    const isMale = r.jenisKelamin.toLowerCase().includes('laki');
    const isFemale = r.jenisKelamin.toLowerCase().includes('perempuan');
    const target = bucketAcc.find(
      (b) => age >= b.minAge && age <= b.maxAge
    );
    if (target) {
      target.count++;
      if (isMale) target.maleCount++;
      else if (isFemale) target.femaleCount++;
    }
  }

  const ageValidCount = ages.length;
  const ageBuckets: AgeBucketItem[] = bucketAcc.map((b) => ({
    ...b,
    pct: toPct(b.count, ageValidCount),
  }));
  const avgAgeYears =
    ages.length > 0
      ? Number((ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(1))
      : null;
  const minAgeYears = ages.length > 0 ? Math.min(...ages) : null;
  const maxAgeYears = ages.length > 0 ? Math.max(...ages) : null;

  const readyCount = sdmDataset?.readyCount ?? 0;
  const incompleteCount = sdmDataset?.incompleteCount ?? 0;
  const readyPct = totalSdm > 0 ? Math.round((readyCount / totalSdm) * 100) : 0;

  // 2. PNP Resume
  const pnpRecords = pnpDataset?.records ?? [];
  const pnpWithScore = pnpRecords.filter((r) => r.avgScore !== null);
  const pnpAvgScore =
    pnpWithScore.length > 0
      ? Number(
          (
            pnpWithScore.reduce((sum, r) => sum + (r.avgScore ?? 0), 0) /
            pnpWithScore.length
          ).toFixed(1)
        )
      : null;
  const pnpWithPass = pnpRecords.filter((r) => r.passRate !== null);
  const pnpPassRate =
    pnpWithPass.length > 0
      ? Number(
          (
            pnpWithPass.reduce((sum, r) => sum + (r.passRate ?? 0), 0) /
            pnpWithPass.length
          ).toFixed(1)
        )
      : null;

  const pnpByPosMap = new Map<string, number | null>();
  for (const pos of pnpDataset?.positionStats ?? []) {
    pnpByPosMap.set(pos.name.toLowerCase(), pos.avgScore);
  }

  // 3. KPI Comparison Across Divisions
  const agents = agentDataset?.agents ?? [];
  const agentYtdList = agents.filter((a) => a.hasilYtdVal !== null);
  const agentAvgYtd =
    agentYtdList.length > 0
      ? Number(
          (
            agentYtdList.reduce((sum, a) => sum + (a.hasilYtdVal ?? 0), 0) /
            agentYtdList.length
          ).toFixed(2)
        )
      : null;
  const topAgent = [...agentYtdList].sort(
    (a, b) => (b.hasilYtdVal ?? 0) - (a.hasilYtdVal ?? 0)
  )[0];
  const agentHits = agents.reduce((s, a) => s + a.consistencyHitCount, 0);
  const agentPossible = agents.reduce((s, a) => s + a.consistencyTotalCount, 0);
  const agentConsistencyPct =
    agentPossible > 0 ? Math.round((agentHits / agentPossible) * 100) : null;

  const teamLeaderStats = computeDivisionKpiMetrics(teamLeaderKpiDataset);
  const supportStats = computeDivisionKpiMetrics(supportKpiDataset);
  const qadStats = computeDivisionKpiMetrics(qadKpiDataset);
  const supervisorStats = computeDivisionKpiMetrics(supervisorKpiDataset);

  const divisionCards: DivisionKpiComparisonCard[] = [
    {
      id: 'team-leader',
      divisionName: 'Team Leader',
      status: 'connected',
      viewTarget: 'kpi-team-leader',
      personnelCount: teamLeaderKpiDataset?.records.length ?? 0,
      avgScore: teamLeaderStats.avgScore,
      scoreLabel:
        teamLeaderStats.avgScore !== null ? `${teamLeaderStats.avgScore}%` : '—',
      unitLabel: 'Avg Final KPI Leader',
      topPerformerName: teamLeaderStats.topName,
      topPerformerScore: teamLeaderStats.topScore,
      consistencyPct: teamLeaderStats.consistencyPct,
      pnpAvg: pnpByPosMap.get('team leader') ?? null,
      note:
        agentAvgYtd !== null
          ? `Terhubung ke KPI_TEAM_LEADER · KPI Agent ${agentAvgYtd}%`
          : 'Terhubung ke sheet KPI_TEAM_LEADER & PNP',
    },
    {
      id: 'support',
      divisionName: 'Support',
      status: 'connected',
      viewTarget: 'kpi-support',
      personnelCount: supportKpiDataset?.records.length ?? 0,
      avgScore: supportStats.avgScore,
      scoreLabel:
        supportStats.avgScore !== null ? `${supportStats.avgScore}%` : '—',
      unitLabel: 'Avg Final KPI Support',
      topPerformerName: supportStats.topName,
      topPerformerScore: supportStats.topScore,
      consistencyPct: supportStats.consistencyPct,
      pnpAvg: pnpByPosMap.get('support') ?? null,
      note: 'KPI_SUPPORT, PNP, Sisa Cuti & Rekap Tudin Tushift',
    },
    {
      id: 'qad',
      divisionName: 'QAD',
      status: 'connected',
      viewTarget: 'kpi-qad',
      personnelCount: qadKpiDataset?.records.length ?? 0,
      avgScore: qadStats.avgScore,
      scoreLabel: qadStats.avgScore !== null ? `${qadStats.avgScore}%` : '—',
      unitLabel: 'Avg Final KPI QAD',
      topPerformerName: qadStats.topName,
      topPerformerScore: qadStats.topScore,
      consistencyPct: qadStats.consistencyPct,
      pnpAvg: pnpByPosMap.get('qad') ?? null,
      note: 'Terhubung ke sheet KPI_QAD & PNP',
    },
    {
      id: 'supervisor',
      divisionName: 'Supervisor',
      status: 'connected',
      viewTarget: 'kpi-supervisor',
      personnelCount: supervisorKpiDataset?.records.length ?? 0,
      avgScore: supervisorStats.avgScore,
      scoreLabel:
        supervisorStats.avgScore !== null ? `${supervisorStats.avgScore}%` : '—',
      unitLabel: 'Avg Final KPI Supervisor',
      topPerformerName: supervisorStats.topName,
      topPerformerScore: supervisorStats.topScore,
      consistencyPct: supervisorStats.consistencyPct,
      pnpAvg: pnpByPosMap.get('supervisor') ?? null,
      note: 'Terhubung ke sheet KPI_SUPERVISOR & PNP',
    },
  ];

  // Monthly Multi-series comparison
  const activeMonths = MONTHS_ORDER.filter((m) => {
    if (selectedPeriod === 'Q1') {
      return m === 'JANUARI' || m === 'FEBRUARI' || m === 'MARET';
    }
    if (selectedPeriod === 'Q2') {
      return m === 'APRIL' || m === 'MEI' || m === 'JUNI';
    }
    if (selectedPeriod === 'Q3') {
      return m === 'JULI' || m === 'AGUSTUS' || m === 'SEPTEMBER';
    }
    if (selectedPeriod === 'Q4') {
      return m === 'OKTOBER' || m === 'NOVEMBER' || m === 'DESEMBER';
    }
    if (selectedPeriod !== 'ALL') {
      return m === selectedPeriod;
    }
    return true;
  });

  const monthlySeries: MonthlyMultiSeriesPoint[] = activeMonths
    .map((bulan) => {
      const pivotRow = kpiSummary.monthlyPivot.find((p) => p.bulan === bulan);
      const agentKpiCompliance =
        pivotRow && pivotRow.filledCount > 0
          ? Math.round((pivotRow.metCount / pivotRow.filledCount) * 100)
          : null;

      const tlPoint = teamLeaderKpiDataset?.monthlyTrends.find(
        (t) => t.bulan === bulan
      );
      const spvPoint = supervisorKpiDataset?.monthlyTrends.find(
        (t) => t.bulan === bulan
      );
      const supPoint = supportKpiDataset?.monthlyTrends.find(
        (t) => t.bulan === bulan
      );
      const qadPoint = qadKpiDataset?.monthlyTrends.find(
        (t) => t.bulan === bulan
      );
      const pnpPoint = pnpDataset?.monthlyTrends.find((t) => t.bulan === bulan);

      return {
        bulan,
        shortLabel: MONTH_SHORT[bulan] ?? bulan.slice(0, 3),
        teamLeaderKpiAvg:
          tlPoint?.avgTotal !== null && tlPoint?.avgTotal !== undefined
            ? Number(tlPoint.avgTotal.toFixed(1))
            : null,
        supervisorKpiAvg:
          spvPoint?.avgTotal !== null && spvPoint?.avgTotal !== undefined
            ? Number(spvPoint.avgTotal.toFixed(1))
            : null,
        supportKpiAvg:
          supPoint?.avgTotal !== null && supPoint?.avgTotal !== undefined
            ? Number(supPoint.avgTotal.toFixed(1))
            : null,
        qadKpiAvg:
          qadPoint?.avgTotal !== null && qadPoint?.avgTotal !== undefined
            ? Number(qadPoint.avgTotal.toFixed(1))
            : null,
        agentKpiCompliance,
        pnpAvg:
          pnpPoint?.avgScore !== null && pnpPoint?.avgScore !== undefined
            ? Number(pnpPoint.avgScore.toFixed(1))
            : null,
      };
    })
    .filter(
      (pt) =>
        pt.teamLeaderKpiAvg !== null ||
        pt.supervisorKpiAvg !== null ||
        pt.supportKpiAvg !== null ||
        pt.qadKpiAvg !== null ||
        pt.agentKpiCompliance !== null ||
        pt.pnpAvg !== null
    );

  const validKpiScores = [
    teamLeaderStats.avgScore,
    supportStats.avgScore,
    qadStats.avgScore,
    supervisorStats.avgScore,
  ].filter((v): v is number => v !== null);
  const overallKpiAvg =
    validKpiScores.length > 0
      ? Number(
          (
            validKpiScores.reduce((a, b) => a + b, 0) / validKpiScores.length
          ).toFixed(1)
        )
      : null;

  // 4. Rekap Sisa Cuti Resume
  const totalJatah = cutiDataset?.totalJatah ?? 0;
  const totalTerpakai = cutiDataset?.totalTerpakai ?? 0;
  const totalSisa = cutiDataset?.totalSisa ?? 0;
  const totalCutiPersonnel = cutiDataset?.totalPersonnel ?? 0;
  const usagePct =
    totalJatah > 0 ? Math.round((totalTerpakai / totalJatah) * 100) : 0;

  const statusSlices = buildSlices(
    [
      {
        label: 'Kuota Aman (>3 hr)',
        count: cutiDataset?.tersediaCount ?? 0,
        sublabel: 'Sisa cuti mencukupi',
      },
      {
        label: 'Menipis (1–3 hr)',
        count: cutiDataset?.menipisCount ?? 0,
        sublabel: 'Perlu pengawasan saldo',
      },
      {
        label: 'Kuota Habis (0 hr)',
        count: cutiDataset?.habisCount ?? 0,
        sublabel: 'Tidak tersisa saldo cuti',
      },
    ],
    totalCutiPersonnel,
    ['#059669', '#d97706', '#e11d48']
  );

  const topGroupsByUsage = [...(cutiDataset?.tlStats ?? [])]
    .filter((g) => g.name && g.name !== '—')
    .sort((a, b) => b.totalTerpakai - a.totalTerpakai)
    .slice(0, 6)
    .map((g) => ({
      name: g.name,
      count: g.count,
      totalTerpakai: g.totalTerpakai,
      totalSisa: g.totalSisa,
      avgSisa: g.avgSisa,
    }));

  return {
    connectedSourceCount,
    totalLiveSources: connectedSourcesList.length,
    sdm: {
      available: totalSdm > 0,
      total: totalSdm,
      readyCount,
      incompleteCount,
      readyPct,
      avgCompletenessPct: sdmDataset?.avgCompletenessPct ?? 0,
      maleCount,
      femaleCount,
      genderSlices,
      educationSlices,
      maritalSlices,
      positionBars: sdmDataset?.posisiStats ?? [],
      topCities: (sdmDataset?.kotaStats ?? []).slice(0, 6),
      ageBuckets,
      avgAgeYears,
      minAgeYears,
      maxAgeYears,
      ageValidCount,
    },
    kpi: {
      connectedDivisionsCount: validKpiScores.length,
      overallAvgDisplay: overallKpiAvg !== null ? `${overallKpiAvg}%` : '—',
      agentCompliancePct: kpiSummary.overallComplianceRate,
      agentAvgYtd,
      agentTopName: topAgent?.nama ?? null,
      agentTopScore: topAgent?.hasilYtdVal ?? null,
      agentCount: agents.length,
      teamLeaderAvg: teamLeaderStats.avgScore,
      teamLeaderCount: teamLeaderKpiDataset?.records.length ?? 0,
      supportAvg: supportStats.avgScore,
      supportCount: supportKpiDataset?.records.length ?? 0,
      qadAvg: qadStats.avgScore,
      qadCount: qadKpiDataset?.records.length ?? 0,
      supervisorAvg: supervisorStats.avgScore,
      supervisorCount: supervisorKpiDataset?.records.length ?? 0,
      divisionCards,
      teamLeaderRanking: agentDataset?.teamLeaderStats ?? [],
      monthlySeries,
    },
    pnp: {
      available: pnpRecords.length > 0,
      totalParticipants: pnpRecords.length,
      avgScore: pnpAvgScore,
      passRate: pnpPassRate,
      byPosition: pnpDataset?.positionStats ?? [],
    },
    cuti: {
      available: totalCutiPersonnel > 0,
      totalPersonnel: totalCutiPersonnel,
      totalJatah,
      totalTerpakai,
      totalSisa,
      totalCudak: cutiDataset?.totalCudak ?? 0,
      avgSisa: cutiDataset?.avgSisa ?? 0,
      usagePct,
      statusSlices,
      topGroupsByUsage,
    },
    tudin: (() => {
      if (!tudinDataset || tudinDataset.personSummaries.length === 0) {
        return {
          available: false,
          monthsCount: 0,
          totalPersonnel: 0,
          totalSubmissions: 0,
          tudinCount: 0,
          tusiftCount: 0,
          tudinMengajukanTotal: 0,
          tudinDiajukanTotal: 0,
          tusiftMengajukanTotal: 0,
          tusiftDiajukanTotal: 0,
          totalTudinResume: 0,
          totalTusiftResume: 0,
          totalAllResume: 0,
          uniqueViolationPersonnel: 0,
          totalViolationCases: 0,
          categoryViolations: {
            tudinMengajukan: 0,
            tudinDiajukan: 0,
            tusiftMengajukan: 0,
            tusiftDiajukan: 0,
          },
          monthlyBreakdown: [],
          violationHighlights: [],
        };
      }

      const activeMonthSet = new Set<string>(activeMonths);
      const filteredSummaries = tudinDataset.monthlySummaries.filter((m) =>
        activeMonthSet.has(m.month)
      );

      const tudinMengajukanTotal = filteredSummaries.reduce(
        (s, m) => s + m.tudinMengajukanTotal,
        0
      );
      const tudinDiajukanTotal = filteredSummaries.reduce(
        (s, m) => s + m.tudinDiajukanTotal,
        0
      );
      const tusiftMengajukanTotal = filteredSummaries.reduce(
        (s, m) => s + m.tusiftMengajukanTotal,
        0
      );
      const tusiftDiajukanTotal = filteredSummaries.reduce(
        (s, m) => s + m.tusiftDiajukanTotal,
        0
      );
      const totalTudinResume = tudinMengajukanTotal + tudinDiajukanTotal;
      const totalTusiftResume = tusiftMengajukanTotal + tusiftDiajukanTotal;
      const totalAllResume = totalTudinResume + totalTusiftResume;

      const violationHighlights: {
        nama: string;
        tl: string;
        month: string;
        shortMonth: string;
        categoriesLabel: string;
        maxCount: number;
      }[] = [];
      const violationPeopleKeys = new Set<string>();
      const categoryViolations: Record<TudinTusifCategoryKey, number> = {
        tudinMengajukan: 0,
        tudinDiajukan: 0,
        tusiftMengajukan: 0,
        tusiftDiajukan: 0,
      };

      for (const m of filteredSummaries) {
        const rows = tudinDataset.resumeByMonth[m.month] ?? [];
        for (const rec of rows) {
          if (rec.counts.hasViolation) {
            violationPeopleKeys.add(rec.personKey);
            for (const catKey of rec.counts.exceededCategories) {
              categoryViolations[catKey]++;
            }
            violationHighlights.push({
              nama: rec.nama,
              tl: rec.tl,
              month: m.month,
              shortMonth: MONTH_SHORT[m.month] ?? m.label.slice(0, 3),
              categoriesLabel: rec.counts.exceededCategories
                .map((k) => `${TUDIN_TUSIF_CATEGORY_LABELS[k]} (${rec.counts[k]}x)`)
                .join(', '),
              maxCount: rec.counts.maxCount,
            });
          }
        }
      }

      violationHighlights.sort(
        (a, b) => b.maxCount - a.maxCount || a.nama.localeCompare(b.nama)
      );

      return {
        available: true,
        monthsCount: filteredSummaries.length,
        totalPersonnel: tudinDataset.personSummaries.length,
        totalSubmissions: filteredSummaries.reduce(
          (s, m) => s + m.detailCount,
          0
        ),
        tudinCount: filteredSummaries.reduce((s, m) => s + m.tudinCount, 0),
        tusiftCount: filteredSummaries.reduce((s, m) => s + m.tusiftCount, 0),
        tudinMengajukanTotal,
        tudinDiajukanTotal,
        tusiftMengajukanTotal,
        tusiftDiajukanTotal,
        totalTudinResume,
        totalTusiftResume,
        totalAllResume,
        uniqueViolationPersonnel: violationPeopleKeys.size,
        totalViolationCases: filteredSummaries.reduce(
          (s, m) => s + m.violationPersonnelCount,
          0
        ),
        categoryViolations,
        monthlyBreakdown: filteredSummaries.map((m) => ({
          month: m.month,
          label: m.label,
          shortLabel: MONTH_SHORT[m.month] ?? m.label.slice(0, 3),
          tudinTotal: m.tudinMengajukanTotal + m.tudinDiajukanTotal,
          tusiftTotal: m.tusiftMengajukanTotal + m.tusiftDiajukanTotal,
          detailCount: m.detailCount,
          violationPersonnelCount: m.violationPersonnelCount,
        })),
        violationHighlights,
      };
    })(),
    absen: (() => {
      if (!rekapAbsenDataset || rekapAbsenDataset.monthlySummaries.length === 0) {
        return {
          available: false,
          monthsCount: 0,
          totalPersonnel: 0,
          hkRoster: 0,
          hkRealisasi: 0,
          attendanceRatePct: 0,
          prodRoster: 0,
          prodRealisasi: 0,
          productivityRatePct: 0,
          libur: 0,
          wio: 0,
          wfh: 0,
          shiftAllowance: 0,
          totalKetidakhadiran: 0,
          ctf: 0,
          alpha: 0,
          cudak: 0,
          cik: 0,
          cuti: 0,
          opname: 0,
          cm: 0,
          tidakHadirLogCount: 0,
          absenceSlices: [],
          monthlyTrend: [],
          byTeamLeader: [],
        };
      }

      const activeMonthSet = new Set<string>(activeMonths);
      const filteredSummaries = rekapAbsenDataset.monthlySummaries.filter((m) =>
        activeMonthSet.has(m.month)
      );

      const sumM = (pick: (m: (typeof filteredSummaries)[number]) => number) =>
        filteredSummaries.reduce((acc, m) => acc + pick(m), 0);

      const hkRoster = sumM((m) => m.hkRoster);
      const hkRealisasi = sumM((m) => m.hkRealisasi);
      const prodRoster = sumM((m) => m.prodRoster);
      const prodRealisasi = sumM((m) => m.prodRealisasi);
      const libur = sumM((m) => m.libur);
      const wio = sumM((m) => m.wio);
      const wfh = sumM((m) => m.wfh);
      const shiftAllowance = sumM((m) => m.shiftAllowance);
      const ctf = sumM((m) => m.ctf);
      const alpha = sumM((m) => m.alpha);
      const cudak = sumM((m) => m.cudak);
      const cik = sumM((m) => m.cik);
      const cuti = sumM((m) => m.cuti);
      const opname = sumM((m) => m.opname);
      const cm = sumM((m) => m.cm);
      const totalKetidakhadiran = sumM((m) => m.totalKetidakhadiran);
      const tidakHadirLogCount = sumM((m) => m.tidakHadirLogCount);

      const absenceSlices = buildSlices(
        [
          { label: 'Cuti Tahunan (CT)', count: cuti, sublabel: 'Cuti terencana' },
          { label: 'Cuti Melahirkan (CM)', count: cm, sublabel: 'Melahirkan' },
          { label: 'Sakit / CTF', count: ctf, sublabel: 'Surat dokter / CTF' },
          { label: 'Cuti Mendadak (CDK)', count: cudak, sublabel: 'Keperluan mendadak' },
          { label: 'Opname (OP)', count: opname, sublabel: 'Rawat inap' },
          { label: 'Izin Khusus (CIK)', count: cik, sublabel: 'Izin khusus' },
          { label: 'Alpha', count: alpha, sublabel: 'Tanpa keterangan' },
        ],
        totalKetidakhadiran,
        ['#4f46e5', '#db2777', '#d97706', '#e11d48', '#0284c7', '#0d9488', '#475569']
      );

      // TL breakdown across filtered active months
      const tlAcc = new Map<
        string,
        {
          peopleKeys: Set<string>;
          hkRoster: number;
          hkRealisasi: number;
          totalKetidakhadiran: number;
          shiftAllowance: number;
        }
      >();
      for (const m of filteredSummaries) {
        const rows = rekapAbsenDataset.rekapByMonth[m.month] ?? [];
        for (const r of rows) {
          if (!r.tl || r.tl === '—') continue;
          const prev = tlAcc.get(r.tl) ?? {
            peopleKeys: new Set<string>(),
            hkRoster: 0,
            hkRealisasi: 0,
            totalKetidakhadiran: 0,
            shiftAllowance: 0,
          };
          prev.peopleKeys.add(r.personKey);
          prev.hkRoster += r.hkRoster;
          prev.hkRealisasi += r.hkRealisasi;
          prev.totalKetidakhadiran += r.totalKetidakhadiran;
          prev.shiftAllowance += r.shiftAllowance;
          tlAcc.set(r.tl, prev);
        }
      }

      const byTeamLeader = Array.from(tlAcc.entries())
        .map(([tl, v]) => ({
          tl,
          personnelCount: v.peopleKeys.size,
          hkRoster: v.hkRoster,
          hkRealisasi: v.hkRealisasi,
          attendanceRatePct:
            v.hkRoster > 0
              ? Math.round((v.hkRealisasi / v.hkRoster) * 1000) / 10
              : 0,
          totalKetidakhadiran: v.totalKetidakhadiran,
          shiftAllowance: v.shiftAllowance,
        }))
        .sort(
          (a, b) =>
            b.totalKetidakhadiran - a.totalKetidakhadiran ||
            b.personnelCount - a.personnelCount
        );

      return {
        available: true,
        monthsCount: filteredSummaries.length,
        totalPersonnel: rekapAbsenDataset.personSummaries.length,
        hkRoster,
        hkRealisasi,
        attendanceRatePct:
          hkRoster > 0 ? Math.round((hkRealisasi / hkRoster) * 1000) / 10 : 0,
        prodRoster,
        prodRealisasi,
        productivityRatePct:
          prodRoster > 0
            ? Math.round((prodRealisasi / prodRoster) * 1000) / 10
            : 0,
        libur,
        wio,
        wfh,
        shiftAllowance,
        totalKetidakhadiran,
        ctf,
        alpha,
        cudak,
        cik,
        cuti,
        opname,
        cm,
        tidakHadirLogCount,
        absenceSlices,
        monthlyTrend: filteredSummaries.map((m) => ({
          month: m.month,
          label: m.label,
          shortLabel: MONTH_SHORT[m.month] ?? m.label.slice(0, 3),
          hkRoster: m.hkRoster,
          hkRealisasi: m.hkRealisasi,
          attendanceRatePct: m.attendanceRatePct,
          totalKetidakhadiran: m.totalKetidakhadiran,
          cuti: m.cuti,
          ctf: m.ctf,
          cudak: m.cudak,
          opname: m.opname,
          cik: m.cik,
          cm: m.cm,
          alpha: m.alpha,
          shiftAllowance: m.shiftAllowance,
        })),
        byTeamLeader,
      };
    })(),
    ccm: (() => {
      if (!ccmDataset || ccmDataset.documents.length === 0) {
        return {
          available: false,
          sourceMode: 'verified-snapshot' as const,
          monthsCount: 0,
          totalDocuments: 0,
          konselingCount: 0,
          verifikasiCount: 0,
          uniqueAgents: 0,
          lengkapCount: 0,
          belumVerifikasiCount: 0,
          tanpaKonselingCount: 0,
          repeatAgentsCount: 0,
          verificationRatePct: 0,
          statusSlices: [],
          monthlyTrend: [],
          pendingHighlights: [],
        };
      }

      const activeMonthSet = new Set<string>(activeMonths);
      const filteredMonths = ccmDataset.months.filter((m) =>
        activeMonthSet.has(m.month)
      );
      const filteredCases = ccmDataset.cases.filter((c) =>
        activeMonthSet.has(c.month)
      );
      const filteredDocs = ccmDataset.documents.filter((d) =>
        activeMonthSet.has(d.month)
      );

      const konselingCount = filteredDocs.filter(
        (d) => d.category === 'KONSELING'
      ).length;
      const verifikasiCount = filteredDocs.filter(
        (d) => d.category === 'VERIFIKASI'
      ).length;
      const lengkapCount = filteredCases.filter(
        (c) => c.status === 'lengkap'
      ).length;
      const belumVerifikasiCount = filteredCases.filter(
        (c) => c.status === 'belum-verifikasi'
      ).length;
      const tanpaKonselingCount = filteredCases.filter(
        (c) => c.status === 'tanpa-konseling'
      ).length;
      const expectedVerif = lengkapCount + belumVerifikasiCount;
      const totalCases = filteredCases.length;

      const statusSlices = buildSlices(
        [
          {
            label: 'Lengkap (Konseling + Verifikasi)',
            count: lengkapCount,
            sublabel: 'Pasangan PDF lengkap',
          },
          {
            label: 'Belum Verifikasi',
            count: belumVerifikasiCount,
            sublabel: 'Ada PDF Konseling, belum ada Verifikasi',
          },
          {
            label: 'Tanpa File Konseling',
            count: tanpaKonselingCount,
            sublabel: 'Hanya ada PDF di folder Verifikasi',
          },
        ],
        totalCases,
        ['#059669', '#d97706', '#2563eb']
      );

      const uniqueFilteredAgents = new Set(
        filteredDocs.map((d) => d.agentKey)
      ).size;

      return {
        available: true,
        sourceMode: ccmDataset.sourceMode,
        monthsCount: filteredMonths.length,
        totalDocuments: filteredDocs.length,
        konselingCount,
        verifikasiCount,
        uniqueAgents: uniqueFilteredAgents,
        lengkapCount,
        belumVerifikasiCount,
        tanpaKonselingCount,
        repeatAgentsCount: ccmDataset.totals.repeatAgentsCount,
        verificationRatePct:
          expectedVerif > 0
            ? Math.round((lengkapCount / expectedVerif) * 1000) / 10
            : verifikasiCount > 0
              ? 100
              : 0,
        statusSlices,
        monthlyTrend: filteredMonths.map((m) => ({
          month: m.month,
          label: m.label,
          shortLabel: m.shortLabel,
          konselingCount: m.konselingCount,
          verifikasiCount: m.verifikasiCount,
          totalDocuments: m.totalDocuments,
          belumVerifikasiCount: m.belumVerifikasiCount,
          lengkapCount: m.lengkapCount,
        })),
        pendingHighlights: filteredCases
          .filter((c) => c.status !== 'lengkap')
          .map((c) => ({
            agentName: c.agentName,
            monthLabel: c.monthLabel,
            stage: c.stage,
            status: c.status as 'belum-verifikasi' | 'tanpa-konseling',
          })),
      };
    })(),
  };
}
