import { DivisionId } from '../data/divisionsConfig';
import { MonthlyPivotRow } from '../types/kpi';

export type SyncCadence = 'realtime' | '5m' | '24h';

export interface GlobalFilterState {
  period: string; // 'ALL' | 'Q1' | 'Q2' | 'Q3' | 'Q4' | MonthName
  division: 'ALL' | DivisionId;
  dateFrom: string; // 'YYYY-MM-DD'
  dateTo: string; // 'YYYY-MM-DD'
  syncCadence: SyncCadence;
}

export const DEFAULT_GLOBAL_FILTERS: GlobalFilterState = {
  period: 'ALL',
  division: 'ALL',
  dateFrom: '2026-01-01',
  dateTo: '2026-12-31',
  syncCadence: '24h',
};

const QUARTER_MONTH_INDICES: Record<string, Set<number>> = {
  Q1: new Set([0, 1, 2]),
  Q2: new Set([3, 4, 5]),
  Q3: new Set([6, 7, 8]),
  Q4: new Set([9, 10, 11]),
};

export function filterMonthlyPivot(
  monthlyPivot: MonthlyPivotRow[],
  filter: GlobalFilterState
): MonthlyPivotRow[] {
  let rows = monthlyPivot;

  if (filter.period !== 'ALL') {
    if (filter.period in QUARTER_MONTH_INDICES) {
      const allowed = QUARTER_MONTH_INDICES[filter.period];
      rows = rows.filter((r) => allowed.has(r.monthIndex));
    } else {
      rows = rows.filter((r) => r.bulan === filter.period);
    }
  }

  // Apply YYYY-MM-DD range against month index if narrowed within 2026
  const startMonth =
    filter.dateFrom && filter.dateFrom.startsWith('2026-')
      ? Number(filter.dateFrom.slice(5, 7)) - 1
      : 0;
  const endMonth =
    filter.dateTo && filter.dateTo.startsWith('2026-')
      ? Number(filter.dateTo.slice(5, 7)) - 1
      : 11;

  if (
    Number.isFinite(startMonth) &&
    Number.isFinite(endMonth) &&
    (startMonth > 0 || endMonth < 11)
  ) {
    rows = rows.filter(
      (r) => r.monthIndex >= startMonth && r.monthIndex <= endMonth
    );
  }

  return rows;
}
