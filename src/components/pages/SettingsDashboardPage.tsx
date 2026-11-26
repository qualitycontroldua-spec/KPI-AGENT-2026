import { useMemo, useState } from 'react';
import {
  Check,
  Database,
  ExternalLink,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  DIVISIONS_CONFIG,
  DivisionId,
  getAllSubmenus,
} from '../../data/divisionsConfig';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import { DEFAULT_PUBLIC_SHEET_URL } from '../../services/googleSheets';
import { DashboardSummary } from '../../types/kpi';
import { GlobalFilterState, SyncCadence } from '../../utils/globalFilterUtils';
import { EditableText } from '../EditableText';

interface SettingsDashboardPageProps {
  summary: DashboardSummary;
  savedLinks: Record<string, string>;
  onSaveSubmenuUrl: (submenuId: string, url: string) => void;
  onRemoveSubmenuUrl: (submenuId: string) => void;
  filters: GlobalFilterState;
  onChangeFilters: (next: GlobalFilterState) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onResetTexts: () => void;
  onUpdateModuleTitle: (title: string) => void;
  onUpdateModuleSubtitle: (subtitle: string) => void;
}

export function SettingsDashboardPage({
  summary,
  savedLinks,
  onSaveSubmenuUrl,
  onRemoveSubmenuUrl,
  filters,
  onChangeFilters,
  texts,
  isEditMode,
  onToggleEditMode,
  onResetTexts,
  onUpdateModuleTitle,
  onUpdateModuleSubtitle,
}: SettingsDashboardPageProps) {
  const [search, setSearch] = useState('');
  const [divFilter, setDivFilter] = useState<'ALL' | DivisionId>('ALL');
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({});

  const allSubmenus = useMemo(() => getAllSubmenus(), []);

  const filteredSubmenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allSubmenus.filter(({ division, item }) => {
      if (divFilter !== 'ALL' && division.id !== divFilter) return false;
      if (!q) return true;
      const label = (texts.submenuLabels[item.id] ?? item.label).toLowerCase();
      const divName = (texts.divisionNames[division.id] ?? division.name).toLowerCase();
      return label.includes(q) || divName.includes(q) || item.cadence.toLowerCase().includes(q);
    });
  }, [allSubmenus, divFilter, search, texts.divisionNames, texts.submenuLabels]);

  const handleSaveRow = (submenuId: string) => {
    const raw = (draftUrls[submenuId] ?? savedLinks[submenuId] ?? '').trim();
    if (!raw) return;
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return;
      onSaveSubmenuUrl(submenuId, raw);
    } catch {
      // Ignore malformed URL
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
        <p className="text-xs font-semibold text-blue-700">
          07 · Settings &amp; Data Sources
        </p>
        <div>
          <EditableText
            as="h2"
            value={texts.moduleTitles.settings}
            onChange={onUpdateModuleTitle}
            isEditing={isEditMode}
            className="text-xl font-bold tracking-tight text-slate-900"
            ariaLabel="Edit judul Settings"
          />
        </div>
        <div>
          <EditableText
            as="p"
            multiline
            value={texts.moduleSubtitles.settings}
            onChange={onUpdateModuleSubtitle}
            isEditing={isEditMode}
            className="text-xs text-slate-500"
            ariaLabel="Edit subjudul Settings"
          />
        </div>
      </section>

      {/* Top Configuration Grid: Sync & Text Edit + Target Thresholds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Sumber Data Utama &amp; Jadwal Sinkronisasi
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              KPI Agent 2026 terhubung langsung secara read-only ke Google Spreadsheet Anda tanpa login.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-700">
                Google Sheet KPI Agent 2026
              </span>
              <a
                href={DEFAULT_PUBLIC_SHEET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-700 font-medium hover:underline"
              >
                <span>Buka Sheet</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
            <p className="font-mono text-[11px] text-slate-500 truncate">
              {DEFAULT_PUBLIC_SHEET_URL}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <label htmlFor="settings-sync-cadence" className="text-xs font-medium text-slate-700">
              Frekuensi Pembaruan Otomatis
            </label>
            <select
              id="settings-sync-cadence"
              value={filters.syncCadence}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  syncCadence: e.target.value as SyncCadence,
                })
              }
              className="h-9 px-3 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-800"
            >
              <option value="realtime">Real-time (Saat Tab Fokus)</option>
              <option value="5m">Otomatis Setiap 5 Menit</option>
              <option value="24h">Terjadwal Setiap 24 Jam</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-medium text-slate-700">
              Kustomisasi Teks Seluruh Dashboard
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleEditMode}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium ${
                  isEditMode
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isEditMode ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isEditMode ? 'Selesai Edit' : 'Aktifkan Edit Teks'}</span>
              </button>
              <button
                type="button"
                onClick={onResetTexts}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Teks</span>
              </button>
            </div>
          </div>
        </section>

        {/* Active KPI Target Reference */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Target Parameter KPI 2026 (Dari Google Sheets)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Nilai target dibaca otomatis dari kolom TARGET di Google Spreadsheet asli.
            </p>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {summary.parameterStats.map((stat) => (
              <div
                key={stat.parameter}
                className="py-2.5 flex items-center justify-between gap-2"
              >
                <span className="font-medium text-slate-800">
                  {texts.parameterLabels[stat.parameter] ?? stat.label}
                </span>
                <span className="font-mono tabular-nums text-slate-600">
                  Target: {stat.targetDisplay}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bulk Data Source Manager for all 46 sub-menus */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Database className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Pengelola Link Google Spreadsheets Tiap Sub-Menu (46 Menu)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tempelkan link Google Sheets di baris sub-menu mana saja lalu klik Simpan.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari sub-menu..."
                className="h-8 pl-8 pr-3 text-xs border border-slate-200 rounded-md bg-slate-50 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>
            <select
              value={divFilter}
              onChange={(e) => setDivFilter(e.target.value as 'ALL' | DivisionId)}
              aria-label="Filter divisi di pengaturan"
              className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700"
            >
              <option value="ALL">Semua Divisi</option>
              {DIVISIONS_CONFIG.map((d) => (
                <option key={d.id} value={d.id}>
                  {texts.divisionNames[d.id] ?? d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[520px]">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
              <tr className="text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap">Divisi</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Sub-Menu</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Link Google Spreadsheets</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredSubmenus.map(({ division, item }) => {
                const divName = texts.divisionNames[division.id] ?? division.name;
                const label = texts.submenuLabels[item.id] ?? item.label;
                const isLiveAgent = item.kind === 'kpi-agent';
                const savedUrl = savedLinks[item.id] ?? '';
                const inputVal = draftUrls[item.id] ?? savedUrl;

                return (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-medium text-slate-600 whitespace-nowrap">
                      {divName}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      {label}
                    </td>
                    <td className="py-2 px-4 min-w-[260px]">
                      {isLiveAgent ? (
                        <span className="font-mono text-[11px] text-blue-700">
                          Terhubung permanen ke KPI Agent 2026 Sheet
                        </span>
                      ) : (
                        <input
                          type="url"
                          value={inputVal}
                          onChange={(e) =>
                            setDraftUrls((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="https://docs.google.com/spreadsheets/d/..."
                          aria-label={`URL Google Sheets untuk ${label}`}
                          className="w-full h-8 px-2.5 text-xs bg-white border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                        />
                      )}
                    </td>
                    <td className="py-2 px-4 text-right whitespace-nowrap">
                      {isLiveAgent ? (
                        <span className="text-emerald-700 font-medium">Aktif</span>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveRow(item.id)}
                            className="h-7 px-2.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700"
                          >
                            Simpan
                          </button>
                          {savedUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setDraftUrls((prev) => ({
                                  ...prev,
                                  [item.id]: '',
                                }));
                                onRemoveSubmenuUrl(item.id);
                              }}
                              aria-label={`Hapus link ${label}`}
                              className="h-7 px-2 rounded border border-slate-200 text-slate-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
