import { CheckCircle2, Clock, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import {
  DivisionConfig,
  DivisionId,
  SubmenuItem,
  getSubmenusByModule,
} from '../../data/divisionsConfig';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import { DashboardSummary, MonthlyPivotRow } from '../../types/kpi';
import { EditableText } from '../EditableText';
import { SubmenuModuleGrid } from '../SubmenuModuleGrid';

interface AttendanceDashboardPageProps {
  summary: DashboardSummary;
  filteredPivot: MonthlyPivotRow[];
  divisionFilter: 'ALL' | DivisionId;
  savedLinks: Record<string, string>;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateModuleTitle: (title: string) => void;
  onUpdateModuleSubtitle: (subtitle: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
}

export function AttendanceDashboardPage({
  summary,
  filteredPivot,
  divisionFilter,
  savedLinks,
  onSelectSubmenu,
  texts,
  isEditMode,
  onUpdateModuleTitle,
  onUpdateModuleSubtitle,
  onUpdateSubmenuLabel,
}: AttendanceDashboardPageProps) {
  const attendanceStat = summary.parameterStats.find(
    (s) => s.parameter === 'KEHADIRAN'
  );
  const latenessStat = summary.parameterStats.find(
    (s) => s.parameter === 'KETERLAMBATAN'
  );

  const allAttendanceEntries = getSubmenusByModule('attendance');
  const filteredEntries =
    divisionFilter === 'ALL'
      ? allAttendanceEntries
      : allAttendanceEntries.filter((e) => e.division.id === divisionFilter);

  const connectedCount = filteredEntries.filter(({ item }) =>
    Boolean(savedLinks[item.id])
  ).length;

  const rowsToDisplay =
    filteredPivot.length > 0 ? filteredPivot : summary.monthlyPivot;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
        <p className="text-xs font-semibold text-blue-700">
          04 · Attendance &amp; Kedisiplinan
        </p>
        <div>
          <EditableText
            as="h2"
            value={texts.moduleTitles.attendance}
            onChange={onUpdateModuleTitle}
            isEditing={isEditMode}
            className="text-xl font-bold tracking-tight text-slate-900"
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
            className="text-xs text-slate-500"
            ariaLabel="Edit subjudul Attendance Dashboard"
          />
        </div>
      </section>

      {/* Live Attendance KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{texts.parameterLabels.KEHADIRAN ?? 'Kehadiran'}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {attendanceStat?.averageDisplay ?? '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Target {attendanceStat?.targetDisplay ?? '95%'} · Puncak{' '}
            {attendanceStat?.bestMonth ?? '—'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{texts.parameterLabels.KETERLAMBATAN ?? 'Keterlambatan'}</span>
            <Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {latenessStat?.averageDisplay ?? '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Batas {latenessStat?.targetDisplay ?? 'Maks 60 Mnt'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Kepatuhan Kedisiplinan</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {attendanceStat?.complianceRate !== null &&
            attendanceStat?.complianceRate !== undefined
              ? `${attendanceStat.complianceRate}%`
              : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {attendanceStat?.metCount ?? 0}/{attendanceStat?.filledCount ?? 0} bulan lulus
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Sub-Menu Absensi Terhubung</span>
            <FileSpreadsheet className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {connectedCount}/{filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Checklist, Shift, Rekap Absen, Cuti
          </p>
        </div>
      </div>

      {/* Attendance Comparison Table & Visual Bar */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Tren Kehadiran &amp; Keterlambatan Bulanan 2026 (Live Google Sheets)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Data aktual berasal langsung dari parameter Kehadiran &amp; Keterlambatan di Google Spreadsheet KPI Agent 2026.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap">Bulan</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Grafik Kehadiran</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Kehadiran</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Keterlambatan</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rowsToDisplay.map((row) => {
                const keh = row.metrics['KEHADIRAN'];
                const ket = row.metrics['KETERLAMBATAN'];
                const val = keh?.actualValue ?? null;
                const widthPct = val !== null ? Math.min(100, Math.max(4, val)) : 0;
                const bothMet =
                  keh?.status === 'met' && ket?.status === 'met';
                const anyPending =
                  !keh || keh.status === 'pending' || !ket || ket.status === 'pending';

                return (
                  <tr key={row.bulan} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {row.bulan}
                    </td>
                    <td className="py-2.5 px-4 min-w-[180px]">
                      <div className="h-3 w-full rounded bg-slate-100 overflow-hidden">
                        {val !== null && (
                          <div
                            className={`h-full rounded ${
                              keh?.status === 'missed'
                                ? 'bg-red-600'
                                : 'bg-emerald-600'
                            }`}
                            style={{ width: `${widthPct}%` }}
                          />
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      {keh?.status !== 'pending' && keh?.actualDisplay
                        ? keh.actualDisplay
                        : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      {ket?.status !== 'pending' && ket?.actualDisplay
                        ? ket.actualDisplay
                        : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-xs whitespace-nowrap">
                      {anyPending ? (
                        <span className="text-amber-700 font-medium">
                          Belum Diisi
                        </span>
                      ) : bothMet ? (
                        <span className="text-emerald-700 font-medium">
                          Disiplin Tercapai
                        </span>
                      ) : (
                        <span className="text-red-700 font-medium">
                          Perlu Evaluasi
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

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
      />
    </div>
  );
}
