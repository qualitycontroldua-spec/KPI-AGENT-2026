import { CalendarClock, ClipboardList, FileSpreadsheet, Layers } from 'lucide-react';
import {
  DIVISIONS_CONFIG,
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  getSubmenusByModule,
} from '../../data/divisionsConfig';
import { DIVISION_THEMES, MODULE_THEMES } from '../../data/moduleThemes';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import { EditableText } from '../EditableText';
import { SubmenuModuleGrid } from '../SubmenuModuleGrid';

interface ActivityDashboardPageProps {
  divisionFilter: 'ALL' | DivisionId;
  savedLinks: Record<string, string>;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateModuleTitle: (title: string) => void;
  onUpdateModuleSubtitle: (subtitle: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
  isOwnerVerified: boolean;
  onRequestOpenSheetUrl: (url: string) => void;
}

export function ActivityDashboardPage({
  divisionFilter,
  savedLinks,
  onSelectSubmenu,
  texts,
  isEditMode,
  onUpdateModuleTitle,
  onUpdateModuleSubtitle,
  onUpdateSubmenuLabel,
  isOwnerVerified,
  onRequestOpenSheetUrl,
}: ActivityDashboardPageProps) {
  const allActivityEntries = getSubmenusByModule('activity');
  const filteredEntries =
    divisionFilter === 'ALL'
      ? allActivityEntries
      : allActivityEntries.filter((e) => e.division.id === divisionFilter);

  const connectedCount = filteredEntries.filter(({ item }) =>
    Boolean(savedLinks[item.id])
  ).length;
  const dailyCount = filteredEntries.filter(
    ({ item }) => item.cadence === 'Daily'
  ).length;
  const weeklyMonthlyCount = filteredEntries.filter(
    ({ item }) => item.cadence === 'Weekly' || item.cadence === 'Monthly'
  ).length;
  const jobdeskCount = filteredEntries.filter(
    ({ item }) => item.cadence === 'Jobdesk'
  ).length;

  const cadenceBars = [
    { label: 'Daily Activity', count: dailyCount },
    { label: 'Weekly & Monthly', count: weeklyMonthlyCount },
    { label: 'Acuan Jobdesk & Workflow', count: jobdeskCount },
  ];
  const maxCadence = Math.max(1, ...cadenceBars.map((b) => b.count));

  const theme = MODULE_THEMES.activity;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section
        className={`${theme.headerSurfaceClass} border ${theme.headerBorderClass} rounded-xl p-5 flex items-start gap-3.5 shadow-2xs`}
      >
        <div
          className={`h-10 w-10 rounded-xl ${theme.iconBoxClass} flex items-center justify-center shrink-0 mt-0.5`}
        >
          <ClipboardList className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 min-w-0 flex-1">
          <p className={`text-xs font-semibold ${theme.eyebrowTextClass}`}>
            02 · Activity Dashboard
          </p>
          <div>
            <EditableText
              as="h2"
              value={texts.moduleTitles.activity}
              onChange={onUpdateModuleTitle}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              ariaLabel="Edit judul Activity Dashboard"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.moduleSubtitles.activity}
              onChange={onUpdateModuleSubtitle}
              isEditing={isEditMode}
              className="text-xs text-slate-600 dark:text-slate-300"
              ariaLabel="Edit subjudul Activity Dashboard"
            />
          </div>
        </div>
      </section>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-emerald-300 dark:hover:border-emerald-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Menu Activity</span>
            <Layers className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tersebar di {divisionFilter === 'ALL' ? '4 divisi' : 'divisi terpilih'}
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-emerald-300 dark:hover:border-emerald-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Aktivitas Harian (Daily)</span>
            <CalendarClock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {dailyCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Brief, Review, Logbook, Fast Order
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-emerald-300 dark:hover:border-emerald-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Weekly, Monthly &amp; Jobdesk</span>
            <ClipboardList className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {weeklyMonthlyCount + jobdeskCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Kalibrasi, Rapat, Acuan Jobdesc
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-emerald-300 dark:hover:border-emerald-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Spreadsheet Terhubung</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {connectedCount}/{filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Siap ditempel link Google Sheets
          </p>
        </div>
      </div>

      {/* Section Divider */}
      <div className="flex items-center gap-3 pt-1">
        <span className={`h-1.5 w-6 rounded-full ${theme.dividerAccentClass} shrink-0`} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Distribusi Aktivitas &amp; Divisi
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

      {/* Activity Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 space-y-3 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Distribusi Ritme Aktivitas
          </h3>
          <div className="space-y-3">
            {cadenceBars.map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{bar.label}</span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {bar.count} sub-menu
                  </span>
                </div>
                <div className="h-2.5 w-full rounded bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${theme.barFillClass} rounded transition-all`}
                    style={{ width: `${Math.round((bar.count / maxCadence) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 space-y-3 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Sebaran Sub-Menu Activity per Divisi
          </h3>
          <div className="space-y-3">
            {DIVISIONS_CONFIG.map((division) => {
              const items = allActivityEntries.filter(
                (e) => e.division.id === division.id
              );
              const linked = items.filter(({ item }) =>
                Boolean(savedLinks[item.id])
              ).length;
              const maxDiv = Math.max(1, allActivityEntries.length);
              const divTheme = DIVISION_THEMES[division.id];
              return (
                <div key={division.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {texts.divisionNames[division.id] ?? division.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {items.length} menu · {linked} terhubung
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full ${divTheme.barFillClass} rounded transition-all`}
                      style={{
                        width: `${Math.max(4, Math.round((items.length / maxDiv) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Section Divider */}
      <div className="flex items-center gap-3 pt-1">
        <span className="h-1.5 w-6 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Daftar Sub-Menu Activity ({filteredEntries.length})
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

      {/* Interactive Submenu Google Sheets Connector Grid */}
      <SubmenuModuleGrid
        title="Daftar Sub-Menu Activity (Siap Koneksi Google Spreadsheets)"
        subtitle="Klik Hubungkan / Buka pada salah satu kartu untuk menempelkan link Google Sheets dan menampilkan data serta grafiknya."
        entries={filteredEntries}
        savedLinks={savedLinks}
        onSelectSubmenu={onSelectSubmenu}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateSubmenuLabel={onUpdateSubmenuLabel}
        moduleId="activity"
        isOwnerVerified={isOwnerVerified}
        onRequestOpenSheetUrl={onRequestOpenSheetUrl}
      />
    </div>
  );
}
