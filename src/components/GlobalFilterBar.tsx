import { Calendar, Filter, RotateCcw } from 'lucide-react';
import { DIVISIONS_CONFIG, DivisionId } from '../data/divisionsConfig';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { MONTHS_ORDER } from '../types/kpi';
import {
  DEFAULT_GLOBAL_FILTERS,
  GlobalFilterState,
  SyncCadence,
} from '../utils/globalFilterUtils';

interface GlobalFilterBarProps {
  filters: GlobalFilterState;
  onChangeFilters: (next: GlobalFilterState) => void;
  texts: DashboardTextConfig;
  lastSyncedAt: string | null;
}

export function GlobalFilterBar({
  filters,
  onChangeFilters,
  texts,
  lastSyncedAt,
}: GlobalFilterBarProps) {
  const isModified =
    filters.period !== DEFAULT_GLOBAL_FILTERS.period ||
    filters.division !== DEFAULT_GLOBAL_FILTERS.division ||
    filters.dateFrom !== DEFAULT_GLOBAL_FILTERS.dateFrom ||
    filters.dateTo !== DEFAULT_GLOBAL_FILTERS.dateTo;

  return (
    <section
      aria-label="Filter global dashboard analitik"
      className={`rounded-xl px-4 py-3 border backdrop-blur-md flex flex-col xl:flex-row xl:items-center justify-between gap-3 transition-colors ${
        isModified
          ? 'bg-blue-50/75 border-blue-200/90 dark:bg-blue-950/45 dark:border-blue-500/40 shadow-2xs'
          : 'bg-white/74 border-white/75 dark:bg-slate-900/72 dark:border-slate-700/60 shadow-2xs'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 mr-1 px-2 py-1 rounded-md bg-slate-200/70 dark:bg-slate-800/80">
          <Filter className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Filter</span>
        </div>

        {/* Periode */}
        <div className="flex items-center gap-1.5">
          <label
            htmlFor="global-filter-period"
            className="text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap"
          >
            Periode
          </label>
          <select
            id="global-filter-period"
            value={filters.period}
            onChange={(e) =>
              onChangeFilters({ ...filters, period: e.target.value })
            }
            className="h-8 px-2.5 text-xs font-medium border border-slate-200/90 dark:border-slate-700 rounded-md bg-white/80 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
          >
            <option value="ALL">Semua Bulan (2026)</option>
            <option value="Q1">Q1 (Jan – Mar)</option>
            <option value="Q2">Q2 (Apr – Jun)</option>
            <option value="Q3">Q3 (Jul – Sep)</option>
            <option value="Q4">Q4 (Okt – Des)</option>
            {MONTHS_ORDER.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
          </select>
        </div>

        {/* Divisi */}
        <div className="flex items-center gap-1.5">
          <label
            htmlFor="global-filter-division"
            className="text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap"
          >
            Divisi
          </label>
          <select
            id="global-filter-division"
            value={filters.division}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                division: e.target.value as 'ALL' | DivisionId,
              })
            }
            className="h-8 px-2.5 text-xs font-medium border border-slate-200/90 dark:border-slate-700 rounded-md bg-white/80 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
          >
            <option value="ALL">Semua Divisi</option>
            {DIVISIONS_CONFIG.map((division) => (
              <option key={division.id} value={division.id}>
                {texts.divisionNames[division.id] ?? division.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Calendar
            className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 hidden sm:inline"
            aria-hidden="true"
          />
          <label htmlFor="global-filter-date-from" className="sr-only">
            Tanggal mulai
          </label>
          <input
            id="global-filter-date-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) =>
              onChangeFilters({ ...filters, dateFrom: e.target.value })
            }
            className="h-8 px-2 text-xs font-mono border border-slate-200/90 dark:border-slate-700 rounded-md bg-white/80 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
          />
          <span className="text-xs text-slate-400 dark:text-slate-500">–</span>
          <label htmlFor="global-filter-date-to" className="sr-only">
            Tanggal selesai
          </label>
          <input
            id="global-filter-date-to"
            type="date"
            value={filters.dateTo}
            onChange={(e) =>
              onChangeFilters({ ...filters, dateTo: e.target.value })
            }
            className="h-8 px-2 text-xs font-mono border border-slate-200/90 dark:border-slate-700 rounded-md bg-white/80 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
          />
        </div>

        {isModified && (
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                ...DEFAULT_GLOBAL_FILTERS,
                syncCadence: filters.syncCadence,
              })
            }
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 xl:justify-end">
        <label htmlFor="global-sync-cadence" className="whitespace-nowrap">
          Pembaruan:
        </label>
        <select
          id="global-sync-cadence"
          value={filters.syncCadence}
          onChange={(e) =>
            onChangeFilters({
              ...filters,
              syncCadence: e.target.value as SyncCadence,
            })
          }
          className="h-8 px-2 text-xs font-medium border border-slate-200/90 dark:border-slate-700 rounded-md bg-white/80 dark:bg-slate-800/90 text-slate-700 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
        >
          <option value="realtime">Real-time (Fokus Tab)</option>
          <option value="5m">Auto tiap 5 Menit</option>
          <option value="24h">Terjadwal 24 Jam</option>
        </select>
        {lastSyncedAt && (
          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Sync {lastSyncedAt}
          </span>
        )}
      </div>
    </section>
  );
}
