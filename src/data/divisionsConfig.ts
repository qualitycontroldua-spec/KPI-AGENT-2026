export type DivisionId = 'supervisor' | 'team-leader' | 'support' | 'qad';

export type ModuleId =
  | 'overview'
  | 'activity'
  | 'performance'
  | 'attendance'
  | 'divisions'
  | 'reporting'
  | 'settings';

export type SubmenuKind =
  | 'kpi-agent'
  | 'agent-list'
  | 'kpi-team-leader'
  | 'kpi-support'
  | 'kpi-qad'
  | 'kpi-supervisor'
  | 'pnp-list'
  | 'sisa-cuti'
  | 'kelengkapan-sdm'
  | 'tudin-tushift'
  | 'rekap-absen'
  | 'ccm-drive'
  | 'kpi-division'
  | 'workspace';

export type SubmenuParentGroup =
  | 'performance-kpi'
  | 'supervisor-kpi'
  | 'support-kpi';

export interface SubmenuItem {
  id: string;
  label: string;
  kind: SubmenuKind;
  module: Exclude<ModuleId, 'overview' | 'settings'>;
  cadence: string;
  parentGroup?: SubmenuParentGroup;
}

export interface DivisionConfig {
  id: DivisionId;
  name: string;
  shortName: string;
  items: SubmenuItem[];
}

export interface AnalyticsModuleMeta {
  id: ModuleId;
  code: string;
  title: string;
  subtitle: string;
  focusDescription: string;
}

export function isLiveBuiltInSubmenu(item: SubmenuItem): boolean {
  return (
    item.kind === 'kpi-agent' ||
    item.kind === 'agent-list' ||
    item.kind === 'kpi-team-leader' ||
    item.kind === 'kpi-support' ||
    item.kind === 'kpi-qad' ||
    item.kind === 'kpi-supervisor' ||
    item.kind === 'pnp-list' ||
    item.kind === 'sisa-cuti' ||
    item.kind === 'kelengkapan-sdm' ||
    item.kind === 'tudin-tushift' ||
    item.kind === 'rekap-absen' ||
    item.kind === 'ccm-drive'
  );
}

export function isKpiSubmenu(item: SubmenuItem): boolean {
  return (
    item.kind === 'kpi-agent' ||
    item.kind === 'agent-list' ||
    item.kind === 'kpi-team-leader' ||
    item.kind === 'kpi-support' ||
    item.kind === 'kpi-qad' ||
    item.kind === 'kpi-supervisor' ||
    item.kind === 'kpi-division'
  );
}

export const ANALYTICS_MODULES: AnalyticsModuleMeta[] = [
  {
    id: 'overview',
    code: '01',
    title: 'Overview',
    subtitle: 'Executive Summary · KPI · Trend · Insight',
    focusDescription: 'Executive overview seluruh divisi dan kesiapan sumber data QC2',
  },
  {
    id: 'activity',
    code: '02',
    title: 'Activity',
    subtitle: 'Daily · Weekly · Monthly · Jobdesk',
    focusDescription: 'Aktivitas harian, mingguan, bulanan, dan acuan jobdesc 4 divisi',
  },
  {
    id: 'performance',
    code: '03',
    title: 'Performance',
    subtitle: 'Performance KPI · Target · Quality',
    focusDescription:
      'Produktivitas, dropdown Performance KPI (KPI Supervisor, KPI Leader, KPI Agent Overview, KPI Agent Detail, KPI Support, KPI QAD), pencapaian target, dan quality',
  },
  {
    id: 'attendance',
    code: '04',
    title: 'Attendance',
    subtitle: 'Hadir · Terlambat · Absen · Lembur',
    focusDescription: 'Kehadiran, keterlambatan, rekap absen, shift, dan sisa cuti',
  },
  {
    id: 'divisions',
    code: '05',
    title: 'Division & HR',
    subtitle: 'Leader · QAD · Support · SPV · SDM',
    focusDescription: 'Perbandingan 4 divisi QC2 dan pengelolaan data SDM serta PnP',
  },
  {
    id: 'reporting',
    code: '06',
    title: 'Reporting',
    subtitle: 'Daily Report · Weekly · Monthly · Export',
    focusDescription: 'Rekap laporan mingguan, bulanan, MonPros, dan ekspor data',
  },
  {
    id: 'settings',
    code: '07',
    title: 'Settings',
    subtitle: 'Data Source · Filter · Target · Access',
    focusDescription: 'Kelola link Google Spreadsheets tiap sub-menu, sinkronisasi, dan teks',
  },
];

export const DIVISIONS_CONFIG: DivisionConfig[] = [
  {
    id: 'supervisor',
    name: 'Supervisor',
    shortName: 'SPV',
    items: [
      { id: 'sup-jobdesc', label: 'Acuan Jobdesc Supervisor', kind: 'workspace', module: 'activity', cadence: 'Jobdesk' },
      { id: 'sup-report-weekly', label: 'Report Weekly', kind: 'workspace', module: 'reporting', cadence: 'Weekly' },
      { id: 'sup-report-monthly', label: 'Report Monthly', kind: 'workspace', module: 'reporting', cadence: 'Monthly' },
      { id: 'spv-kpi-supervisor', label: 'KPI Supervisor', kind: 'kpi-supervisor', module: 'performance', cadence: 'Live KPI', parentGroup: 'supervisor-kpi' },
      { id: 'spv-kpi-leader', label: 'KPI Leader', kind: 'kpi-team-leader', module: 'performance', cadence: 'Live KPI', parentGroup: 'supervisor-kpi' },
      { id: 'spv-kpi-agent-overview', label: 'KPI Agent Overview', kind: 'kpi-agent', module: 'performance', cadence: 'Live KPI', parentGroup: 'supervisor-kpi' },
      { id: 'spv-kpi-agent-detail', label: 'KPI Agent Detail', kind: 'agent-list', module: 'performance', cadence: 'Live Agent', parentGroup: 'supervisor-kpi' },
      { id: 'spv-kpi-support', label: 'KPI Support', kind: 'kpi-support', module: 'performance', cadence: 'Live KPI', parentGroup: 'supervisor-kpi' },
      { id: 'spv-kpi-qad', label: 'KPI QAD', kind: 'kpi-qad', module: 'performance', cadence: 'Live KPI', parentGroup: 'supervisor-kpi' },
      { id: 'sup-performance-2026', label: 'Performance 2026', kind: 'workspace', module: 'performance', cadence: 'Monthly' },
      { id: 'sup-framework', label: 'FrameWork', kind: 'workspace', module: 'performance', cadence: 'Strategy' },
      { id: 'sup-improvement-proker', label: 'Improvement Proker QC2', kind: 'workspace', module: 'performance', cadence: 'Proker' },
      { id: 'sup-spv-pnp', label: 'PnP', kind: 'pnp-list', module: 'divisions', cadence: 'Live PNP' },
      { id: 'sup-link-monpros', label: 'Link MonPros 2026', kind: 'workspace', module: 'reporting', cadence: 'MonPros' },
    ],
  },
  {
    id: 'team-leader',
    name: 'Team Leader',
    shortName: 'Leader',
    items: [
      { id: 'tl-jobdesc', label: 'Acuan Jobdesc Team Leader', kind: 'workspace', module: 'activity', cadence: 'Jobdesk' },
      { id: 'tl-checklist-absensi', label: 'Checklist Absensi', kind: 'workspace', module: 'attendance', cadence: 'Daily' },
      { id: 'tl-brief-activity', label: 'Brief Activity', kind: 'workspace', module: 'activity', cadence: 'Daily' },
      { id: 'tl-review-activity', label: 'Review Activity', kind: 'workspace', module: 'activity', cadence: 'Daily' },
      { id: 'tl-pembinaan-performance', label: 'Pembinaan Performance', kind: 'workspace', module: 'performance', cadence: 'Coaching' },
      { id: 'tl-logbook-kendala', label: 'Loog Book Kendala', kind: 'workspace', module: 'activity', cadence: 'Daily' },
      { id: 'tl-performance-2026', label: 'Performance 2026', kind: 'workspace', module: 'performance', cadence: 'Monthly' },
      { id: 'tl-kpi-leader', label: 'KPI Leader', kind: 'kpi-team-leader', module: 'performance', cadence: 'Live KPI', parentGroup: 'performance-kpi' },
      { id: 'tl-kpi-agent-2026', label: 'KPI Agent Overview', kind: 'kpi-agent', module: 'performance', cadence: 'Live KPI', parentGroup: 'performance-kpi' },
      { id: 'tl-agent-2026', label: 'KPI Agent Detail', kind: 'agent-list', module: 'performance', cadence: 'Live Agent', parentGroup: 'performance-kpi' },
      { id: 'tl-pnp', label: 'PnP', kind: 'pnp-list', module: 'divisions', cadence: 'Live PNP' },
      { id: 'tl-qms', label: 'QMS', kind: 'workspace', module: 'performance', cadence: 'Quality' },
      { id: 'tl-training-leadership', label: 'Training Leadership', kind: 'workspace', module: 'activity', cadence: 'Weekly' },
      { id: 'tl-workflow-agent', label: 'Workflow Agent & Penanganan kendala', kind: 'workspace', module: 'activity', cadence: 'Jobdesk' },
      { id: 'tl-link-monpros', label: 'Link MonPros 2026', kind: 'workspace', module: 'reporting', cadence: 'MonPros' },
      { id: 'tl-data-fast-order', label: 'Data Fast Order', kind: 'workspace', module: 'activity', cadence: 'Daily' },
    ],
  },
  {
    id: 'support',
    name: 'Support',
    shortName: 'Support',
    items: [
      { id: 'sup-tudin-tushift', label: 'Rekap Tudin Tushift', kind: 'tudin-tushift', module: 'attendance', cadence: 'Live Shift' },
      { id: 'sup-rekap-absen', label: 'Rekap Absen QC2', kind: 'rekap-absen', module: 'attendance', cadence: 'Live Absen' },
      { id: 'sup-sisa-cuti', label: 'Rekap Sisa Cuti', kind: 'sisa-cuti', module: 'attendance', cadence: 'Live Cuti' },
      { id: 'sup-evidence-sdm', label: 'Evidence Report SDM', kind: 'workspace', module: 'divisions', cadence: 'SDM' },
      { id: 'sup-kelengkapan-sdm', label: 'Kelengkapan data sdm qc2', kind: 'kelengkapan-sdm', module: 'divisions', cadence: 'Live SDM' },
      { id: 'sup-performance-monthly', label: 'Performance Monthly', kind: 'workspace', module: 'performance', cadence: 'Monthly' },
      { id: 'sup-kpi-supervisor', label: 'KPI Supervisor', kind: 'kpi-supervisor', module: 'performance', cadence: 'Live KPI', parentGroup: 'support-kpi' },
      { id: 'sup-kpi-leader', label: 'KPI Leader', kind: 'kpi-team-leader', module: 'performance', cadence: 'Live KPI', parentGroup: 'support-kpi' },
      { id: 'sup-kpi-agent-overview', label: 'KPI Agent Overview', kind: 'kpi-agent', module: 'performance', cadence: 'Live KPI', parentGroup: 'support-kpi' },
      { id: 'sup-kpi-agent-detail', label: 'KPI Agent Detail', kind: 'agent-list', module: 'performance', cadence: 'Live Agent', parentGroup: 'support-kpi' },
      { id: 'sup-kpi-support', label: 'KPI Support', kind: 'kpi-support', module: 'performance', cadence: 'Live KPI', parentGroup: 'support-kpi' },
      { id: 'sup-kpi-qad', label: 'KPI QAD', kind: 'kpi-qad', module: 'performance', cadence: 'Live KPI', parentGroup: 'support-kpi' },
      { id: 'sup-interval', label: 'Interval', kind: 'workspace', module: 'attendance', cadence: 'Daily' },
      { id: 'sup-report-weekly-monthly', label: 'Report Weekly & Monthly', kind: 'workspace', module: 'reporting', cadence: 'Weekly & Monthly' },
      { id: 'sup-ccm', label: 'CCM', kind: 'ccm-drive', module: 'divisions', cadence: 'Live PDF' },
      { id: 'sup-pnp', label: 'PnP', kind: 'pnp-list', module: 'divisions', cadence: 'Live PNP' },
      { id: 'sup-support-monpros', label: 'Link MonPros 2026', kind: 'workspace', module: 'reporting', cadence: 'MonPros' },
    ],
  },
  {
    id: 'qad',
    name: 'QAD',
    shortName: 'QAD',
    items: [
      { id: 'qad-jobdesc', label: 'Acuan Jobdesc QAD', kind: 'workspace', module: 'activity', cadence: 'Jobdesk' },
      { id: 'qad-hasil-tapping', label: 'Hasil Tapping', kind: 'workspace', module: 'performance', cadence: 'Quality' },
      { id: 'qad-qms-pnp', label: 'QMS & PnP', kind: 'pnp-list', module: 'performance', cadence: 'Live PNP' },
      { id: 'qad-report-qad', label: 'Report QAD', kind: 'workspace', module: 'reporting', cadence: 'Monthly' },
      { id: 'qad-kalibrasi', label: 'Formulir Kalibrasi', kind: 'workspace', module: 'activity', cadence: 'Weekly' },
      { id: 'qad-risalah-rapat', label: 'Risalah Rapat', kind: 'workspace', module: 'activity', cadence: 'Weekly' },
      { id: 'qad-tindak-lanjut', label: 'Tindak Lanjut', kind: 'workspace', module: 'activity', cadence: 'Weekly' },
      { id: 'qad-improvement', label: 'Improvment', kind: 'workspace', module: 'performance', cadence: 'Quality' },
      { id: 'qad-sop', label: 'SOP', kind: 'workspace', module: 'performance', cadence: 'Quality' },
      { id: 'qad-dokumentasi-foto', label: 'Documentasi Foto', kind: 'workspace', module: 'activity', cadence: 'Monthly' },
      { id: 'qad-enhancement', label: 'Enhancment', kind: 'workspace', module: 'performance', cadence: 'Quality' },
      { id: 'qad-link-monpros', label: 'Link MonPros 2026', kind: 'workspace', module: 'reporting', cadence: 'MonPros' },
    ],
  },
];

export interface FlattenedSubmenuItem {
  division: DivisionConfig;
  item: SubmenuItem;
}

export function getAllSubmenus(): FlattenedSubmenuItem[] {
  const list: FlattenedSubmenuItem[] = [];
  for (const division of DIVISIONS_CONFIG) {
    for (const item of division.items) {
      list.push({ division, item });
    }
  }
  return list;
}

export function getSubmenusByModule(
  moduleId: Exclude<ModuleId, 'overview' | 'settings'>
): FlattenedSubmenuItem[] {
  return getAllSubmenus().filter((entry) => entry.item.module === moduleId);
}

export function findDivisionAndSubmenu(
  divisionId: DivisionId,
  submenuId: string
): { division: DivisionConfig; item: SubmenuItem } | null {
  const division = DIVISIONS_CONFIG.find((d) => d.id === divisionId);
  if (!division) return null;
  const item = division.items.find((i) => i.id === submenuId);
  if (!item) return null;
  return { division, item };
}
