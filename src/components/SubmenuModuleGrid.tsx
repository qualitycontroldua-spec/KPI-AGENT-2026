import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Lock,
  Search,
} from 'lucide-react';
import {
  DivisionConfig,
  FlattenedSubmenuItem,
  ModuleId,
  SubmenuItem,
  isLiveBuiltInSubmenu,
} from '../data/divisionsConfig';
import { DIVISION_THEMES, MODULE_THEMES } from '../data/moduleThemes';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { EditableText } from './EditableText';

interface SubmenuModuleGridProps {
  title: string;
  subtitle: string;
  entries: FlattenedSubmenuItem[];
  savedLinks: Record<string, string>;
  onSelectSubmenu: (division: DivisionConfig, item: SubmenuItem) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateSubmenuLabel: (submenuId: string, label: string) => void;
  moduleId?: ModuleId;
  isOwnerVerified: boolean;
  onRequestOpenSheetUrl: (url: string) => void;
}

export function SubmenuModuleGrid({
  title,
  subtitle,
  entries,
  savedLinks,
  onSelectSubmenu,
  texts,
  isEditMode,
  onUpdateSubmenuLabel,
  moduleId = 'overview',
  isOwnerVerified,
  onRequestOpenSheetUrl,
}: SubmenuModuleGridProps) {
  const theme = MODULE_THEMES[moduleId];
  const [search, setSearch] = useState('');
  const [cadenceFilter, setCadenceFilter] = useState<string>('ALL');

  const cadences = useMemo(() => {
    const set = new Set(entries.map((e) => e.item.cadence));
    return Array.from(set);
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter(({ division, item }) => {
      if (cadenceFilter !== 'ALL' && item.cadence !== cadenceFilter) {
        return false;
      }
      if (!q) return true;
      const divName = (texts.divisionNames[division.id] ?? division.name).toLowerCase();
      const label = (texts.submenuLabels[item.id] ?? item.label).toLowerCase();
      return (
        label.includes(q) ||
        divName.includes(q) ||
        item.cadence.toLowerCase().includes(q)
      );
    });
  }, [entries, cadenceFilter, search, texts.divisionNames, texts.submenuLabels]);

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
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
              aria-label={`Cari sub-menu di ${title}`}
              className="h-8 pl-8 pr-3 text-xs border border-slate-200 rounded-md bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600"
            />
          </div>

          {cadences.length > 1 && (
            <select
              value={cadenceFilter}
              onChange={(e) => setCadenceFilter(e.target.value)}
              aria-label="Filter kategori sub-menu"
              className="h-8 px-2.5 text-xs font-medium border border-slate-200 rounded-md bg-slate-50 text-slate-700 focus:outline-none focus:border-blue-600"
            >
              <option value="ALL">Semua Kategori</option>
              {cadences.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg">
          Tidak ada sub-menu yang sesuai dengan filter saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredEntries.map(({ division, item }) => {
            const label = texts.submenuLabels[item.id] ?? item.label;
            const divName = texts.divisionNames[division.id] ?? division.name;
            const divTheme = DIVISION_THEMES[division.id];
            const savedUrl = savedLinks[item.id];
            const isLiveBuiltIn = isLiveBuiltInSubmenu(item);

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm ${
                  isLiveBuiltIn
                    ? 'border-blue-300 bg-gradient-to-br from-blue-50/75 via-white to-white hover:border-blue-400'
                    : savedUrl
                      ? 'border-emerald-200 bg-gradient-to-br from-emerald-50/60 via-white to-white hover:border-emerald-300'
                      : `border-slate-200 bg-white ${theme.cardAccentHoverClass}`
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`font-semibold truncate ${divTheme.iconColorClass}`}
                    >
                      {divName}
                    </span>
                    <span className="text-slate-500 font-medium whitespace-nowrap">
                      {item.cadence}
                    </span>
                  </div>

                  <div className="text-sm font-semibold text-slate-900 leading-snug">
                    {isEditMode ? (
                      <EditableText
                        value={label}
                        onChange={(v) => onUpdateSubmenuLabel(item.id, v)}
                        isEditing={true}
                        ariaLabel={`Edit nama sub-menu ${label}`}
                      />
                    ) : (
                      <span>{label}</span>
                    )}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  {isLiveBuiltIn ? (
                    <span className="inline-flex items-center gap-1.5 text-blue-700 font-semibold">
                      <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Live Google Sheets</span>
                    </span>
                  ) : savedUrl ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                      <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Spreadsheet Terhubung</span>
                    </span>
                  ) : (
                    <span className="text-slate-400">Belum ada link</span>
                  )}

                  <div className="flex items-center gap-2 shrink-0">
                    {savedUrl && (
                      <button
                        type="button"
                        onClick={() => onRequestOpenSheetUrl(savedUrl)}
                        aria-label={`Buka file asli ${label} (khusus admin)`}
                        title={
                          isOwnerVerified
                            ? 'Buka file Google Spreadsheet'
                            : 'Buka file Google Spreadsheet (perlu verifikasi admin)'
                        }
                        className="inline-flex items-center gap-0.5 p-1 rounded text-slate-500 hover:bg-slate-100 hover:text-blue-700"
                      >
                        {!isOwnerVerified && (
                          <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                        )}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectSubmenu(division, item)}
                      aria-label={
                        isLiveBuiltIn || savedUrl
                          ? `Buka ${label}`
                          : `Hubungkan ${label}`
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                        isLiveBuiltIn
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : savedUrl
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-slate-100 text-slate-700 hover:bg-[#0f295c] hover:text-white'
                      }`}
                    >
                      <span>{isLiveBuiltIn || savedUrl ? 'Buka' : 'Hubungkan'}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
