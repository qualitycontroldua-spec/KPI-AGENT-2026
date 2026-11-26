import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  RefreshCw,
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
import {
  buildPublicSheetCsvUrl,
  fetchPublicSheetCsv,
} from '../services/googleSheets';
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
}: SubmenuWorkspaceViewProps) {
  const [urlInput, setUrlInput] = useState(savedUrl);
  const [formError, setFormError] = useState<string | null>(null);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [kpiRows, setKpiRows] = useState<RawKpiRow[] | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [activeParameter, setActiveParameter] = useState<string>('CONSUME ORDER');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  const divisionName = texts.divisionNames[division.id] ?? division.name;
  const itemLabel = texts.submenuLabels[item.id] ?? item.label;
  const defaultDescription =
    item.kind === 'kpi-division'
      ? `Hubungkan Google Spreadsheet KPI untuk divisi ${divisionName} (kolom: BULAN, PARAMETER, TARGET, PENCAPAIAN) agar grafik dan metrik tampil otomatis seperti KPI Agent 2026.`
      : `Hubungkan link Google Sheets, Google Docs, atau Google Sites untuk sub-menu ${itemLabel}.`;
  const itemDescription =
    texts.submenuDescriptions[item.id] ?? defaultDescription;

  useEffect(() => {
    setUrlInput(savedUrl);
    setFormError(null);
    setSheetError(null);
    setKpiRows(null);
    setLastSyncedAt(null);
  }, [item.id, savedUrl]);

  const isGoogleSheetUrl = useMemo(
    () => Boolean(savedUrl && buildPublicSheetCsvUrl(savedUrl)),
    [savedUrl]
  );

  useEffect(() => {
    if (!savedUrl || !isGoogleSheetUrl) {
      setKpiRows(null);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoadingSheet(true);
      setSheetError(null);
      try {
        const res = await fetchPublicSheetCsv(savedUrl);
        if (!cancelled) {
          setKpiRows(res.rows);
          setLastSyncedAt(
            new Date().toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            })
          );
        }
      } catch (err) {
        if (!cancelled) {
          setKpiRows(null);
          setSheetError(
            err instanceof Error
              ? err.message
              : 'Spreadsheet tidak berformat tabel KPI (BULAN, PARAMETER, TARGET, PENCAPAIAN) atau masih privat.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingSheet(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!isValidHttpUrl(trimmed)) {
      setFormError('Masukkan URL lengkap yang valid (diawali https://).');
      return;
    }
    setFormError(null);
    onSaveUrl(item.id, trimmed);
  };

  const handleRefreshSheet = async () => {
    if (!savedUrl || !isGoogleSheetUrl) return;
    setLoadingSheet(true);
    setSheetError(null);
    try {
      const res = await fetchPublicSheetCsv(savedUrl);
      setKpiRows(res.rows);
      setLastSyncedAt(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (err) {
      setSheetError(
        err instanceof Error ? err.message : 'Gagal memuat ulang Google Sheets.'
      );
    } finally {
      setLoadingSheet(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-1 text-xs font-medium text-blue-700">
              <span>Divisi</span>
              <EditableText
                value={divisionName}
                onChange={(v) => onUpdateDivisionName(division.id, v)}
                isEditing={isEditMode}
                className="text-xs font-medium text-blue-700"
                ariaLabel={`Edit nama divisi ${divisionName}`}
              />
            </div>
            <div>
              <EditableText
                as="h2"
                value={itemLabel}
                onChange={(v) => onUpdateSubmenuLabel(item.id, v)}
                isEditing={isEditMode}
                className="text-xl font-bold tracking-tight text-slate-900"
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
                className="text-xs text-slate-500"
                ariaLabel={`Edit deskripsi sub-menu ${itemLabel}`}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke {texts.hubBreadcrumbTitle}</span>
            </button>

            <button
              type="button"
              onClick={onOpenKpiAgent}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0f295c] text-white text-xs font-medium hover:bg-[#153675] whitespace-nowrap"
            >
              <span>Buka {texts.kpiBreadcrumbName}</span>
            </button>
          </div>
        </div>

        {/* Link Attachment Form */}
        <form onSubmit={handleSubmit} className="pt-3 border-t border-slate-100 space-y-2">
          <label
            htmlFor="submenu-link-input"
            className="block text-xs font-medium text-slate-700"
          >
            Link Google Spreadsheet / Dokumen ({itemLabel})
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="submenu-link-input"
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              className="flex-1 h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              Simpan Link
            </button>
          </div>
          {formError && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {formError}
            </p>
          )}
        </form>

        {/* Active Saved Link Bar */}
        {savedUrl && (
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0 text-slate-600">
              {isGoogleSheetUrl ? (
                <FileSpreadsheet className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              ) : (
                <Link2 className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate font-mono">{savedUrl}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isGoogleSheetUrl && (
                <button
                  type="button"
                  disabled={loadingSheet}
                  onClick={handleRefreshSheet}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingSheet ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{loadingSheet ? 'Memuat...' : 'Muat Ulang Sheets'}</span>
                </button>
              )}

              <a
                href={savedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-blue-700 font-medium hover:bg-slate-50"
              >
                <span>Buka File Asli</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setUrlInput('');
                  onRemoveUrl(item.id);
                }}
                aria-label={`Hapus link ${itemLabel}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* If saved URL is a Google Sheet matching KPI schema, render live KPI visualizations */}
      {savedUrl && isGoogleSheetUrl && sheetError && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 text-xs text-slate-600 space-y-2">
          <p className="font-semibold text-slate-900">
            Link Google Sheets tersimpan sebagai tautan langsung
          </p>
          <p>{sheetError}</p>
        </div>
      )}

      {summary && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-xs text-slate-500 font-mono tabular-nums">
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
                className="h-9 px-3 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:border-blue-600"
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
    </div>
  );
}
