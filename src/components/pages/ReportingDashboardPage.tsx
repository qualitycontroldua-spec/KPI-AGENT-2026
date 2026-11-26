import { Download, FileSpreadsheet, FileText, Printer } from 'lucide-react';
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

interface ReportingDashboardPageProps {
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

export function ReportingDashboardPage({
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
}: ReportingDashboardPageProps) {
  const allReportEntries = getSubmenusByModule('reporting');
  const filteredEntries =
    divisionFilter === 'ALL'
      ? allReportEntries
      : allReportEntries.filter((e) => e.division.id === divisionFilter);

  const connectedCount = filteredEntries.filter(({ item }) =>
    Boolean(savedLinks[item.id])
  ).length;

  const rowsToExport =
    filteredPivot.length > 0 ? filteredPivot : summary.monthlyPivot;

  const handleExportSummaryCsv = () => {
    const headers = [
      'BULAN',
      texts.parameterLabels.KEHADIRAN ?? 'Kehadiran',
      texts.parameterLabels.KETERLAMBATAN ?? 'Keterlambatan',
      texts.parameterLabels['CONSUME ORDER'] ?? 'Consume Order',
      texts.parameterLabels['QM SCORE'] ?? 'QM Score',
      texts.parameterLabels.PNP ?? 'PNP',
      'TARGET TERCAPAI',
    ];

    const escapeCell = (val: string) =>
      val.includes(',') || val.includes('"')
        ? `"${val.replace(/"/g, '""')}"`
        : val;

    const csvRows = rowsToExport.map((row) => [
      row.bulan,
      row.metrics['KEHADIRAN']?.actualDisplay ?? '',
      row.metrics['KETERLAMBATAN']?.actualDisplay ?? '',
      row.metrics['CONSUME ORDER']?.actualDisplay ?? '',
      row.metrics['QM SCORE']?.actualDisplay ?? '',
      row.metrics['PNP']?.actualDisplay ?? '',
      `${row.metCount}/${row.filledCount}`,
    ]);

    const content = [
      headers.map(escapeCell).join(','),
      ...csvRows.map((r) => r.map(escapeCell).join(',')),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rekap-laporan-kpi-qc2-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-xs font-semibold text-blue-700">
            06 · Reporting &amp; Export
          </p>
          <div>
            <EditableText
              as="h2"
              value={texts.moduleTitles.reporting}
              onChange={onUpdateModuleTitle}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900"
              ariaLabel="Edit judul Reporting Dashboard"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.moduleSubtitles.reporting}
              onChange={onUpdateModuleSubtitle}
              isEditing={isEditMode}
              className="text-xs text-slate-500"
              ariaLabel="Edit subjudul Reporting Dashboard"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportSummaryCsv}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0f295c] text-white text-xs font-semibold hover:bg-[#173a7d] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </section>

      {/* Reporting Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Sub-Menu Laporan</span>
            <FileText className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Weekly, Monthly, QAD Report, MonPros
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Laporan Terhubung Sheets</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {connectedCount}/{filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Siap ditempel link laporan Google Sheets
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Rekap KPI Tersedia</span>
            <Download className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {summary.completedMonths}/{summary.totalMonths} bln
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Siap diekspor ke format CSV
          </p>
        </div>
      </div>

      {/* Live Rekap Report Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Rekapitulasi Laporan KPI 2026 (Siap Export)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Menampilkan {rowsToExport.length} periode bulan sesuai filter aktif di atas.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap">Bulan</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">
                  {texts.parameterLabels.KEHADIRAN ?? 'Kehadiran'}
                </th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">
                  {texts.parameterLabels.KETERLAMBATAN ?? 'Keterlambatan'}
                </th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">
                  {texts.parameterLabels['CONSUME ORDER'] ?? 'Consume Order'}
                </th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">
                  {texts.parameterLabels['QM SCORE'] ?? 'QM Score'}
                </th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">
                  {texts.parameterLabels.PNP ?? 'PNP'}
                </th>
                <th className="py-2.5 px-4 whitespace-nowrap">Ringkasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rowsToExport.map((row) => (
                <tr key={row.bulan} className="hover:bg-slate-50">
                  <td className="py-2 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {row.bulan}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    {row.metrics['KEHADIRAN']?.actualDisplay ?? '—'}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    {row.metrics['KETERLAMBATAN']?.actualDisplay ?? '—'}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    {row.metrics['CONSUME ORDER']?.actualDisplay ?? '—'}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    {row.metrics['QM SCORE']?.actualDisplay ?? '—'}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                    {row.metrics['PNP']?.actualDisplay ?? '—'}
                  </td>
                  <td className="py-2 px-4 text-xs whitespace-nowrap">
                    {row.filledCount > 0 ? (
                      <span className="text-emerald-700 font-medium">
                        {row.metCount}/{row.filledCount} Tercapai
                      </span>
                    ) : (
                      <span className="text-amber-700 font-medium">Belum Diisi</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reporting Sub-menus */}
      <SubmenuModuleGrid
        title="Sub-Menu Laporan (Weekly, Monthly, QAD &amp; MonPros)"
        subtitle="Klik Hubungkan / Buka untuk menempelkan Google Spreadsheet atau Google Docs laporan divisi."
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
