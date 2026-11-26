import {
  BarChart3,
  FileSpreadsheet,
  LayoutDashboard,
  X,
} from 'lucide-react';
import { DashboardSummary, PublicSheetSource } from '../types/kpi';

export type NavTab = 'overview' | 'parameters';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  summary: DashboardSummary;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  publicSource: PublicSheetSource | null;
}

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'parameters', label: 'Analisis Parameter', icon: BarChart3 },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  summary,
  mobileOpen,
  onCloseMobile,
  publicSource,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div>
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            KPI Agent 2026
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu navigasi"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Navigasi utama" className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-blue-600' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 space-y-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-700">Kelengkapan Data 2026</p>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            {summary.completedMonths}/{summary.totalMonths} bulan lengkap ·{' '}
            {summary.filledRows}/{summary.totalRows} entri
          </p>
          <div
            className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden mt-2"
            role="progressbar"
            aria-valuenow={summary.filledRows}
            aria-valuemin={0}
            aria-valuemax={summary.totalRows}
            aria-label="Persentase kelengkapan entri KPI 2026"
          >
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{
                width: `${
                  summary.totalRows > 0
                    ? Math.round((summary.filledRows / summary.totalRows) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
          <FileSpreadsheet
            className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${
              publicSource ? 'text-emerald-600' : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
          <span>
            {publicSource
              ? `Terhubung ke Google Sheets · ${publicSource.lastSyncedAt}`
              : 'Menghubungkan ke Google Sheets...'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
