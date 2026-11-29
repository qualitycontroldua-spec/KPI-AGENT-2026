import { Download, FileSpreadsheet, FileText, Lock, Printer } from 'lucide-react';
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

interface ReportingDashboardPageProps {
  divisionFilter: 'ALL' | DivisionId;
  savedLinks: Record<string, string>;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateModuleTitle: (title: string) => void;
  onUpdateModuleSubtitle: (subtitle: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
  isOwnerVerified: boolean;
  onRequireOwner: (reason: string, action: () => void) => void;
  onRequestOpenSheetUrl: (url: string) => void;
}

export function ReportingDashboardPage({
  divisionFilter,
  savedLinks,
  onSelectSubmenu,
  texts,
  isEditMode,
  onUpdateModuleTitle,
  onUpdateModuleSubtitle,
  onUpdateSubmenuLabel,
  isOwnerVerified,
  onRequireOwner,
  onRequestOpenSheetUrl,
}: ReportingDashboardPageProps) {
  const allReportEntries = getSubmenusByModule('reporting');
  const filteredEntries =
    divisionFilter === 'ALL'
      ? allReportEntries
      : allReportEntries.filter((e) => e.division.id === divisionFilter);

  const connectedCount = filteredEntries.filter(({ item }) =>
    Boolean(savedLinks[item.id])
  ).length;
  const monProsCount = filteredEntries.filter(
    ({ item }) => item.cadence === 'MonPros'
  ).length;
  const periodicCount = filteredEntries.length - monProsCount;

  const cadenceDistribution = [
    {
      label: 'Weekly & Monthly Reports',
      count: periodicCount,
    },
    {
      label: 'Link MonPros 2026 (4 Divisi)',
      count: monProsCount,
    },
  ];
  const maxBar = Math.max(1, ...cadenceDistribution.map((b) => b.count));

  const executeExportReportingIndexCsv = () => {
    const headers = ['DIVISI', 'SUB_MENU', 'KATEGORI', 'STATUS_SHEETS', 'URL'];
    const escapeCell = (val: string) =>
      val.includes(',') || val.includes('"')
        ? `"${val.replace(/"/g, '""')}"`
        : val;

    const csvRows = filteredEntries.map(({ division, item }) => {
      const divName = texts.divisionNames[division.id] ?? division.name;
      const label = texts.submenuLabels[item.id] ?? item.label;
      const url = savedLinks[item.id] ?? '';
      return [
        divName,
        label,
        item.cadence,
        url ? 'Terhubung' : 'Belum Terhubung',
        url,
      ];
    });

    const content = [
      headers.map(escapeCell).join(','),
      ...csvRows.map((r) => r.map(escapeCell).join(',')),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'daftar-laporan-qc2-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportReportingIndexCsv = () => {
    onRequireOwner(
      'Export CSV daftar laporan hanya dapat dilakukan oleh pemilik / admin dashboard.',
      executeExportReportingIndexCsv
    );
  };

  const theme = MODULE_THEMES.reporting;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section
        className={`${theme.headerSurfaceClass} border ${theme.headerBorderClass} rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-2xs`}
      >
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div
            className={`h-10 w-10 rounded-xl ${theme.iconBoxClass} flex items-center justify-center shrink-0 mt-0.5`}
          >
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <p className={`text-xs font-semibold ${theme.eyebrowTextClass}`}>
              06 · Reporting &amp; Export
            </p>
            <div>
              <EditableText
                as="h2"
                value={texts.moduleTitles.reporting}
                onChange={onUpdateModuleTitle}
                isEditing={isEditMode}
                className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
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
                className="text-xs text-slate-600 dark:text-slate-300"
                ariaLabel="Edit subjudul Reporting Dashboard"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportReportingIndexCsv}
            className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg ${theme.primaryButtonClass} text-xs font-semibold whitespace-nowrap transition-colors`}
          >
            {isOwnerVerified ? (
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Export Daftar CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-sky-200 dark:border-sky-500/40 bg-white/85 dark:bg-slate-800 text-xs font-medium text-sky-900 dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-slate-700 whitespace-nowrap transition-colors"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </section>

      {/* Reporting Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-sky-300 dark:hover:border-sky-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Sub-Menu Laporan</span>
            <FileText className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Weekly, Monthly, QAD Report, MonPros
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-sky-300 dark:hover:border-sky-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Laporan Terhubung Sheets</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {connectedCount}/{filteredEntries.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Siap ditempel link laporan Google Sheets
          </p>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 hover:border-sky-300 dark:hover:border-sky-500/50 hover:shadow-sm transition-all shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Link MonPros 2026</span>
            <Download className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {monProsCount} divisi
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Supervisor, Team Leader, Support, QAD
          </p>
        </div>
      </div>

      {/* Section Divider */}
      <div className="flex items-center gap-3 pt-1">
        <span className={`h-1.5 w-6 rounded-full ${theme.dividerAccentClass} shrink-0`} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Distribusi Laporan &amp; Daftar Sumber
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

      {/* Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 space-y-3 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Distribusi Jenis Laporan QC2
          </h3>
          <div className="space-y-3">
            {cadenceDistribution.map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{bar.label}</span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {bar.count} laporan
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
            Cakupan Laporan per Divisi
          </h3>
          <div className="space-y-3">
            {DIVISIONS_CONFIG.map((division) => {
              const items = allReportEntries.filter(
                (e) => e.division.id === division.id
              );
              const linked = items.filter(({ item }) =>
                Boolean(savedLinks[item.id])
              ).length;
              const maxDiv = Math.max(1, allReportEntries.length);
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

      {/* Live Reporting Registry Table */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Daftar Sumber Laporan 4 Divisi
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Menampilkan {filteredEntries.length} sub-menu laporan sesuai filter divisi aktif.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-4 whitespace-nowrap">Divisi</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Sub-Menu Laporan</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Periode</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Status Koneksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50 text-sm">
              {filteredEntries.map(({ division, item }) => {
                const divName = texts.divisionNames[division.id] ?? division.name;
                const label = texts.submenuLabels[item.id] ?? item.label;
                const isLinked = Boolean(savedLinks[item.id]);
                return (
                  <tr key={item.id} className="hover:bg-sky-50/40 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-2.5 px-4 font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {divName}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {label}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {item.cadence}
                    </td>
                    <td className="py-2.5 px-4 text-xs whitespace-nowrap">
                      {isLinked ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          Terhubung Sheets
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">Belum ada link</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section Divider */}
      <div className="flex items-center gap-3 pt-1">
        <span className="h-1.5 w-6 rounded-full bg-cyan-600 dark:bg-cyan-400 shrink-0" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Konektor Sub-Menu Laporan ({filteredEntries.length})
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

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
        moduleId="reporting"
        isOwnerVerified={isOwnerVerified}
        onRequestOpenSheetUrl={onRequestOpenSheetUrl}
      />
    </div>
  );
}
