import { AlertTriangle, ArrowRight, CalendarCheck, Clock, FileSpreadsheet, Users } from 'lucide-react';
import {
  DIVISIONS_CONFIG,
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  getSubmenusByModule,
  isLiveBuiltInSubmenu,
} from '../../data/divisionsConfig';
import { DIVISION_THEMES, MODULE_THEMES } from '../../data/moduleThemes';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import { TudinTusifDataset } from '../../services/tudinTusifParser';
import { RekapAbsenDataset } from '../../services/rekapAbsenParser';
import { EditableText } from '../EditableText';
import { SubmenuModuleGrid } from '../SubmenuModuleGrid';

interface AttendanceDashboardPageProps {
  divisionFilter: 'ALL' | DivisionId;
  savedLinks: Record<string, string>;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  onOpenTudinTusif?: () => void;
  tudinDataset?: TudinTusifDataset | null;
  onOpenRekapAbsen?: () => void;
  rekapAbsenDataset?: RekapAbsenDataset | null;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateModuleTitle: (title: string) => void;
  onUpdateModuleSubtitle: (subtitle: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
  isOwnerVerified: boolean;
  onRequestOpenSheetUrl: (url: string) => void;
}

export function AttendanceDashboardPage({
  divisionFilter,
  savedLinks,
  onSelectSubmenu,
  onOpenTudinTusif,
  tudinDataset,
  onOpenRekapAbsen,
  rekapAbsenDataset,
  texts,
  isEditMode,
  onUpdateModuleTitle,
  onUpdateModuleSubtitle,
  onUpdateSubmenuLabel,
  isOwnerVerified,
  onRequestOpenSheetUrl,
}: AttendanceDashboardPageProps) {
  const allAttendanceEntries = getSubmenusByModule('attendance');
  const filteredEntries =
    divisionFilter === 'ALL'
      ? allAttendanceEntries
      : allAttendanceEntries.filter((e) => e.division.id === divisionFilter);

  const connectedCount = filteredEntries.filter(
    ({ item }) => isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
  ).length;
  const dailyShiftCount = filteredEntries.filter(
    ({ item }) =>
      item.cadence === 'Daily' ||
      item.cadence === 'Shift' ||
      item.cadence === 'Live Shift' ||
      item.kind === 'tudin-tushift'
  ).length;
  const monthlyCutiCount = filteredEntries.filter(
    ({ item }) =>
      item.cadence === 'Monthly' ||
      item.cadence === 'Live Absen' ||
      item.cadence === 'Cuti' ||
      item.kind === 'sisa-cuti' ||
      item.kind === 'rekap-absen'
  ).length;

  const cadenceBars = [
    {
      label: 'Checklist Harian & Interval',
      count: filteredEntries.filter(({ item }) => item.cadence === 'Daily').length,
    },
    {
      label: 'Shift & Tukar Dinas (Tudin Tushift)',
      count: filteredEntries.filter(
        ({ item }) =>
          item.cadence === 'Shift' ||
          item.cadence === 'Live Shift' ||
          item.kind === 'tudin-tushift'
      ).length,
    },
    {
      label: 'Rekap Absen Bulanan QC2',
      count: filteredEntries.filter(
        ({ item }) =>
          item.cadence === 'Monthly' ||
          item.cadence === 'Live Absen' ||
          item.kind === 'rekap-absen'
      ).length,
    },
    {
      label: 'Rekap Sisa Cuti',
      count: filteredEntries.filter(
        ({ item }) => item.cadence === 'Cuti' || item.kind === 'sisa-cuti'
      ).length,
    },
  ];
  const maxBar = Math.max(1, ...cadenceBars.map((b) => b.count));

  const attendanceDivisions = DIVISIONS_CONFIG.filter((d) =>
    allAttendanceEntries.some((e) => e.division.id === d.id)
  );

  const theme = MODULE_THEMES.attendance;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section
        className={`${theme.headerSurfaceClass} border ${theme.headerBorderClass} rounded-xl p-5 flex items-start gap-3.5 shadow-2xs`}
      >
        <div
          className={`h-10 w-10 rounded-xl ${theme.iconBoxClass} flex items-center justify-center shrink-0 mt-0.5`}
        >
          <CalendarCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 min-w-0 flex-1">
          <p className={`text-xs font-semibold ${theme.eyebrowTextClass}`}>
            04 · Attendance &amp; Kedisiplinan
          </p>
          <div>
            <EditableText
              as="h2"
              value={texts.moduleTitles.attendance}
              onChange={onUpdateModuleTitle}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              ariaLabel="Edit judul Attendance Dashboard"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.moduleSubtitles.attendance}
              onChange={onUpdateModuleSubtitle}
              isEditing={isEditMode}
              className="text-xs text-slate-600 dark:text-slate-300"
              ariaLabel="Edit subjudul Attendance Dashboard"
            />
          </div>
        </div>
      </section>

      {/* Attendance Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Menu Kehadiran</span>
            <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Checklist, Shift, Rekap Absen, Cuti, Interval
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Harian &amp; Pengaturan Shift</span>
            <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {dailyShiftCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Checklist Absensi, Tudin Tushift, Interval
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Rekap Bulanan &amp; Cuti</span>
            <CalendarCheck className="h-4 w-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {monthlyCutiCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Rekap Absen QC2 &amp; Sisa Cuti
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Spreadsheet Terhubung</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {connectedCount}/{filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tudin Tushift &amp; Sisa Cuti Live
          </p>
        </div>
      </div>

      {/* Live Rekap Tudin & Tusift Banner */}
      {tudinDataset && onOpenTudinTusif && (
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                Live Folder Drive · Rekap Tudin &amp; Tusift (Jan–Nov 2026)
              </span>
              {tudinDataset.totals.uniqueViolationPersonnel > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 text-[11px] font-semibold">
                  <AlertTriangle className="h-3 w-3 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  {tudinDataset.totals.uniqueViolationPersonnel} personel melebihi batas 2x
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              {tudinDataset.totals.totalDetailSubmissions} entri pengajuan (Tudin:{' '}
              {tudinDataset.totals.totalTudinSubmissions} · Tusift:{' '}
              {tudinDataset.totals.totalTusiftSubmissions}) ·{' '}
              {tudinDataset.totals.totalViolationCases} kasus &gt; 2x bulanan
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenTudinTusif}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173a7d] dark:hover:bg-blue-500 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Buka Rekap Tudin Tushift</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Live Rekap Absen QC2 Banner */}
      {rekapAbsenDataset && onOpenRekapAbsen && (
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Live Folder Drive · Rekap Absen QC2 (Jan–Nov 2026)
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
              Realisasi HK {rekapAbsenDataset.totals.attendanceRatePct}% (
              {rekapAbsenDataset.totals.hkRealisasi.toLocaleString('id-ID')}/
              {rekapAbsenDataset.totals.hkRoster.toLocaleString('id-ID')}) ·{' '}
              {rekapAbsenDataset.totals.totalKetidakhadiran} hr tidak hadir ·{' '}
              {rekapAbsenDataset.totals.tidakHadirLogCount} log Rekap Tidak Hadir
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenRekapAbsen}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-emerald-700 dark:bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-800 dark:hover:bg-emerald-500 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Buka Rekap Absen &amp; Jadwal REAL</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Section Divider */}
      <div className="flex items-center gap-3 pt-1">
        <span className={`h-1.5 w-6 rounded-full ${theme.dividerAccentClass} shrink-0`} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Distribusi Kehadiran &amp; Kesiapan Sheets
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

      {/* Attendance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 space-y-3 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Kategori Data Kehadiran &amp; Shift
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
                    style={{
                      width: `${Math.max(4, Math.round((bar.count / maxBar) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 space-y-3 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Kesiapan Link Google Sheets per Divisi
          </h3>
          <div className="space-y-3">
            {attendanceDivisions.map((division) => {
              const items = allAttendanceEntries.filter(
                (e) => e.division.id === division.id
              );
              const linked = items.filter(
                ({ item }) =>
                  isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
              ).length;
              const pct = Math.round((linked / Math.max(1, items.length)) * 100);
              const divTheme = DIVISION_THEMES[division.id];
              return (
                <div key={division.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {texts.divisionNames[division.id] ?? division.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {linked}/{items.length} terhubung ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full ${divTheme.barFillClass} rounded transition-all`}
                      style={{ width: `${Math.max(4, pct)}%` }}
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
        <span className="h-1.5 w-6 rounded-full bg-violet-600 dark:bg-violet-400 shrink-0" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Daftar Sub-Menu Kehadiran, Shift &amp; Cuti ({filteredEntries.length})
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

      {/* Attendance Sub-menu Connectors */}
      <SubmenuModuleGrid
        title="Sub-Menu Kehadiran, Shift &amp; Cuti"
        subtitle="Tempelkan link Google Sheets untuk Checklist Absensi, Rekap Tudin Tushift, Rekap Absen QC2, Rekap Sisa Cuti, dan Interval."
        entries={filteredEntries}
        savedLinks={savedLinks}
        onSelectSubmenu={onSelectSubmenu}
        texts={texts}
        isEditMode={isEditMode}
        onUpdateSubmenuLabel={onUpdateSubmenuLabel}
        moduleId="attendance"
        isOwnerVerified={isOwnerVerified}
        onRequestOpenSheetUrl={onRequestOpenSheetUrl}
      />
    </div>
  );
}
