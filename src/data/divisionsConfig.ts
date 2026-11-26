export type DivisionId = 'supervisor' | 'team-leader' | 'support' | 'qad';

export type SubmenuKind = 'kpi-agent' | 'kpi-division' | 'workspace';

export interface SubmenuItem {
  id: string;
  label: string;
  kind: SubmenuKind;
}

export interface DivisionConfig {
  id: DivisionId;
  name: string;
  items: SubmenuItem[];
}

export const DIVISIONS_CONFIG: DivisionConfig[] = [
  {
    id: 'supervisor',
    name: 'Supervisor',
    items: [
      { id: 'sup-jobdesc', label: 'Acuan Jobdesc Supervisor', kind: 'workspace' },
      { id: 'sup-report-weekly', label: 'Report Weekly', kind: 'workspace' },
      { id: 'sup-report-monthly', label: 'Report Monthly', kind: 'workspace' },
      { id: 'sup-kpi-2026', label: 'KPI 2026', kind: 'kpi-division' },
      { id: 'sup-performance-2026', label: 'Performance 2026', kind: 'workspace' },
      { id: 'sup-framework', label: 'FrameWork', kind: 'workspace' },
      { id: 'sup-improvement-proker', label: 'Improvement Proker QC2', kind: 'workspace' },
      { id: 'sup-link-monpros', label: 'Link MonPros 2026', kind: 'workspace' },
    ],
  },
  {
    id: 'team-leader',
    name: 'Team Leader',
    items: [
      { id: 'tl-jobdesc', label: 'Acuan Jobdesc Team Leader', kind: 'workspace' },
      { id: 'tl-checklist-absensi', label: 'Checklist Absensi', kind: 'workspace' },
      { id: 'tl-brief-activity', label: 'Brief Activity', kind: 'workspace' },
      { id: 'tl-review-activity', label: 'Review Activity', kind: 'workspace' },
      { id: 'tl-pembinaan-performance', label: 'Pembinaan Performance', kind: 'workspace' },
      { id: 'tl-logbook-kendala', label: 'Loog Book Kendala', kind: 'workspace' },
      { id: 'tl-performance-2026', label: 'Performance 2026', kind: 'workspace' },
      { id: 'tl-kpi-agent-2026', label: 'KPI Agent 2026', kind: 'kpi-agent' },
      { id: 'tl-pnp', label: 'PnP', kind: 'workspace' },
      { id: 'tl-qms', label: 'QMS', kind: 'workspace' },
      { id: 'tl-training-leadership', label: 'Training Leadership', kind: 'workspace' },
      { id: 'tl-workflow-agent', label: 'Workflow Agent & Penanganan kendala', kind: 'workspace' },
      { id: 'tl-link-monpros', label: 'Link MonPros 2026', kind: 'workspace' },
      { id: 'tl-data-fast-order', label: 'Data Fast Order', kind: 'workspace' },
    ],
  },
  {
    id: 'support',
    name: 'Support',
    items: [
      { id: 'sup-tudin-tushift', label: 'Rekap Tudin Tushift', kind: 'workspace' },
      { id: 'sup-rekap-absen', label: 'Rekap Absen QC2', kind: 'workspace' },
      { id: 'sup-sisa-cuti', label: 'Rekap Sisa Cuti', kind: 'workspace' },
      { id: 'sup-evidence-sdm', label: 'Evidence Report SDM', kind: 'workspace' },
      { id: 'sup-kelengkapan-sdm', label: 'Kelengkapan data sdm qc2', kind: 'workspace' },
      { id: 'sup-performance-monthly', label: 'Performance Monthly', kind: 'workspace' },
      { id: 'sup-support-kpi-2026', label: 'KPI 2026', kind: 'kpi-division' },
      { id: 'sup-interval', label: 'Interval', kind: 'workspace' },
      { id: 'sup-report-weekly-monthly', label: 'Report Weekly & Monthly', kind: 'workspace' },
      { id: 'sup-ccm', label: 'CCM', kind: 'workspace' },
      { id: 'sup-pnp', label: 'PnP', kind: 'workspace' },
      { id: 'sup-support-monpros', label: 'Link MonPros 2026', kind: 'workspace' },
    ],
  },
  {
    id: 'qad',
    name: 'QAD',
    items: [
      { id: 'qad-jobdesc', label: 'Acuan Jobdesc QAD', kind: 'workspace' },
      { id: 'qad-hasil-tapping', label: 'Hasil Tapping', kind: 'workspace' },
      { id: 'qad-qms-pnp', label: 'QMS & PnP', kind: 'workspace' },
      { id: 'qad-report-qad', label: 'Report QAD', kind: 'workspace' },
      { id: 'qad-kalibrasi', label: 'Formulir Kalibrasi', kind: 'workspace' },
      { id: 'qad-risalah-rapat', label: 'Risalah Rapat', kind: 'workspace' },
      { id: 'qad-tindak-lanjut', label: 'Tindak Lanjut', kind: 'workspace' },
      { id: 'qad-improvement', label: 'Improvment', kind: 'workspace' },
      { id: 'qad-sop', label: 'SOP', kind: 'workspace' },
      { id: 'qad-dokumentasi-foto', label: 'Documentasi Foto', kind: 'workspace' },
      { id: 'qad-enhancement', label: 'Enhancment', kind: 'workspace' },
      { id: 'qad-link-monpros', label: 'Link MonPros 2026', kind: 'workspace' },
    ],
  },
];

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
