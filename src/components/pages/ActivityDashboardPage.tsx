import { CalendarClock, ClipboardList, FileSpreadsheet, Layers } from 'lucide-react';
import {
  DIVISIONS_CONFIG,
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  getSubmenusByModule,
} from '../../data/divisionsConfig';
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
        <p className="text-xs font-semibold text-blue-700">
          02 · Activity Dashboard
        </p>
        <div>
          <EditableText
            as="h2"
            value={texts.moduleTitles.activity}
            onChange={onUpdateModuleTitle}
            isEditing={isEditMode}
            className="text-xl font-bold tracking-tight text-slate-900"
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
            className="text-xs text-slate-500"
            ariaLabel="Edit subjudul Activity Dashboard"
          />
        </div>
      </section>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Menu Activity</span>
            <Layers className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tersebar di {divisionFilter === 'ALL' ? '4 divisi' : 'divisi terpilih'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Aktivitas Harian (Daily)</span>
            <CalendarClock className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {dailyCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Brief, Review, Logbook, Fast Order
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Weekly, Monthly &amp; Jobdesk</span>
            <ClipboardList className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {weeklyMonthlyCount + jobdeskCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Kalibrasi, Rapat, Acuan Jobdesc
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Spreadsheet Terhubung</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {connectedCount}/{filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Siap ditempel link Google Sheets
          </p>
        </div>
      </div>

      {/* Activity Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Distribusi Ritme Aktivitas
          </h3>
          <div className="space-y-3">
            {cadenceBars.map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700">{bar.label}</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {bar.count} sub-menu
                  </span>
                </div>
                <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded"
                    style={{ width: `${Math.round((bar.count / maxCadence) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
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
              return (
                <div key={division.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {texts.divisionNames[division.id] ?? division.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {items.length} menu · {linked} terhubung
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#0f295c] rounded"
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
      />
    </div>
  );
}
