export const MONTHS_ORDER = [
  'JANUARI',
  'FEBRUARI',
  'MARET',
  'APRIL',
  'MEI',
  'JUNI',
  'JULI',
  'AGUSTUS',
  'SEPTEMBER',
  'OKTOBER',
  'NOVEMBER',
  'DESEMBER',
] as const;

export type MonthName = (typeof MONTHS_ORDER)[number] | string;

export const PARAMETERS_ORDER = [
  'KEHADIRAN',
  'KETERLAMBATAN',
  'CONSUME ORDER',
  'QM SCORE',
  'PNP',
] as const;

export type ParameterName = (typeof PARAMETERS_ORDER)[number] | string;

export type AttainmentStatus = 'met' | 'missed' | 'pending';

export type ComparisonMode = 'min' | 'max';

export interface RawKpiRow {
  id: string;
  bulan: MonthName;
  parameter: ParameterName;
  targetRaw: string;
  pencapaianRaw: string;
}

export interface PublicSheetSource {
  originalInput: string;
  csvUrl: string;
  lastSyncedAt: string;
}

export interface EvaluatedKpiRow extends RawKpiRow {
  monthIndex: number;
  targetValue: number | null;
  targetDisplay: string;
  actualValue: number | null;
  actualDisplay: string;
  unit: '%' | 'Mnt' | '/ Day' | 'Pts';
  comparisonMode: ComparisonMode;
  status: AttainmentStatus;
  deltaValue: number | null;
  deltaDisplay: string;
  attainmentRatio: number | null;
}

export interface ParameterStats {
  parameter: ParameterName;
  label: string;
  unit: '%' | 'Mnt' | '/ Day' | 'Pts';
  comparisonMode: ComparisonMode;
  targetValue: number;
  targetDisplay: string;
  filledCount: number;
  totalCount: number;
  metCount: number;
  missedCount: number;
  pendingCount: number;
  average: number | null;
  averageDisplay: string;
  min: number | null;
  max: number | null;
  bestMonth: string | null;
  lowestMonth: string | null;
  complianceRate: number | null;
}

export interface MonthlyPivotRow {
  bulan: MonthName;
  monthIndex: number;
  shortLabel: string;
  filledCount: number;
  metCount: number;
  missedCount: number;
  pendingCount: number;
  status: 'complete' | 'partial' | 'pending';
  metrics: Record<string, EvaluatedKpiRow | undefined>;
}

export interface DashboardSummary {
  totalRows: number;
  filledRows: number;
  metRows: number;
  missedRows: number;
  pendingRows: number;
  completedMonths: number;
  totalMonths: number;
  overallComplianceRate: number | null;
  parameterStats: ParameterStats[];
  monthlyPivot: MonthlyPivotRow[];
}
