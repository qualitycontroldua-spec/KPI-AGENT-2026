import { DIVISIONS_CONFIG, DivisionId } from './divisionsConfig';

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

  // Dashboard Utama (Hub)
  hubBreadcrumbTitle: string;
  hubEyebrow: string;
  hubTitle: string;
  hubSubtitle: string;
  hubQuickKpiLabel: string;
  hubSearchPlaceholder: string;

  // 4 Divisions & Submenus
  divisionNames: Record<DivisionId, string>;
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

export function createDefaultDashboardTextConfig(): DashboardTextConfig {
  return {
    brandTitle: 'Activity QC2',
    brandSubtitle: 'Portal Divisi & KPI 2026',
    sidebarHubLabel: 'Dashboard Utama',
    sidebarKpiSectionTitle: 'KPI Agent 2026',
    sidebarKpiOverviewLabel: 'Ringkasan',
    sidebarKpiParametersLabel: 'Analisis Parameter',
    sidebarDivisionsSectionTitle: '4 Divisi QC2',
    sidebarProgressLabel: 'Kelengkapan Data 2026',

    hubBreadcrumbTitle: 'Dashboard Utama',
    hubEyebrow: 'Activity QC2 · Role Workspace & Monitoring',
    hubTitle: 'Dashboard Utama 4 Divisi',
    hubSubtitle:
      'Pilih divisi di bawah untuk membuka sub-menu operasional maupun laporan KPI 2026.',
    hubQuickKpiLabel: 'Buka KPI Agent 2026',
    hubSearchPlaceholder: 'Cari sub-menu (contoh: KPI, Absensi, QMS, SOP)...',

    divisionNames: {
      supervisor: 'Supervisor',
      'team-leader': 'Team Leader',
      support: 'Support',
      qad: 'QAD',
    },
    submenuLabels: buildDefaultSubmenuLabels(),
    submenuDescriptions: {},

    kpiBreadcrumbName: 'KPI Agent 2026',
    kpiOverviewTabLabel: 'Ringkasan',
    kpiParametersTabLabel: 'Analisis Parameter',
    kpiSectionTitle: 'Performa KPI Agent 2026 (Januari – Desember)',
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
  };
}
