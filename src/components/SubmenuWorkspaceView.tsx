import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Lock,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  DivisionConfig,
  DivisionId,
  SubmenuItem,
} from '../data/divisionsConfig';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { RawKpiRow } from '../types/kpi';
import { buildDashboardSummary } from '../utils/kpiParser';
import { maskSpreadsheetUrl } from '../utils/urlMasking';
import {
  buildPublicSheetCsvUrl,
  fetchPublicSheetCsv,
} from '../services/googleSheets';
import {
  GenericSheetDataset,
  fetchGenericPublicSheetCsv,
} from '../services/genericSheetParser';
import { EditableText } from './EditableText';
import { KpiSummaryStrip } from './KpiSummaryStrip';
import { TrendChartCard } from './TrendChartCard';
import { MonthlyMatrixTable } from './MonthlyMatrixTable';

interface SubmenuWorkspaceViewProps {
  division: DivisionConfig;
  item: SubmenuItem;
  savedUrl: string;
  onSaveUrl: (submenuId: string, url: string) => void;
  onRemoveUrl: (submenuId: string) => void;
  onBackToHub: () => void;
  onOpenKpiAgent: () => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateDivisionName: (divisionId: DivisionId, name: string) => void;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
  onUpdateSubmenuDescription: (submenuId: string, description: string) => void;
  onUpdateParameterLabel: (parameterKey: string, label: string) => void;
  isOwnerVerified: boolean;
  onRequireOwner: (reason: string, action: () => void) => void;
  onRequestOpenSheetUrl: (url: string) => void;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function SubmenuWorkspaceView({
  division,
  item,
  savedUrl,
  onSaveUrl,
  onRemoveUrl,
  onBackToHub,
  onOpenKpiAgent,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateDivisionName,
  onUpdateSubmenuLabel,
  onUpdateSubmenuDescription,
  onUpdateParameterLabel,
  isOwnerVerified,
  onRequireOwner,
  onRequestOpenSheetUrl,
}: SubmenuWorkspaceViewProps) {
  const [urlInput, setUrlInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [kpiRows, setKpiRows] = useState<RawKpiRow[] | null>(null);
  const [genericDataset, setGenericDataset] =
    useState<GenericSheetDataset | null>(null);
  const [tableSearch, setTableSearch] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [activeParameter, setActiveParameter] = useState<string>('CONSUME ORDER');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  const divisionName = texts.divisionNames[division.id] ?? division.name;
  const itemLabel = texts.submenuLabels[item.id] ?? item.label;
  const defaultDescription =
    item.kind === 'kpi-division'
      ? `Hubungkan Google Spreadsheet KPI untuk divisi ${divisionName} (kolom: BULAN, PARAMETER, TARGET, PENCAPAIAN) agar grafik dan metrik tampil otomatis.`
      : `Tempel link Google Spreadsheet untuk ${itemLabel} (${divisionName}). Data tabel dan ringkasan grafik akan dimuat langsung tanpa mengubah struktur sheet Anda.`;
  const itemDescription =
    texts.submenuDescriptions[item.id] ?? defaultDescription;

  useEffect(() => {
    setUrlInput('');
    setFormError(null);
    setSheetError(null);
    setKpiRows(null);
    setGenericDataset(null);
    setTableSearch('');
    setLastSyncedAt(null);
  }, [item.id, savedUrl]);

  const isGoogleSheetUrl = useMemo(
    () => Boolean(savedUrl && buildPublicSheetCsvUrl(savedUrl)),
    [savedUrl]
  );

  const loadSheetData = async (targetUrl: string, signal?: { cancelled: boolean }) => {
    setLoadingSheet(true);
    setSheetError(null);
    try {
      const kpiRes = await fetchPublicSheetCsv(targetUrl);
      if (!signal?.cancelled) {
        setKpiRows(kpiRes.rows);
        setGenericDataset(null);
        setLastSyncedAt(
          new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          })
        );
      }
    } catch {
      // Fallback: parse any public Google Sheet table as dynamic analytical dataset
      try {
        const genericRes = await fetchGenericPublicSheetCsv(targetUrl);
        if (!signal?.cancelled) {
          setKpiRows(null);
          setGenericDataset(genericRes.dataset);
          setLastSyncedAt(
            new Date().toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            })
          );
        }
      } catch (err) {
        if (!signal?.cancelled) {
          setKpiRows(null);
          setGenericDataset(null);
          setSheetError(
            err instanceof Error
              ? err.message
              : 'Spreadsheet masih privat atau tidak dapat dimuat.'
          );
        }
      }
    } finally {
      if (!signal?.cancelled) {
        setLoadingSheet(false);
      }
    }
  };

  useEffect(() => {
    if (!savedUrl || !isGoogleSheetUrl) {
      setKpiRows(null);
      setGenericDataset(null);
      return;
    }

    const signal = { cancelled: false };
    loadSheetData(savedUrl, signal);
    return () => {
      signal.cancelled = true;
    };
  }, [savedUrl, isGoogleSheetUrl]);

  const summary = useMemo(
    () => (kpiRows ? buildDashboardSummary(kpiRows) : null),
    [kpiRows]
  );

  const selectedMonthRow = useMemo(() => {
    if (!summary || selectedMonth === 'ALL') return null;
    return summary.monthlyPivot.find((m) => m.bulan === selectedMonth) ?? null;
  }, [summary, selectedMonth]);

  const filteredGenericRows = useMemo(() => {
    if (!genericDataset) return [];
    const q = tableSearch.trim().toLowerCase();
    if (!q) return genericDataset.rows;
    return genericDataset.rows.filter((row) =>
      row.some((cell) => cell.toLowerCase().includes(q))
    );
  }, [genericDataset, tableSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!isValidHttpUrl(trimmed)) {
      setFormError('Masukkan URL lengkap yang valid (diawali https://).');
      return;
    }
    setFormError(null);
    onRequireOwner(
      'Penyimpanan tautan Google Spreadsheet hanya dapat dilakukan oleh admin / pemilik dashboard.',
      () => {
        onSaveUrl(item.id, trimmed);
        setUrlInput('');
      }
    );
  };

  const handleExportGenericCsv = () => {
    if (!genericDataset) return;
    onRequireOwner(
      'Export CSV hanya dapat dilakukan oleh admin / pemilik email dashboard.',
      () => {
        const escapeCell = (val: string) =>
          val.includes(',') || val.includes('"') || val.includes('\n')
            ? `"${val.replace(/"/g, '""')}"`
            : val;
        const csvContent = [
          genericDataset.headers.map(escapeCell).join(','),
          ...filteredGenericRows.map((row) => row.map(escapeCell).join(',')),
        ].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${item.id}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400">
              <span>Divisi</span>
              <EditableText
                value={divisionName}
                onChange={(v) => onUpdateDivisionName(division.id, v)}
                isEditing={isEditMode}
                className="text-xs font-medium text-blue-700 dark:text-blue-400"
                ariaLabel={`Edit nama divisi ${divisionName}`}
              />
              <span aria-hidden="true">·</span>
              <span className="text-slate-500 dark:text-slate-400">{item.cadence}</span>
            </div>
            <div>
              <EditableText
                as="h2"
                value={itemLabel}
                onChange={(v) => onUpdateSubmenuLabel(item.id, v)}
                isEditing={isEditMode}
                className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
                ariaLabel={`Edit judul sub-menu ${itemLabel}`}
              />
            </div>
            <div>
              <EditableText
                as="p"
                multiline
                value={itemDescription}
                onChange={(v) => onUpdateSubmenuDescription(item.id, v)}
                isEditing={isEditMode}
                className="text-xs text-slate-500 dark:text-slate-400"
                ariaLabel={`Edit deskripsi sub-menu ${itemLabel}`}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke {texts.hubBreadcrumbTitle}</span>
            </button>

            <button
              type="button"
              onClick={onOpenKpiAgent}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#153675] dark:hover:bg-blue-500 whitespace-nowrap"
            >
              <span>Ke {texts.performanceKpiDropdownLabel}</span>
            </button>
          </div>
        </div>

        {/* Link Attachment Form */}
        <form onSubmit={handleSubmit} className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <label
            htmlFor="submenu-link-input"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Link Google Spreadsheet / Dokumen ({itemLabel})
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="submenu-link-input"
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={
                savedUrl
                  ? 'URL tersimpan terlindungi (masukkan URL baru untuk mengganti)'
                  : 'https://docs.google.com/spreadsheets/d/...'
              }
              className="flex-1 h-10 px-3 text-sm bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              {!isOwnerVerified && (
                <Lock className="h-3 w-3 text-blue-100" aria-hidden="true" />
              )}
              <span>Simpan Link</span>
            </button>
          </div>
          {formError && (
            <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
              {formError}
            </p>
          )}
        </form>

        {/* Active Saved Link Bar (masked so URL cannot be copied) */}
        {savedUrl && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0 text-slate-600 dark:text-slate-300 select-none">
              {isGoogleSheetUrl ? (
                <FileSpreadsheet className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <Link2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate font-mono select-none">
                {maskSpreadsheetUrl(savedUrl)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isGoogleSheetUrl && (
                <button
                  type="button"
                  disabled={loadingSheet}
                  onClick={() => loadSheetData(savedUrl)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingSheet ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{loadingSheet ? 'Memuat...' : 'Muat Ulang Sheets'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onRequestOpenSheetUrl(savedUrl)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-blue-700 dark:text-blue-400 font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                {!isOwnerVerified && (
                  <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                )}
                <span>Buka File Asli</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onRequireOwner(
                    'Penghapusan tautan Google Spreadsheet hanya dapat dilakukan oleh admin / pemilik dashboard.',
                    () => {
                      setUrlInput('');
                      onRemoveUrl(item.id);
                    }
                  )
                }
                aria-label={`Hapus link ${itemLabel}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Error banner if private or unreadable */}
      {savedUrl && isGoogleSheetUrl && sheetError && (
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs text-xs text-slate-600 dark:text-slate-300 space-y-2">
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            Link Google Sheets tersimpan sebagai tautan langsung
          </p>
          <p>{sheetError}</p>
        </div>
      )}

      {/* KPI-formatted Google Sheet visualization */}
      {summary && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {summary.overallComplianceRate !== null
                ? `${summary.overallComplianceRate}% tingkat kepatuhan (${summary.metRows}/${summary.filledRows} target tercapai)`
                : 'Belum ada data terisi'}{' '}
              {lastSyncedAt ? `· Live Google Sheets (${lastSyncedAt})` : ''}
            </p>
            <div>
              <label htmlFor="division-kpi-month-filter" className="sr-only">
                Filter bulan KPI divisi
              </label>
              <select
                id="division-kpi-month-filter"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="h-9 px-3 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg bg-white/85 dark:bg-slate-900/90 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                <option value="ALL">Semua Bulan</option>
                {summary.monthlyPivot.map((m) => (
                  <option key={m.bulan} value={m.bulan}>
                    {m.bulan}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <KpiSummaryStrip
            parameterStats={summary.parameterStats}
            selectedMonthRow={selectedMonthRow}
            activeParameter={activeParameter}
            onSelectParameter={setActiveParameter}
            parameterLabels={texts.parameterLabels}
            isEditMode={isEditMode}
            onUpdateParameterLabel={onUpdateParameterLabel}
          />

          <TrendChartCard
            monthlyPivot={summary.monthlyPivot}
            parameterStats={summary.parameterStats}
            activeParameter={activeParameter}
            onSelectParameter={setActiveParameter}
            selectedMonth={selectedMonth}
            onSelectMonth={setSelectedMonth}
            texts={texts}
            isEditMode={isEditMode}
            onUpdateText={onUpdateText}
            onUpdateParameterLabel={onUpdateParameterLabel}
          />

          <MonthlyMatrixTable
            monthlyPivot={summary.monthlyPivot}
            selectedMonth={selectedMonth}
            onSelectMonth={setSelectedMonth}
            texts={texts}
            isEditMode={isEditMode}
            onUpdateText={onUpdateText}
            onUpdateParameterLabel={onUpdateParameterLabel}
          />
        </>
      )}

      {/* Generic Tabular Google Sheet Visualization (for Activity, Attendance, SDM, Reporting sheets) */}
      {genericDataset && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Baris Data</p>
              <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {genericDataset.rows.length}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {genericDataset.headers.length} kolom aktif
                {lastSyncedAt ? ` · Sync ${lastSyncedAt}` : ''}
              </p>
            </div>

            {genericDataset.numericSummaries.slice(0, 3).map((numStat) => (
              <div
                key={numStat.header}
                className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-4 shadow-2xs"
              >
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  Rata-rata {numStat.header}
                </p>
                <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {Number.isInteger(numStat.average)
                    ? numStat.average
                    : numStat.average.toFixed(2)}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Min {numStat.min} · Max {numStat.max}
                </p>
              </div>
            ))}
          </div>

          {genericDataset.categoryBreakdown.length > 0 && (
            <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Distribusi berdasarkan {genericDataset.categoryColumnHeader}
              </h3>
              <div className="space-y-2.5">
                {genericDataset.categoryBreakdown.map((entry) => {
                  const maxCount = genericDataset.categoryBreakdown[0].count || 1;
                  const pct = Math.round((entry.count / maxCount) * 100);
                  return (
                    <div key={entry.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {entry.label}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {entry.count} baris
                        </span>
                      </div>
                      <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Data Live Google Spreadsheet
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                  Menampilkan {filteredGenericRows.length} dari{' '}
                  {genericDataset.rows.length} baris
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Cari baris..."
                    className="h-8 pl-8 pr-3 text-xs border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExportGenericCsv}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  {!isOwnerVerified && (
                    <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                  )}
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[460px]">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
                  <tr className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {genericDataset.headers.map((h, idx) => (
                      <th key={idx} className="py-2.5 px-4 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-300">
                  {filteredGenericRows.slice(0, 200).map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="py-2 px-4 whitespace-nowrap">
                          {cell || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
