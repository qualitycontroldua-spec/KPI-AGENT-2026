import { ANALYTICS_MODULES, DIVISIONS_CONFIG, DivisionId, ModuleId } from './divisionsConfig';

export const DASHBOARD_TEXTS_STORAGE_KEY = 'qc2_dashboard_texts_v1';

export interface DashboardTextConfig {
  // Brand & Sidebar
  brandTitle: string;
  brandSubtitle: string;
  sidebarHubLabel: string;
  sidebarKpiSectionTitle: string;
  sidebarKpiOverviewLabel: string;
  sidebarKpiParametersLabel: string;
  sidebarDivisionsSectionTitle: string;
  sidebarProgressLabel: string;

  // Looker Studio Modules (01 - 07)
  moduleTitles: Record<ModuleId, string>;
  moduleSubtitles: Record<ModuleId, string>;

  // Dashboard Utama (Hub)
  hubBreadcrumbTitle: string;
  hubEyebrow: string;
  hubTitle: string;
  hubSubtitle: string;
  hubQuickKpiLabel: string;
  hubSearchPlaceholder: string;

  // 4 Divisions & Submenus
  divisionNames: Record<DivisionId, string>;
  performanceKpiDropdownLabel: string;
  submenuLabels: Record<string, string>;
  submenuDescriptions: Record<string, string>;

  // KPI Agent 2026 Dashboard
  kpiBreadcrumbName: string;
  kpiOverviewTabLabel: string;
  kpiParametersTabLabel: string;
  kpiSectionTitle: string;
  kpiMonthTitlePrefix: string;
  kpiTrendTitlePrefix: string;
  kpiMatrixTitle: string;
  kpiMatrixSubtitle: string;
  kpiMatrixMonthHeader: string;
  kpiMatrixStatusHeader: string;
  kpiParameterTitle: string;
  kpiParameterSubtitlePrefix: string;
  kpiParameterComparisonPrefix: string;
  parameterLabels: Record<string, string>;

  // KPI_AGENT_DETAIL Sheet Dashboard
  agentBreadcrumbName: string;
  agentSectionTitle: string;
  agentSectionSubtitle: string;

  // KPI_TEAM_LEADER Sheet Dashboard
  kpiTeamLeaderBreadcrumbName: string;
  kpiTeamLeaderSectionTitle: string;
  kpiTeamLeaderSectionSubtitle: string;

  // KPI_SUPERVISOR Sheet Dashboard
  kpiSupervisorBreadcrumbName: string;
  kpiSupervisorSectionTitle: string;
  kpiSupervisorSectionSubtitle: string;

  // KPI_SUPPORT Sheet Dashboard
  kpiSupportBreadcrumbName: string;
  kpiSupportSectionTitle: string;
  kpiSupportSectionSubtitle: string;

  // KPI_QAD Sheet Dashboard
  kpiQadBreadcrumbName: string;
  kpiQadSectionTitle: string;
  kpiQadSectionSubtitle: string;

  // PNP Sheet Dashboard
  pnpBreadcrumbName: string;
  pnpSectionTitle: string;
  pnpSectionSubtitle: string;

  // Rekap Sisa Cuti Dashboard
  cutiBreadcrumbName: string;
  cutiSectionTitle: string;
  cutiSectionSubtitle: string;

  // Kelengkapan Data SDM QC2 / Create NIK Dashboard
  sdmBreadcrumbName: string;
  sdmSectionTitle: string;
  sdmSectionSubtitle: string;

  // Rekap Tudin & Tusift Dashboard
  tudinBreadcrumbName: string;
  tudinSectionTitle: string;
  tudinSectionSubtitle: string;

  // Rekap Absen QC2 Dashboard
  absenBreadcrumbName: string;
  absenSectionTitle: string;
  absenSectionSubtitle: string;

  // CCM QC2 Dashboard
  ccmBreadcrumbName: string;
  ccmSectionTitle: string;
  ccmSectionSubtitle: string;
}

function buildDefaultSubmenuLabels(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const division of DIVISIONS_CONFIG) {
    for (const item of division.items) {
      map[item.id] = item.label;
    }
  }
  return map;
}

function buildDefaultModuleTitles(): Record<ModuleId, string> {
  const map = {} as Record<ModuleId, string>;
  for (const mod of ANALYTICS_MODULES) {
    map[mod.id] = mod.title;
  }
  return map;
}

function buildDefaultModuleSubtitles(): Record<ModuleId, string> {
  const map = {} as Record<ModuleId, string>;
  for (const mod of ANALYTICS_MODULES) {
    map[mod.id] = mod.subtitle;
  }
  return map;
}

export function createDefaultDashboardTextConfig(): DashboardTextConfig {
  return {
    brandTitle: 'Activity QC2',
    brandSubtitle: 'Enterprise Analytics · 2026',
    sidebarHubLabel: 'Overview',
    sidebarKpiSectionTitle: 'Menu Analisis',
    sidebarKpiOverviewLabel: 'Ringkasan',
    sidebarKpiParametersLabel: 'Analisis Parameter',
    sidebarDivisionsSectionTitle: '4 Divisi QC2',
    sidebarProgressLabel: 'Koneksi Google Sheets',

    moduleTitles: buildDefaultModuleTitles(),
    moduleSubtitles: buildDefaultModuleSubtitles(),

    hubBreadcrumbTitle: 'Overview',
    hubEyebrow: 'Activity QC2 · Executive Overview',
    hubTitle: 'Main Dashboard Seluruh Divisi',
    hubSubtitle:
      'Ringkasan eksekutif kesiapan data 4 divisi, distribusi modul analitik, dan akses langsung sub-menu QC2.',
    hubQuickKpiLabel: 'Buka Performance KPI',
    hubSearchPlaceholder: 'Cari sub-menu (contoh: KPI, Absensi, QMS, SOP)...',

    divisionNames: {
      supervisor: 'Supervisor',
      'team-leader': 'Team Leader',
      support: 'Support',
      qad: 'QAD',
    },
    performanceKpiDropdownLabel: 'Performance KPI',
    submenuLabels: buildDefaultSubmenuLabels(),
    submenuDescriptions: {},

    kpiBreadcrumbName: 'KPI Agent Overview',
    kpiOverviewTabLabel: 'Ringkasan',
    kpiParametersTabLabel: 'Analisis Parameter',
    kpiSectionTitle: 'KPI Agent Overview 2026 (Januari – Desember)',
    kpiMonthTitlePrefix: 'Rincian KPI Bulan',
    kpiTrendTitlePrefix: 'Tren Bulanan',
    kpiMatrixTitle: 'Matriks Pencapaian Bulanan 2026',
    kpiMatrixSubtitle:
      'Klik baris bulan untuk memfilter kartu KPI di atas. Pembaruan angka dilakukan di Google Spreadsheet asli.',
    kpiMatrixMonthHeader: 'Bulan',
    kpiMatrixStatusHeader: 'Status',
    kpiParameterTitle: 'Analisis Mendalam per Parameter',
    kpiParameterSubtitlePrefix: 'Bandingkan konsistensi bulanan terhadap target',
    kpiParameterComparisonPrefix: 'Perbandingan Bulanan',
    parameterLabels: {
      KEHADIRAN: 'Kehadiran',
      KETERLAMBATAN: 'Keterlambatan',
      'CONSUME ORDER': 'Consume Order',
      'QM SCORE': 'QM Score',
      PNP: 'PNP',
    },

    agentBreadcrumbName: 'KPI Agent Detail',
    agentSectionTitle: 'KPI Agent Detail 2026',
    agentSectionSubtitle:
      'Data individual seluruh agent per Team Leader dari sheet "KPI_AGENT_DETAIL" (Kehadiran, Consume Order, QMS, PNP, dan Ranking YTD).',

    kpiTeamLeaderBreadcrumbName: 'KPI Leader',
    kpiTeamLeaderSectionTitle: 'KPI Team Leader 2026',
    kpiTeamLeaderSectionSubtitle:
      'Pencapaian KPI individual seluruh Team Leader QC2 dari sheet "KPI_TEAM_LEADER" (Kehadiran & Keterlambatan Pribadi/Team, PnP, Pencapaian Team, Consistency, & CCM Activity).',

    kpiSupervisorBreadcrumbName: 'KPI Supervisor',
    kpiSupervisorSectionTitle: 'KPI Supervisor 2026',
    kpiSupervisorSectionSubtitle:
      'Pencapaian KPI Supervisor QC2 dari sheet "KPI_SUPERVISOR" (Kehadiran & Keterlambatan, PnP Pribadi/Team, Pencapaian Team, Consistency, CCM Activity, Sharing Knowledge, & Laporan).',

    kpiSupportBreadcrumbName: 'KPI Support',
    kpiSupportSectionTitle: 'KPI Support 2026',
    kpiSupportSectionSubtitle:
      'Pencapaian KPI individual tim Support dari sheet "KPI_SUPPORT" (Kehadiran, SLA Rekap, Akurasi Data, CCM, Respon Time, Layanan, & Laporan).',

    kpiQadBreadcrumbName: 'KPI QAD',
    kpiQadSectionTitle: 'KPI QAD 2026',
    kpiQadSectionSubtitle:
      'Pencapaian KPI individual tim QAD dari sheet "KPI_QAD" (Kehadiran, Tapping, Improvement Buddy, Quality Layanan, Akurasi, QCO, & Kalibrasi).',

    pnpBreadcrumbName: 'PnP',
    pnpSectionTitle: 'Monitoring Hasil PNP 2026',
    pnpSectionSubtitle:
      'Hasil tes Pengetahuan & Prosedur (PNP) seluruh personel QC2 dari sheet "PNP" (Supervisor, Team Leader, QAD, Support, dan Agent).',

    cutiBreadcrumbName: 'Rekap Sisa Cuti',
    cutiSectionTitle: 'Rekap Sisa Cuti Quality Control 2 (2026)',
    cutiSectionSubtitle:
      'Monitoring jatah cuti tahunan, pemakaian cuti bulanan, CUDAK, dan sisa cuti Agent & Non Agent dari sheet "Resume ALL" & "Detail Cuti Fresh 2026".',

    sdmBreadcrumbName: 'Kelengkapan Data SDM QC2',
    sdmSectionTitle: 'Kelengkapan Data SDM QC2 & Create NIK',
    sdmSectionSubtitle:
      'Monitoring kelengkapan dokumen identitas (KTP, KK, NPWP), BPJS Kesehatan & Jamsostek, pendidikan, serta rekening payroll seluruh personel QC2 dari sheet "FORMAT CREATE NIK".',

    tudinBreadcrumbName: 'Rekap Tudin Tushift',
    tudinSectionTitle: 'Rekap Tudin & Tusift QC2 (Januari – November 2026)',
    tudinSectionSubtitle:
      'Monitoring pengajuan Tukar Dinas (Tudin) & Tukar Shift (Tusift) dari sheet "Resume" dan "Rekap Tudin & Tusift" seluruh bulan dengan penandaan otomatis batas maksimal 2x per kategori.',

    absenBreadcrumbName: 'Rekap Absen QC2',
    absenSectionTitle: 'Rekap Absensi & Jadwal Kehadiran QC2 (Januari – November 2026)',
    absenSectionSubtitle:
      'Ringkasan kehadiran bulanan, jadwal harian tanggal 1 hingga akhir bulan (REAL), serta log Rekap Tidak Hadir seluruh personel QC2.',

    ccmBreadcrumbName: 'CCM QC2 (PDF)',
    ccmSectionTitle: 'CCM QC2 — Arsip Konseling & Verifikasi PDF (2026)',
    ccmSectionSubtitle:
      'Monitoring berkas Coaching, Counseling & Mentoring (Konseling & Verifikasi) per bulan dari folder Google Drive CCM QC2 lengkap dengan preview PDF.',
  };
}

export function mergeDashboardTextConfig(
  partial: unknown
): DashboardTextConfig {
  const defaults = createDefaultDashboardTextConfig();
  if (!partial || typeof partial !== 'object') {
    return defaults;
  }

  const raw = partial as Partial<DashboardTextConfig>;
  const pickString = (val: unknown, fallback: string) =>
    typeof val === 'string' && val.trim().length > 0 ? val : fallback;

  const pickRecord = (
    val: unknown,
    fallback: Record<string, string>
  ): Record<string, string> => {
    const next = { ...fallback };
    if (val && typeof val === 'object') {
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        if (typeof v === 'string' && v.trim().length > 0) {
          next[k] = v;
        }
      }
    }
    return next;
  };

  return {
    brandTitle: pickString(raw.brandTitle, defaults.brandTitle),
    brandSubtitle: pickString(raw.brandSubtitle, defaults.brandSubtitle),
    sidebarHubLabel: pickString(raw.sidebarHubLabel, defaults.sidebarHubLabel),
    sidebarKpiSectionTitle: pickString(
      raw.sidebarKpiSectionTitle,
      defaults.sidebarKpiSectionTitle
    ),
    sidebarKpiOverviewLabel: pickString(
      raw.sidebarKpiOverviewLabel,
      defaults.sidebarKpiOverviewLabel
    ),
    sidebarKpiParametersLabel: pickString(
      raw.sidebarKpiParametersLabel,
      defaults.sidebarKpiParametersLabel
    ),
    sidebarDivisionsSectionTitle: pickString(
      raw.sidebarDivisionsSectionTitle,
      defaults.sidebarDivisionsSectionTitle
    ),
    sidebarProgressLabel: pickString(
      raw.sidebarProgressLabel,
      defaults.sidebarProgressLabel
    ),

    moduleTitles: pickRecord(
      raw.moduleTitles,
      defaults.moduleTitles
    ) as Record<ModuleId, string>,
    moduleSubtitles: pickRecord(
      raw.moduleSubtitles,
      defaults.moduleSubtitles
    ) as Record<ModuleId, string>,

    hubBreadcrumbTitle: pickString(
      raw.hubBreadcrumbTitle,
      defaults.hubBreadcrumbTitle
    ),
    hubEyebrow: pickString(raw.hubEyebrow, defaults.hubEyebrow),
    hubTitle: pickString(raw.hubTitle, defaults.hubTitle),
    hubSubtitle: pickString(raw.hubSubtitle, defaults.hubSubtitle),
    hubQuickKpiLabel: pickString(raw.hubQuickKpiLabel, defaults.hubQuickKpiLabel),
    hubSearchPlaceholder: pickString(
      raw.hubSearchPlaceholder,
      defaults.hubSearchPlaceholder
    ),

    divisionNames: pickRecord(
      raw.divisionNames,
      defaults.divisionNames
    ) as Record<DivisionId, string>,
    performanceKpiDropdownLabel: pickString(
      raw.performanceKpiDropdownLabel,
      defaults.performanceKpiDropdownLabel
    ),
    submenuLabels: pickRecord(raw.submenuLabels, defaults.submenuLabels),
    submenuDescriptions: pickRecord(
      raw.submenuDescriptions,
      defaults.submenuDescriptions
    ),

    kpiBreadcrumbName: pickString(
      raw.kpiBreadcrumbName,
      defaults.kpiBreadcrumbName
    ),
    kpiOverviewTabLabel: pickString(
      raw.kpiOverviewTabLabel,
      defaults.kpiOverviewTabLabel
    ),
    kpiParametersTabLabel: pickString(
      raw.kpiParametersTabLabel,
      defaults.kpiParametersTabLabel
    ),
    kpiSectionTitle: pickString(raw.kpiSectionTitle, defaults.kpiSectionTitle),
    kpiMonthTitlePrefix: pickString(
      raw.kpiMonthTitlePrefix,
      defaults.kpiMonthTitlePrefix
    ),
    kpiTrendTitlePrefix: pickString(
      raw.kpiTrendTitlePrefix,
      defaults.kpiTrendTitlePrefix
    ),
    kpiMatrixTitle: pickString(raw.kpiMatrixTitle, defaults.kpiMatrixTitle),
    kpiMatrixSubtitle: pickString(
      raw.kpiMatrixSubtitle,
      defaults.kpiMatrixSubtitle
    ),
    kpiMatrixMonthHeader: pickString(
      raw.kpiMatrixMonthHeader,
      defaults.kpiMatrixMonthHeader
    ),
    kpiMatrixStatusHeader: pickString(
      raw.kpiMatrixStatusHeader,
      defaults.kpiMatrixStatusHeader
    ),
    kpiParameterTitle: pickString(
      raw.kpiParameterTitle,
      defaults.kpiParameterTitle
    ),
    kpiParameterSubtitlePrefix: pickString(
      raw.kpiParameterSubtitlePrefix,
      defaults.kpiParameterSubtitlePrefix
    ),
    kpiParameterComparisonPrefix: pickString(
      raw.kpiParameterComparisonPrefix,
      defaults.kpiParameterComparisonPrefix
    ),
    parameterLabels: pickRecord(raw.parameterLabels, defaults.parameterLabels),

    agentBreadcrumbName: pickString(
      raw.agentBreadcrumbName,
      defaults.agentBreadcrumbName
    ),
    agentSectionTitle: pickString(
      raw.agentSectionTitle,
      defaults.agentSectionTitle
    ),
    agentSectionSubtitle: pickString(
      raw.agentSectionSubtitle,
      defaults.agentSectionSubtitle
    ),

    kpiTeamLeaderBreadcrumbName: pickString(
      raw.kpiTeamLeaderBreadcrumbName,
      defaults.kpiTeamLeaderBreadcrumbName
    ),
    kpiTeamLeaderSectionTitle: pickString(
      raw.kpiTeamLeaderSectionTitle,
      defaults.kpiTeamLeaderSectionTitle
    ),
    kpiTeamLeaderSectionSubtitle: pickString(
      raw.kpiTeamLeaderSectionSubtitle,
      defaults.kpiTeamLeaderSectionSubtitle
    ),

    kpiSupervisorBreadcrumbName: pickString(
      raw.kpiSupervisorBreadcrumbName,
      defaults.kpiSupervisorBreadcrumbName
    ),
    kpiSupervisorSectionTitle: pickString(
      raw.kpiSupervisorSectionTitle,
      defaults.kpiSupervisorSectionTitle
    ),
    kpiSupervisorSectionSubtitle: pickString(
      raw.kpiSupervisorSectionSubtitle,
      defaults.kpiSupervisorSectionSubtitle
    ),

    kpiSupportBreadcrumbName: pickString(
      raw.kpiSupportBreadcrumbName,
      defaults.kpiSupportBreadcrumbName
    ),
    kpiSupportSectionTitle: pickString(
      raw.kpiSupportSectionTitle,
      defaults.kpiSupportSectionTitle
    ),
    kpiSupportSectionSubtitle: pickString(
      raw.kpiSupportSectionSubtitle,
      defaults.kpiSupportSectionSubtitle
    ),

    kpiQadBreadcrumbName: pickString(
      raw.kpiQadBreadcrumbName,
      defaults.kpiQadBreadcrumbName
    ),
    kpiQadSectionTitle: pickString(
      raw.kpiQadSectionTitle,
      defaults.kpiQadSectionTitle
    ),
    kpiQadSectionSubtitle: pickString(
      raw.kpiQadSectionSubtitle,
      defaults.kpiQadSectionSubtitle
    ),

    pnpBreadcrumbName: pickString(
      raw.pnpBreadcrumbName,
      defaults.pnpBreadcrumbName
    ),
    pnpSectionTitle: pickString(
      raw.pnpSectionTitle,
      defaults.pnpSectionTitle
    ),
    pnpSectionSubtitle: pickString(
      raw.pnpSectionSubtitle,
      defaults.pnpSectionSubtitle
    ),

    cutiBreadcrumbName: pickString(
      raw.cutiBreadcrumbName,
      defaults.cutiBreadcrumbName
    ),
    cutiSectionTitle: pickString(
      raw.cutiSectionTitle,
      defaults.cutiSectionTitle
    ),
    cutiSectionSubtitle: pickString(
      raw.cutiSectionSubtitle,
      defaults.cutiSectionSubtitle
    ),

    sdmBreadcrumbName: pickString(
      raw.sdmBreadcrumbName,
      defaults.sdmBreadcrumbName
    ),
    sdmSectionTitle: pickString(raw.sdmSectionTitle, defaults.sdmSectionTitle),
    sdmSectionSubtitle: pickString(
      raw.sdmSectionSubtitle,
      defaults.sdmSectionSubtitle
    ),

    tudinBreadcrumbName: pickString(
      raw.tudinBreadcrumbName,
      defaults.tudinBreadcrumbName
    ),
    tudinSectionTitle: pickString(
      raw.tudinSectionTitle,
      defaults.tudinSectionTitle
    ),
    tudinSectionSubtitle: pickString(
      raw.tudinSectionSubtitle,
      defaults.tudinSectionSubtitle
    ),

    absenBreadcrumbName: pickString(
      raw.absenBreadcrumbName,
      defaults.absenBreadcrumbName
    ),
    absenSectionTitle: pickString(
      raw.absenSectionTitle,
      defaults.absenSectionTitle
    ),
    absenSectionSubtitle: pickString(
      raw.absenSectionSubtitle,
      defaults.absenSectionSubtitle
    ),

    ccmBreadcrumbName: pickString(
      raw.ccmBreadcrumbName,
      defaults.ccmBreadcrumbName
    ),
    ccmSectionTitle: pickString(raw.ccmSectionTitle, defaults.ccmSectionTitle),
    ccmSectionSubtitle: pickString(
      raw.ccmSectionSubtitle,
      defaults.ccmSectionSubtitle
    ),
  };
}
