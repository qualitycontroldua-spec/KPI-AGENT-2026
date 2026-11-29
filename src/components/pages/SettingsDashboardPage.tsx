import { useMemo, useState } from 'react';
import {
  Check,
  Database,
  ExternalLink,
  KeyRound,
  Lock,
  Moon,
  Pencil,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Trash2,
  Zap,
  ZapOff,
} from 'lucide-react';
import {
  ANALYTICS_MODULES,
  DIVISIONS_CONFIG,
  DivisionId,
  getAllSubmenus,
  getSubmenusByModule,
  isLiveBuiltInSubmenu,
} from '../../data/divisionsConfig';
import { MODULE_THEMES } from '../../data/moduleThemes';
import { DashboardTextConfig } from '../../data/dashboardTextConfig';
import {
  OWNER_EMAIL_MASKED_HINT,
  OwnerSession,
} from '../../services/ownerAuth';
import { DEFAULT_PUBLIC_SHEET_URL } from '../../services/googleSheets';
import { REKAP_CUTI_SHEET_URL } from '../../services/cutiSheetParser';
import { KELENGKAPAN_SDM_SHEET_URL } from '../../services/sdmSheetParser';
import { TUDIN_TUSIF_FOLDER_URL } from '../../services/tudinTusifParser';
import { GlobalFilterState, SyncCadence } from '../../utils/globalFilterUtils';
import { maskSpreadsheetUrl } from '../../utils/urlMasking';
import { EditableText } from '../EditableText';
import { useAnimationMode } from '../DashboardMotion';
import { useThemeMode } from '../ThemeModeContext';

interface SettingsDashboardPageProps {
  savedLinks: Record<string, string>;
  onSaveSubmenuUrl: (submenuId: string, url: string) => void;
  onRemoveSubmenuUrl: (submenuId: string) => void;
  filters: GlobalFilterState;
  onChangeFilters: (next: GlobalFilterState) => void;
  texts: DashboardTextConfig;
  ownerSession: OwnerSession | null;
  onVerifyOwner: (
    email: string,
    code: string
  ) => { ok: true } | { ok: false; error: string };
  onLockOwner: () => void;
  onChangeOwnerCode: (
    newCode: string
  ) => { ok: true } | { ok: false; error: string };
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onResetTexts: () => void;
  onUpdateModuleTitle: (title: string) => void;
  onUpdateModuleSubtitle: (subtitle: string) => void;
  onRequireOwner: (reason: string, action: () => void) => void;
  onRequestOpenSheetUrl: (url: string) => void;
}

export function SettingsDashboardPage({
  savedLinks,
  onSaveSubmenuUrl,
  onRemoveSubmenuUrl,
  filters,
  onChangeFilters,
  texts,
  ownerSession,
  onVerifyOwner,
  onLockOwner,
  onChangeOwnerCode,
  isEditMode,
  onToggleEditMode,
  onResetTexts,
  onUpdateModuleTitle,
  onUpdateModuleSubtitle,
  onRequireOwner,
  onRequestOpenSheetUrl,
}: SettingsDashboardPageProps) {
  const { animationEnabled, toggleAnimationMode } = useAnimationMode();
  const { themeMode, setThemeMode } = useThemeMode();
  const [search, setSearch] = useState('');
  const [divFilter, setDivFilter] = useState<'ALL' | DivisionId>('ALL');
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({});
  const [editingLinkRows, setEditingLinkRows] = useState<Record<string, boolean>>({});
  const [ownerEmailInput, setOwnerEmailInput] = useState('');
  const [ownerCodeInput, setOwnerCodeInput] = useState('');
  const [ownerAuthError, setOwnerAuthError] = useState<string | null>(null);
  const [showChangeCode, setShowChangeCode] = useState(false);
  const [newCodeInput, setNewCodeInput] = useState('');
  const [changeCodeFeedback, setChangeCodeFeedback] = useState<string | null>(null);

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
      onRequireOwner(
        'Menyimpan link Google Spreadsheet hanya dapat dilakukan oleh pemilik / admin dashboard.',
        () => {
          onSaveSubmenuUrl(submenuId, raw);
          setEditingLinkRows((prev) => ({ ...prev, [submenuId]: false }));
        }
      );
    } catch {
      // Ignore malformed URL
    }
  };

  const theme = MODULE_THEMES.settings;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section
        className={`${theme.headerSurfaceClass} border ${theme.headerBorderClass} rounded-xl p-5 flex items-start gap-3.5 shadow-2xs`}
      >
        <div
          className={`h-10 w-10 rounded-xl ${theme.iconBoxClass} flex items-center justify-center shrink-0 mt-0.5`}
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 min-w-0 flex-1">
          <p className={`text-xs font-semibold ${theme.eyebrowTextClass}`}>
            07 · Settings &amp; Data Sources
          </p>
          <div>
            <EditableText
              as="h2"
              value={texts.moduleTitles.settings}
              onChange={onUpdateModuleTitle}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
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
              className="text-xs text-slate-600 dark:text-slate-300"
              ariaLabel="Edit subjudul Settings"
            />
          </div>
        </div>
      </section>

      {/* Top Configuration Grid: Sync & Text Edit + Module Connectivity Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 space-y-4 shadow-2xs">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Sumber Data Utama &amp; Jadwal Sinkronisasi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Terhubung read-only ke file KPI &amp; PNP, Rekap Sisa Cuti, serta Kelengkapan Data SDM QC2 / Create NIK.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Google Sheet KPI &amp; PNP 2026
              </span>
              <button
                type="button"
                onClick={() => onRequestOpenSheetUrl(DEFAULT_PUBLIC_SHEET_URL)}
                className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-300 font-medium hover:underline"
              >
                {!ownerSession && <Lock className="h-3 w-3" aria-hidden="true" />}
                <span>Buka Sheet</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate select-none">
              {maskSpreadsheetUrl(DEFAULT_PUBLIC_SHEET_URL)}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Google Sheet Rekap Sisa Cuti 2026 (Resume ALL &amp; Detail Cuti)
              </span>
              <button
                type="button"
                onClick={() => onRequestOpenSheetUrl(REKAP_CUTI_SHEET_URL)}
                className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-medium hover:underline"
              >
                {!ownerSession && <Lock className="h-3 w-3" aria-hidden="true" />}
                <span>Buka Sheet</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate select-none">
              {maskSpreadsheetUrl(REKAP_CUTI_SHEET_URL)}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-rose-50/60 dark:bg-rose-950/35 border border-rose-200/80 dark:border-rose-500/30 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-800 dark:text-slate-100">
                Google Sheet Kelengkapan Data SDM QC2 / Create NIK
              </span>
              <button
                type="button"
                onClick={() => onRequestOpenSheetUrl(KELENGKAPAN_SDM_SHEET_URL)}
                className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-medium hover:underline"
              >
                {!ownerSession && <Lock className="h-3 w-3" aria-hidden="true" />}
                <span>Buka Sheet</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate select-none">
              {maskSpreadsheetUrl(KELENGKAPAN_SDM_SHEET_URL)}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Folder Google Drive Rekap Tudin &amp; Tusift (Januari – November 2026)
              </span>
              <button
                type="button"
                onClick={() => onRequestOpenSheetUrl(TUDIN_TUSIF_FOLDER_URL)}
                className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-medium hover:underline"
              >
                {!ownerSession && <Lock className="h-3 w-3" aria-hidden="true" />}
                <span>Buka Folder</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate select-none">
              {maskSpreadsheetUrl(TUDIN_TUSIF_FOLDER_URL)}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
            <label htmlFor="settings-sync-cadence" className="text-xs font-medium text-slate-700 dark:text-slate-200">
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
              className="h-9 px-3 text-xs font-medium border border-slate-200/90 dark:border-slate-700 rounded-lg bg-white/85 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100"
            >
              <option value="realtime">Real-time (Saat Tab Fokus)</option>
              <option value="5m">Otomatis Setiap 5 Menit</option>
              <option value="24h">Terjadwal Setiap 24 Jam</option>
            </select>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Mode Animasi &amp; Transisi Halaman
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {animationEnabled
                  ? 'Aktif: transisi halus antar halaman, loading bar atas, dan hitung angka otomatis menyala.'
                  : 'Non-Aktif: tampilan klasik tanpa animasi (rollback instan ke perilaku awal).'}
              </p>
            </div>
            <button
              type="button"
              aria-pressed={animationEnabled}
              onClick={toggleAnimationMode}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                animationEnabled
                  ? 'border-indigo-200/90 bg-indigo-50/90 text-indigo-800 hover:bg-indigo-100/80 dark:border-indigo-500/40 dark:bg-indigo-500/20 dark:text-indigo-200 dark:hover:bg-indigo-500/30'
                  : 'border-slate-200/90 bg-white/85 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-800/85 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {animationEnabled ? (
                <Zap className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
              ) : (
                <ZapOff className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              )}
              <span>
                {animationEnabled ? 'Mode Animasi: Aktif' : 'Mode Animasi: Non-Aktif'}
              </span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Mode Tampilan Latar (Glassy Light / Dark)
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {themeMode === 'light'
                  ? 'Mode Light (Default): Frosted Slate Mist — lembut & tidak menyilaukan.'
                  : 'Mode Dark: Midnight Navy Glass — nuansa gelap elegan untuk penggunaan malam.'}
              </p>
            </div>
            <div
              role="group"
              aria-label="Pilih mode tampilan dashboard"
              className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 shrink-0 self-start sm:self-auto"
            >
              <button
                type="button"
                aria-pressed={themeMode === 'light'}
                onClick={() => setThemeMode('light')}
                className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  themeMode === 'light'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>Mode Light</span>
              </button>
              <button
                type="button"
                aria-pressed={themeMode === 'dark'}
                onClick={() => setThemeMode('dark')}
                className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  themeMode === 'dark'
                    ? 'bg-slate-900 text-sky-200 shadow-2xs ring-1 ring-sky-500/40'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5 text-sky-500 dark:text-sky-300" aria-hidden="true" />
                <span>Mode Dark</span>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/60 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  {ownerSession ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  )}
                  <span>Kustomisasi Teks Seluruh Dashboard (Khusus Pemilik Email)</span>
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {ownerSession
                    ? `Terverifikasi sebagai ${ownerSession.email}. Edit teks hanya aktif di perangkat pemilik ini.`
                    : `Hanya pemilik email terdaftar (${OWNER_EMAIL_MASKED_HINT}) yang dapat membuka mode Edit Teks.`}
                </p>
              </div>
            </div>

            {ownerSession ? (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleEditMode}
                    className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium ${
                      isEditMode
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700'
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
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Teks</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChangeCode((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700"
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ubah Kode</span>
                  </button>
                  <button
                    type="button"
                    onClick={onLockOwner}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-800 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kunci Akses</span>
                  </button>
                </div>

                {showChangeCode && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const res = onChangeOwnerCode(newCodeInput);
                      if (!res.ok) {
                        setChangeCodeFeedback(res.error);
                      } else {
                        setChangeCodeFeedback('Kode verifikasi pemilik berhasil diperbarui.');
                        setNewCodeInput('');
                        setShowChangeCode(false);
                      }
                    }}
                    className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg bg-slate-50/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
                  >
                    <input
                      type="password"
                      value={newCodeInput}
                      onChange={(e) => setNewCodeInput(e.target.value)}
                      placeholder="Kode baru (min. 4 karakter)"
                      aria-label="Kode verifikasi pemilik baru"
                      className="h-8 px-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 flex-1 min-w-[160px]"
                    />
                    <button
                      type="submit"
                      className="h-8 px-3 rounded-md bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#173a7d] dark:hover:bg-blue-500"
                    >
                      Simpan Kode
                    </button>
                  </form>
                )}

                {changeCodeFeedback && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                    {changeCodeFeedback}
                  </p>
                )}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = onVerifyOwner(ownerEmailInput, ownerCodeInput);
                  if (!res.ok) {
                    setOwnerAuthError(res.error);
                  } else {
                    setOwnerAuthError(null);
                    setOwnerEmailInput('');
                    setOwnerCodeInput('');
                  }
                }}
                className="p-3 rounded-lg bg-slate-50/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="email"
                    value={ownerEmailInput}
                    onChange={(e) => {
                      setOwnerEmailInput(e.target.value);
                      setOwnerAuthError(null);
                    }}
                    placeholder="Email pemilik dashboard"
                    aria-label="Email pemilik dashboard"
                    className="h-8 px-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                  <input
                    type="password"
                    value={ownerCodeInput}
                    onChange={(e) => {
                      setOwnerCodeInput(e.target.value);
                      setOwnerAuthError(null);
                    }}
                    placeholder="Kode verifikasi pemilik"
                    aria-label="Kode verifikasi pemilik"
                    className="h-8 px-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {ownerAuthError ? (
                    <p className="text-[11px] text-red-700 dark:text-red-300 font-medium">
                      {ownerAuthError}
                    </p>
                  ) : (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Pemegang link lain hanya melihat tampilan read-only.
                    </span>
                  )}
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#173a7d] dark:hover:bg-blue-500 shrink-0"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Verifikasi Pemilik</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Module Connectivity Summary */}
        <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl p-5 space-y-3 shadow-2xs">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Ringkasan Koneksi Modul Analisis (02 – 06)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Status tautan Google Spreadsheets pada setiap halaman modul analitik.
            </p>
          </div>
          <div className="divide-y divide-slate-200/70 dark:divide-slate-700/60 text-xs">
            {ANALYTICS_MODULES.filter(
              (m) => m.id !== 'overview' && m.id !== 'settings'
            ).map((mod) => {
              const modId = mod.id as Exclude<typeof mod.id, 'overview' | 'settings'>;
              const modTheme = MODULE_THEMES[modId];
              const items = getSubmenusByModule(modId);
              const linked = items.filter(
                ({ item }) =>
                  isLiveBuiltInSubmenu(item) || Boolean(savedLinks[item.id])
              ).length;
              return (
                <div
                  key={mod.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${modTheme.codeBadgeActiveClass} shrink-0`}
                    >
                      {mod.code}
                    </span>
                    <span className="truncate">
                      {texts.moduleTitles[mod.id] ?? mod.title}
                    </span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                    {linked}/{items.length} menu terhubung
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Section Divider */}
      <div className="flex items-center gap-3 pt-1">
        <span className={`h-1.5 w-6 rounded-full ${theme.dividerAccentClass} shrink-0`} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Manajemen Link Google Sheets ({allSubmenus.length} Sub-Menu)
        </h3>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/70" />
      </div>

      {/* Bulk Data Source Manager for all sub-menus */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Database className="h-4 w-4 text-slate-700 dark:text-slate-300 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Pengelola Link Google Spreadsheets Tiap Sub-Menu ({allSubmenus.length} Menu)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tempelkan link Google Sheets di baris sub-menu mana saja lalu klik Simpan.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari sub-menu..."
                className="h-8 pl-8 pr-3 text-xs border border-slate-200 dark:border-slate-700 rounded-md bg-white/80 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
              />
            </div>
            <select
              value={divFilter}
              onChange={(e) => setDivFilter(e.target.value as 'ALL' | DivisionId)}
              aria-label="Filter divisi di pengaturan"
              className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-white/80 dark:bg-slate-800/90 text-slate-700 dark:text-slate-100"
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
            <thead className="sticky top-0 bg-slate-100/90 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-700">
              <tr className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="py-2.5 px-4 whitespace-nowrap">Divisi</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Sub-Menu</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Link Google Spreadsheets</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50 text-xs">
              {filteredSubmenus.map(({ division, item }) => {
                const divName = texts.divisionNames[division.id] ?? division.name;
                const label = texts.submenuLabels[item.id] ?? item.label;
                const isLiveBuiltIn = isLiveBuiltInSubmenu(item);
                const savedUrl = savedLinks[item.id] ?? '';
                const isEditingThisRow = Boolean(editingLinkRows[item.id]);
                const inputVal = draftUrls[item.id] ?? '';

                const liveSheetLabel =
                  item.kind === 'kpi-supervisor'
                    ? 'Terhubung permanen ke Sheet "KPI_SUPERVISOR"'
                    : item.kind === 'kpi-team-leader'
                      ? 'Terhubung permanen ke Sheet "KPI_TEAM_LEADER"'
                      : item.kind === 'kpi-agent'
                        ? 'Terhubung permanen ke Sheet "KPI_AGENT_OVERVIEW"'
                        : item.kind === 'agent-list'
                          ? 'Terhubung permanen ke Sheet "KPI_AGENT_DETAIL"'
                          : item.kind === 'kpi-support'
                            ? 'Terhubung permanen ke Sheet "KPI_SUPPORT"'
                            : item.kind === 'kpi-qad'
                              ? 'Terhubung permanen ke Sheet "KPI_QAD"'
                              : item.kind === 'sisa-cuti'
                                ? 'Terhubung permanen ke Sheet "Resume ALL" & "Detail Cuti Fresh 2026"'
                                : item.kind === 'tudin-tushift'
                                  ? 'Terhubung permanen ke 11 File Drive (Sheet "Resume" & "Rekap Tudin & Tusift")'
                                  : item.kind === 'rekap-absen'
                                    ? 'Terhubung permanen ke 11 File Drive (Sheet "REKAP", "REAL", & "Rekap Tidak Hadir")'
                                    : item.kind === 'ccm-drive'
                                      ? 'Terhubung permanen ke Folder Drive CCM (Konseling & Verifikasi PDF)'
                                      : item.kind === 'kelengkapan-sdm'
                                        ? 'Terhubung permanen ke Sheet "FORMAT CREATE NIK" & Tabel Referensi'
                                        : 'Terhubung permanen ke Sheet "PNP"';

                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 px-4 font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {divName}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {label}
                    </td>
                    <td className="py-2 px-4 min-w-[260px]">
                      {isLiveBuiltIn ? (
                        <span className="font-mono text-[11px] text-blue-700 dark:text-blue-300">
                          {liveSheetLabel}
                        </span>
                      ) : savedUrl && !isEditingThisRow ? (
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate select-none">
                            {maskSpreadsheetUrl(savedUrl)}
                          </span>
                        </div>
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
                          className="w-full h-8 px-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                        />
                      )}
                    </td>
                    <td className="py-2 px-4 text-right whitespace-nowrap">
                      {isLiveBuiltIn ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">Aktif</span>
                      ) : savedUrl && !isEditingThisRow ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onRequestOpenSheetUrl(savedUrl)}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-700"
                          >
                            {!ownerSession && (
                              <Lock className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>Buka</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onRequireOwner(
                                'Mengubah link Google Spreadsheet hanya dapat dilakukan oleh pemilik / admin dashboard.',
                                () => {
                                  setDraftUrls((prev) => ({
                                    ...prev,
                                    [item.id]: '',
                                  }));
                                  setEditingLinkRows((prev) => ({
                                    ...prev,
                                    [item.id]: true,
                                  }));
                                }
                              )
                            }
                            className="h-7 px-2 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onRequireOwner(
                                'Menghapus link Google Spreadsheet hanya dapat dilakukan oleh pemilik / admin dashboard.',
                                () => {
                                  setDraftUrls((prev) => ({
                                    ...prev,
                                    [item.id]: '',
                                  }));
                                  onRemoveSubmenuUrl(item.id);
                                }
                              )
                            }
                            aria-label={`Hapus link ${label}`}
                            className="h-7 px-2 rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveRow(item.id)}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700"
                          >
                            {!ownerSession && (
                              <Lock className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>Simpan</span>
                          </button>
                          {savedUrl && isEditingThisRow && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingLinkRows((prev) => ({
                                  ...prev,
                                  [item.id]: false,
                                }))
                              }
                              className="h-7 px-2 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                            >
                              Batal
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
