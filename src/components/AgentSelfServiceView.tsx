import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  KeyRound,
  LogOut,
  Moon,
  RefreshCw,
  Repeat,
  RotateCcw,
  Search,
  Sun,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  PublicShiftScheduleDirectory,
  UnifiedAgentProfile,
  normalizeSearchName,
  normalizeSearchPerner,
} from '../utils/agentGlobalIndex';
import { VerifiedAgentIdentity, changeAgentPassword } from '../services/portalAuth';
import { SDM_MANDATORY_FIELD_LABELS } from '../services/sdmSheetParser';
import { TUDIN_TUSIF_CATEGORY_LABELS } from '../services/tudinTusifParser';
import { openProtectedUrl } from '../utils/urlMasking';
import { useThemeMode } from './ThemeModeContext';

interface AgentSelfServiceViewProps {
  token: string;
  agent: VerifiedAgentIdentity;
  profile: UnifiedAgentProfile | null;
  scheduleDirectory: PublicShiftScheduleDirectory;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  onRefresh: () => void;
  onLogout: () => void;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'QC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getShiftCellStyle(code: string): string {
  const upper = code.trim().toUpperCase();
  if (!upper || upper === '-' || upper === '—') {
    return 'bg-slate-100/75 dark:bg-slate-800/65 text-slate-400 dark:text-slate-500 border-slate-200/70 dark:border-slate-700/60';
  }
  if (upper === 'L' || upper === 'OFF' || upper === 'LIBUR') {
    return 'bg-slate-200/85 dark:bg-slate-700/85 text-slate-700 dark:text-slate-200 border-slate-300/75 dark:border-slate-600';
  }
  if (upper === 'A' || upper === 'ALPHA') {
    return 'bg-rose-100/90 dark:bg-rose-500/20 text-rose-800 dark:text-rose-200 border-rose-300/80 dark:border-rose-500/40';
  }
  if (
    upper === 'CT' ||
    upper === 'CTF' ||
    upper === 'CM' ||
    upper === 'CK' ||
    upper === 'CIK' ||
    upper === 'OP' ||
    upper === 'CUDAK'
  ) {
    return 'bg-amber-100/90 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-300/80 dark:border-amber-500/40';
  }
  if (upper.startsWith('M') || upper.includes('MLM')) {
    return 'bg-indigo-100/85 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 border-indigo-200/90 dark:border-indigo-500/40';
  }
  if (upper.startsWith('S')) {
    return 'bg-sky-100/85 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200 border-sky-200/90 dark:border-sky-500/40';
  }
  return 'bg-emerald-100/85 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border-emerald-200/90 dark:border-emerald-500/40';
}

function matchesShiftFilter(code: string, shiftFilter: string): boolean {
  if (shiftFilter === 'ALL') return true;
  const upper = code.trim().toUpperCase();
  if (!upper || upper === '-' || upper === '—') return false;
  if (shiftFilter === 'GROUP_LIBUR') {
    return upper === 'L' || upper === 'OFF' || upper === 'LIBUR';
  }
  if (shiftFilter === 'GROUP_PAGI') {
    return upper.startsWith('P');
  }
  if (shiftFilter === 'GROUP_SIANG') {
    return upper.startsWith('S');
  }
  if (shiftFilter === 'GROUP_MALAM') {
    return upper.startsWith('M') || upper.includes('MLM');
  }
  if (shiftFilter === 'GROUP_CUTI') {
    return ['CT', 'CTF', 'CM', 'CK', 'CIK', 'OP', 'CUDAK'].includes(upper);
  }
  return upper === shiftFilter;
}

export function AgentSelfServiceView({
  token,
  agent,
  profile,
  scheduleDirectory,
  isSyncing,
  lastSyncedAt,
  onRefresh,
  onLogout,
}: AgentSelfServiceViewProps) {
  const { themeMode, toggleThemeMode } = useThemeMode();
  const [activeTab, setActiveTab] = useState<'resume' | 'jadwal'>('resume');
  const [showSensitiveFields, setShowSensitiveFields] = useState(false);

  // Personal REAL schedule month
  const [personalRealMonth, setPersonalRealMonth] = useState<string>('');
  useEffect(() => {
    if (profile?.absen?.latestRealMonth) {
      setPersonalRealMonth((prev) =>
        prev && profile.absen?.realByMonth[prev]
          ? prev
          : profile.absen?.latestRealMonth ?? ''
      );
    }
  }, [profile]);

  // All-agents REAL schedule filters (for Tudin/Tusift partner lookup)
  const [rosterMonth, setRosterMonth] = useState<string>('');
  const [rosterTl, setRosterTl] = useState<string>('ALL');
  const [rosterPosisi, setRosterPosisi] = useState<string>('ALL');
  const [rosterDay, setRosterDay] = useState<string>('ALL');
  const [rosterShift, setRosterShift] = useState<string>('ALL');
  const [rosterSearch, setRosterSearch] = useState<string>('');

  useEffect(() => {
    if (scheduleDirectory.availableMonths.length > 0) {
      setRosterMonth((prev) =>
        prev && scheduleDirectory.byMonth[prev]
          ? prev
          : scheduleDirectory.availableMonths[
              scheduleDirectory.availableMonths.length - 1
            ]
      );
    }
  }, [scheduleDirectory]);

  // Inline CCM PDF preview modal
  const [previewPdfDoc, setPreviewPdfDoc] = useState<{
    title: string;
    previewUrl: string;
    fileUrl: string;
  } | null>(null);

  // Change password modal
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  const displayName = profile?.nama || agent.nama;
  const displayPerner = profile?.perner || agent.perner || '—';
  const displayNik = profile?.nik || agent.nik || '—';
  const displayPosisi = profile?.posisi || agent.posisi || 'Agent QC2';
  const displayTl = profile?.tl || agent.tl || '—';

  const currentRosterMonthData = useMemo(
    () => (rosterMonth ? scheduleDirectory.byMonth[rosterMonth] ?? null : null),
    [scheduleDirectory, rosterMonth]
  );

  const agentNormName = useMemo(
    () => normalizeSearchName(displayName),
    [displayName]
  );
  const agentNormPerner = useMemo(
    () => normalizeSearchPerner(displayPerner),
    [displayPerner]
  );

  const isOwnRosterRow = (rowNama: string, rowPerner: string): boolean => {
    const pk = normalizeSearchPerner(rowPerner);
    if (agentNormPerner && pk && pk === agentNormPerner) return true;
    return Boolean(agentNormName && normalizeSearchName(rowNama) === agentNormName);
  };

  const ownRosterRow = useMemo(() => {
    if (!currentRosterMonthData) return null;
    return (
      currentRosterMonthData.rows.find((r) => isOwnRosterRow(r.nama, r.perner)) ??
      null
    );
  }, [currentRosterMonthData, agentNormName, agentNormPerner]);

  const filteredRosterRows = useMemo(() => {
    if (!currentRosterMonthData) return [];
    const q = rosterSearch.trim().toLowerCase();
    const dayIdx = rosterDay !== 'ALL' ? Number(rosterDay) - 1 : null;

    return currentRosterMonthData.rows.filter((row) => {
      if (rosterTl !== 'ALL' && row.tl !== rosterTl) return false;
      if (rosterPosisi !== 'ALL' && row.posisi !== rosterPosisi) return false;
      if (q) {
        const hay = `${row.nama} ${row.perner} ${row.tl} ${row.posisi}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (rosterShift !== 'ALL') {
        if (dayIdx !== null && dayIdx >= 0) {
          const code = row.dailyCodes[dayIdx] ?? '';
          if (!matchesShiftFilter(code, rosterShift)) return false;
        } else {
          const hasAny = row.dailyCodes.some((c) =>
            matchesShiftFilter(c, rosterShift)
          );
          if (!hasAny) return false;
        }
      }
      return true;
    });
  }, [
    currentRosterMonthData,
    rosterTl,
    rosterPosisi,
    rosterDay,
    rosterShift,
    rosterSearch,
  ]);

  const activeRosterFilterCount =
    (rosterTl !== 'ALL' ? 1 : 0) +
    (rosterPosisi !== 'ALL' ? 1 : 0) +
    (rosterDay !== 'ALL' ? 1 : 0) +
    (rosterShift !== 'ALL' ? 1 : 0) +
    (rosterSearch.trim() ? 1 : 0);

  const resetRosterFilters = () => {
    setRosterTl('ALL');
    setRosterPosisi('ALL');
    setRosterDay('ALL');
    setRosterShift('ALL');
    setRosterSearch('');
  };

  const handleSubmitPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (!currentPassword.trim()) {
      setPasswordFeedback({
        type: 'error',
        text: 'Masukkan password Anda saat ini.',
      });
      return;
    }
    if (newPassword.trim().length < 6) {
      setPasswordFeedback({
        type: 'error',
        text: 'Password baru minimal 6 karakter.',
      });
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      setPasswordFeedback({
        type: 'error',
        text: 'Konfirmasi password baru tidak sama.',
      });
      return;
    }

    setPasswordLoading(true);
    try {
      await changeAgentPassword(token, currentPassword, newPassword);
      setPasswordFeedback({
        type: 'ok',
        text: 'Password pribadi berhasil diperbarui untuk sesi saat ini.',
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Gagal memperbarui password.',
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/78 dark:bg-slate-900/78 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-6 py-2.5">
        <div className="max-w-[1360px] w-full mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Left Identity */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-[#0f295c] dark:bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {getInitials(displayName)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                  {displayName}
                </h1>
                <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  · PERNER {displayPerner}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Portal Pribadi Agent · {displayPosisi}
                {displayTl !== '—' ? ` · TL ${displayTl}` : ''}
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100/85 dark:bg-slate-800/85 border border-slate-200/80 dark:border-slate-700/80">
              <button
                type="button"
                onClick={() => setActiveTab('resume')}
                className={`h-7 px-2.5 sm:px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'resume'
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Ringkasan Saya
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('jadwal')}
                className={`h-7 px-2.5 sm:px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === 'jadwal'
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Jadwal Semua Agent</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setPasswordFeedback(null);
                setPasswordModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Ubah Password</span>
            </button>

            <button
              type="button"
              onClick={toggleThemeMode}
              aria-pressed={themeMode === 'dark'}
              className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {themeMode === 'dark' ? (
                <Moon className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {themeMode === 'dark' ? 'Dark' : 'Light'}
              </span>
            </button>

            <button
              type="button"
              disabled={isSyncing}
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {isSyncing ? 'Memuat...' : 'Muat Ulang'}
              </span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-rose-200/90 dark:border-rose-500/35 bg-rose-50/85 dark:bg-rose-500/15 text-xs font-semibold text-rose-700 dark:text-rose-200 hover:bg-rose-100/90 dark:hover:bg-rose-500/25 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto space-y-5">
        {activeTab === 'resume' ? (
          <>
            {/* Personal Welcome Banner */}
            <section className="bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
              <div className="space-y-1.5 min-w-0">
                <p className="text-xs font-medium text-blue-700 dark:text-sky-300">
                  Portal Mandiri Agent QC2 · Data Pribadi Terverifikasi
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">
                  Halo, {displayName}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                  <span>
                    PERNER: <strong>{displayPerner}</strong>
                  </span>
                  {displayNik !== '—' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        NIK:{' '}
                        <strong>
                          {showSensitiveFields
                            ? displayNik
                            : `${displayNik.slice(0, 2)}••••${displayNik.slice(-2)}`}
                        </strong>
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>
                    Posisi: <strong>{displayPosisi}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Team Leader: <strong>{displayTl}</strong>
                  </span>
                  {profile?.tenure && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{profile.tenure}</span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSensitiveFields((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
                >
                  {showSensitiveFields ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {showSensitiveFields
                      ? 'Sembunyikan Info Sensitif'
                      : 'Tampilkan Info Sensitif'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('jadwal')}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-xs font-semibold text-white hover:bg-[#173a7d] dark:hover:bg-blue-500"
                >
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cek Jadwal Shift (Tudin/Tusift)</span>
                </button>
              </div>
            </section>

            {/* Sync Banner if profile data still loading */}
            {isSyncing && !profile && (
              <div className="bg-blue-50/85 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-500/35 rounded-xl px-4 py-3 text-xs text-blue-900 dark:text-blue-200">
                Sedang menyinkronkan ringkasan KPI, PNP, Sisa Cuti, Absensi, Tudin/Tusift, Kelengkapan SDM, dan arsip CCM Anda dari Google Sheets...
              </div>
            )}

            {/* 5-Card Personal Executive Strip */}
            <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {/* 1. KPI */}
              <div className="p-4 rounded-xl bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 shadow-2xs space-y-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Skor KPI YTD Saya
                </span>
                <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {profile?.agentKpi?.hasilYtdRaw ??
                    profile?.divisionKpi?.record.finalRaw ??
                    '—'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {profile?.agentKpi
                    ? `Rank #${profile.agentKpi.rank ?? '—'} · Konsistensi ${profile.agentKpi.consistencyHitCount}/${profile.agentKpi.consistencyTotalCount}`
                    : profile?.divisionKpi
                      ? `Rank #${profile.divisionKpi.record.rank ?? '—'} · ${profile.divisionKpi.label}`
                      : 'Data KPI belum tersedia'}
                </p>
              </div>

              {/* 2. PNP */}
              <div className="p-4 rounded-xl bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 shadow-2xs space-y-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Evaluasi PNP Saya
                </span>
                <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {profile?.pnp?.avgScore !== null &&
                  profile?.pnp?.avgScore !== undefined
                    ? profile.pnp.avgScore.toFixed(1)
                    : '—'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {profile?.pnp
                    ? `Lulus ${profile.pnp.passCount}/${profile.pnp.filledMonthsCount} bulan (${profile.pnp.passRate?.toFixed(0) ?? 0}%)`
                    : 'Data PNP belum tersedia'}
                </p>
              </div>

              {/* 3. Sisa Cuti */}
              <div className="p-4 rounded-xl bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 shadow-2xs space-y-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Saldo Sisa Cuti
                </span>
                <p
                  className={`text-2xl font-bold tabular-nums ${
                    profile?.cuti?.status === 'habis'
                      ? 'text-rose-600 dark:text-rose-400'
                      : profile?.cuti?.status === 'menipis'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {profile?.cuti ? `${profile.cuti.sisaTotal} hari` : '—'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {profile?.cuti
                    ? `Jatah ${profile.cuti.jatahTotal} · Terpakai ${profile.cuti.terpakaiTotal}`
                    : 'Data cuti belum tersedia'}
                </p>
              </div>

              {/* 4. Kehadiran */}
              <div className="p-4 rounded-xl bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 shadow-2xs space-y-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Tingkat Kehadiran
                </span>
                <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {profile?.absen
                    ? `${profile.absen.summary.attendanceRatePct.toFixed(1)}%`
                    : '—'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {profile?.absen
                    ? `HK ${profile.absen.summary.hkRealisasi}/${profile.absen.summary.hkRoster} · WIO ${profile.absen.summary.wio}`
                    : 'Data absen belum tersedia'}
                </p>
              </div>

              {/* 5. Tudin/Tusift & CCM */}
              <div className="p-4 rounded-xl bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 shadow-2xs space-y-1 col-span-2 sm:col-span-1">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Tudin/Tusift &amp; CCM
                </span>
                <p
                  className={`text-base font-bold pt-1 ${
                    profile?.hasTudinViolation
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {profile?.tudin
                    ? profile.hasTudinViolation
                      ? `Melebihi 2x (${profile.tudin.summary.violationMonths.length} bln)`
                      : `Aman (${profile.tudin.summary.cumulative.totalAll}x)`
                    : 'Tudin: —'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {profile?.ccm
                    ? `CCM: ${profile.ccm.summary.totalDocuments} PDF (${profile.ccm.summary.pendingCases} blm verif)`
                    : 'CCM: 0 dokumen'}
                </p>
              </div>
            </section>

            {/* Detail Section 1: KPI & PNP */}
            <section className="bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award
                    className="h-4.5 w-4.5 text-blue-600 dark:text-sky-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Performa KPI &amp; Evaluasi PNP Pribadi
                  </h3>
                </div>
                {lastSyncedAt && (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    Sinkron: {lastSyncedAt}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* KPI Card */}
                <div className="p-4 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200/75 dark:border-slate-700/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {profile?.agentKpi
                        ? 'Rincian KPI Agent YTD'
                        : profile?.divisionKpi
                          ? `KPI ${profile.divisionKpi.label}`
                          : 'Rincian KPI'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {profile?.agentKpi?.ket ||
                        (profile?.agentKpi?.rank
                          ? `Rank #${profile.agentKpi.rank}`
                          : '—')}
                    </span>
                  </div>

                  {profile?.agentKpi ? (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                        <div>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            Avg Consume
                          </span>
                          <strong className="text-slate-900 dark:text-slate-100">
                            {profile.agentKpi.avgConsumeYtdRaw || '—'}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            KPI Indicator
                          </span>
                          <strong className="text-slate-900 dark:text-slate-100">
                            {profile.agentKpi.kpiIndicatorRaw || '—'}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            Competence
                          </span>
                          <strong className="text-slate-900 dark:text-slate-100">
                            {profile.agentKpi.competenceRaw || '—'}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                            Hasil YTD
                          </span>
                          <strong className="text-blue-700 dark:text-sky-300">
                            {profile.agentKpi.hasilYtdRaw || '—'}
                          </strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap pt-1">
                        {Object.values(profile.agentKpi.months)
                          .filter((m) => m.hasData)
                          .map((m) => (
                            <div
                              key={m.bulan}
                              className="px-2.5 py-1 rounded-lg bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/70 text-[11px] tabular-nums"
                            >
                              <span className="text-slate-400 dark:text-slate-500 mr-1">
                                {m.bulan.slice(0, 3)}
                              </span>
                              <strong className="text-slate-800 dark:text-slate-100">
                                {m.totalRaw || '—'}
                              </strong>
                            </div>
                          ))}
                      </div>
                    </>
                  ) : profile?.divisionKpi ? (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {Object.values(profile.divisionKpi.record.months)
                        .filter((m) => m.hasData)
                        .map((m) => (
                          <div
                            key={m.bulan}
                            className="px-2.5 py-1 rounded-lg bg-white/85 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-700/70 text-[11px] tabular-nums"
                          >
                            <span className="text-slate-400 dark:text-slate-500 mr-1">
                              {m.bulan.slice(0, 3)}
                            </span>
                            <strong className="text-slate-800 dark:text-slate-100">
                              {m.totalRaw || '—'}
                            </strong>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Belum ada catatan KPI untuk akun ini.
                    </p>
                  )}
                </div>

                {/* PNP Card */}
                <div className="p-4 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200/75 dark:border-slate-700/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Riwayat Nilai PNP Bulanan
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {profile?.pnp
                        ? `Avg ${profile.pnp.avgScore?.toFixed(1) ?? '—'} · Lulus ${profile.pnp.passCount}/${profile.pnp.filledMonthsCount}`
                        : '—'}
                    </span>
                  </div>

                  {profile?.pnp ? (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {Object.values(profile.pnp.months)
                        .filter((m) => m.hasData)
                        .map((m) => {
                          const val = m.scoreVal ?? m.nilaiVal;
                          const passed = val !== null && val >= 80;
                          return (
                            <div
                              key={m.bulan}
                              className={`px-2.5 py-1 rounded-lg border text-[11px] tabular-nums ${
                                passed
                                  ? 'bg-emerald-50/85 dark:bg-emerald-500/15 border-emerald-200/80 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-200'
                                  : 'bg-amber-50/85 dark:bg-amber-500/15 border-amber-200/80 dark:border-amber-500/35 text-amber-800 dark:text-amber-200'
                              }`}
                            >
                              <span className="opacity-75 mr-1">
                                {m.bulan.slice(0, 3)}
                              </span>
                              <strong>{m.scoreRaw || m.nilaiRaw || '—'}</strong>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Belum ada riwayat nilai PNP untuk akun ini.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Detail Section 2: Kehadiran & Jadwal REAL Pribadi */}
            <section className="bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CalendarDays
                    className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Status Kehadiran &amp; Jadwal Shift Pribadi (Sheet REAL)
                  </h3>
                </div>

                {profile?.absen &&
                  Object.keys(profile.absen.realByMonth).length > 0 && (
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="personal-real-month"
                        className="text-xs text-slate-500 dark:text-slate-400"
                      >
                        Bulan:
                      </label>
                      <select
                        id="personal-real-month"
                        value={personalRealMonth}
                        onChange={(e) => setPersonalRealMonth(e.target.value)}
                        className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100"
                      >
                        {Object.keys(profile.absen.realByMonth).map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
              </div>

              {profile?.absen ? (
                <>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 p-3.5 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200/75 dark:border-slate-700/70 text-xs tabular-nums">
                    <div>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        HK Real / Roster
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100">
                        {profile.absen.summary.hkRealisasi} /{' '}
                        {profile.absen.summary.hkRoster}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        Produktivitas
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100">
                        {profile.absen.summary.prodRealisasi} /{' '}
                        {profile.absen.summary.prodRoster}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        Cuti / CTF
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100">
                        {profile.absen.summary.cuti} /{' '}
                        {profile.absen.summary.ctf}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        Cudak / Opname
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100">
                        {profile.absen.summary.cudak} /{' '}
                        {profile.absen.summary.opname}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        CM / Alpha
                      </span>
                      <strong
                        className={
                          profile.absen.summary.alpha > 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }
                      >
                        {profile.absen.summary.cm} /{' '}
                        {profile.absen.summary.alpha}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        WIO / Shift Allow
                      </span>
                      <strong className="text-slate-900 dark:text-slate-100">
                        {profile.absen.summary.wio} /{' '}
                        {profile.absen.summary.shiftAllowance}
                      </strong>
                    </div>
                  </div>

                  {personalRealMonth &&
                    profile.absen.realByMonth[personalRealMonth] && (
                      <div className="p-4 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200/75 dark:border-slate-700/70 space-y-2.5">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          Kalender Shift Pribadi ({personalRealMonth})
                        </p>
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(46px,1fr))] gap-1.5">
                          {profile.absen.realByMonth[
                            personalRealMonth
                          ].dailyCodes.map((code, i) => {
                            const hdr =
                              profile.absen?.realByMonth[personalRealMonth]
                                ?.dayHeaders[i];
                            const dayNum = hdr?.day ?? i + 1;
                            const dayName = hdr?.dayName ?? '';
                            return (
                              <div
                                key={dayNum}
                                title={`Tgl ${dayNum}${dayName ? ` (${dayName})` : ''}: ${code || 'Kosong'}`}
                                className={`p-1.5 rounded-md border text-center tabular-nums ${getShiftCellStyle(
                                  code
                                )}`}
                              >
                                <span className="block text-[9px] opacity-75 leading-none">
                                  {dayNum}
                                  {dayName ? ` ${dayName.slice(0, 2)}` : ''}
                                </span>
                                <span className="block text-[11px] font-bold mt-0.5 leading-tight truncate">
                                  {code || '—'}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  {profile.absen.tidakHadirLogs.length > 0 && (
                    <div className="p-4 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200/75 dark:border-slate-700/70 space-y-2">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Log Ketidakhadiran Pribadi (
                        {profile.absen.tidakHadirLogs.length} entri)
                      </p>
                      <div className="space-y-1.5 max-h-44 overflow-y-auto">
                        {profile.absen.tidakHadirLogs.map((log) => (
                          <div
                            key={log.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs py-1.5 border-b last:border-b-0 border-slate-200/60 dark:border-slate-700/50"
                          >
                            <div>
                              <span className="font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
                                {log.tgl || log.month}
                              </span>
                              <span className="text-slate-400 mx-1.5">·</span>
                              <span className="font-medium text-amber-700 dark:text-amber-300">
                                {log.tidakHadir || log.kode || 'Tidak Hadir'}
                              </span>
                              {log.reason && (
                                <span className="text-slate-500 dark:text-slate-400 ml-1.5">
                                  — {log.reason}
                                </span>
                              )}
                            </div>
                            {log.status && (
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                                {log.status}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Belum ada data absensi untuk akun ini.
                </p>
              )}
            </section>

            {/* Detail Section 3: Kuota Cuti & Monitoring Tudin/Tusift */}
            <section className="bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center gap-2">
                <Repeat
                  className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Kuota Cuti &amp; Rekap Tudin / Tusift Pribadi
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Cuti */}
                <div className="p-4 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200/75 dark:border-slate-700/70 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Rincian Saldo Cuti &amp; Kontrak
                    </span>
                    {profile?.cuti && (
                      <span
                        className={`font-semibold ${
                          profile.cuti.status === 'habis'
                            ? 'text-rose-600 dark:text-rose-400'
                            : profile.cuti.status === 'menipis'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        Sisa {profile.cuti.sisaTotal} hari
                      </span>
                    )}
                  </div>
                  {profile?.cuti ? (
                    <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300 tabular-nums">
                      <div>
                        Jan–Feb: Pakai <strong>{profile.cuti.janFebTerpakai}</strong>{' '}
                        / Sisa <strong>{profile.cuti.janFebSisa}</strong>
                      </div>
                      <div>
                        Mar–Sep: Pakai <strong>{profile.cuti.marSepTerpakai}</strong>{' '}
                        / Sisa <strong>{profile.cuti.marSepSisa}</strong>
                      </div>
                      <div>
                        Total Cudak: <strong>{profile.cuti.totalCudak} hr</strong>
                      </div>
                      <div>
                        Terakhir Cuti:{' '}
                        <strong>{profile.cuti.terakhirCuti || '—'}</strong>
                      </div>
                      <div>
                        Awal Kontrak:{' '}
                        <strong>{profile.cuti.awalKontrak || '—'}</strong>
                      </div>
                      <div>
                        Akhir Kontrak:{' '}
                        <strong>{profile.cuti.akhirKontrak || '—'}</strong>
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400">
                      Belum ada data cuti untuk akun ini.
                    </p>
                  )}
                </div>

                {/* Tudin/Tusift */}
                <div className="p-4 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200/75 dark:border-slate-700/70 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Kuota Tudin &amp; Tusift (Maks 2x/Kategori/Bln)
                    </span>
                    {profile?.tudin &&
                      (profile.tudin.summary.hasMonthlyViolation ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Melebihi Batas</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Aman (≤2x/bln)</span>
                        </span>
                      ))}
                  </div>

                  {profile?.tudin ? (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 tabular-nums">
                        {(
                          [
                            [
                              'Tudin Mengajukan',
                              profile.tudin.summary.cumulative.tudinMengajukan,
                            ],
                            [
                              'Tudin Diajukan',
                              profile.tudin.summary.cumulative.tudinDiajukan,
                            ],
                            [
                              'Tusift Mengajukan',
                              profile.tudin.summary.cumulative.tusiftMengajukan,
                            ],
                            [
                              'Tusift Diajukan',
                              profile.tudin.summary.cumulative.tusiftDiajukan,
                            ],
                          ] as [string, number][]
                        ).map(([label, val]) => (
                          <div
                            key={label}
                            className="p-2 rounded-lg bg-white/85 dark:bg-slate-900/75 border border-slate-200/75 dark:border-slate-700/70"
                          >
                            <span className="block text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {label}
                            </span>
                            <strong className="text-sm text-slate-900 dark:text-slate-100">
                              {val}x
                            </strong>
                          </div>
                        ))}
                      </div>

                      {profile.tudin.summary.violationMonths.length > 0 && (
                        <div className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50/85 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/35 rounded-lg p-2.5">
                          <strong>Perhatian — Melebihi Batas 2x:</strong>{' '}
                          {profile.tudin.summary.violationMonths
                            .map(
                              (v) =>
                                `${v.month} (${v.categories
                                  .map((c) => TUDIN_TUSIF_CATEGORY_LABELS[c])
                                  .join(', ')} · maks ${v.maxCount}x)`
                            )
                            .join(' · ')}
                        </div>
                      )}

                      {profile.tudin.recentDetails.length > 0 && (
                        <div className="space-y-1 max-h-36 overflow-y-auto pt-1">
                          {profile.tudin.recentDetails.slice(0, 6).map((d) => (
                            <div
                              key={d.id}
                              className="flex items-center justify-between gap-2 text-[11px] py-1 border-b last:border-b-0 border-slate-200/60 dark:border-slate-700/50"
                            >
                              <span className="text-slate-700 dark:text-slate-200 truncate">
                                <strong>{d.jenis}</strong> ({d.month}) · dgn{' '}
                                {d.denganNama || '—'} · {d.tanggalAsal} →{' '}
                                {d.keTanggal}
                              </span>
                              <span className="text-slate-500 dark:text-slate-400 shrink-0">
                                {d.kodeShift || '—'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400">
                      Belum ada riwayat Tudin/Tusift untuk akun ini.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Detail Section 4: Berkas SDM & Arsip CCM Pribadi */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* SDM Pribadi */}
              <section className="bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 rounded-2xl p-5 shadow-2xs space-y-3">
                <div className="flex items-center gap-2">
                  <UserCheck
                    className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Kelengkapan Berkas SDM Pribadi
                  </h3>
                </div>

                {profile?.sdm ? (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200/75 dark:border-slate-700/70">
                      <div>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          Kelengkapan Berkas
                        </span>
                        <strong className="text-slate-900 dark:text-slate-100 tabular-nums">
                          {profile.sdm.completenessPct}% (
                          {profile.sdm.filledMandatoryCount}/
                          {profile.sdm.totalMandatoryCount})
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          Pendidikan
                        </span>
                        <strong className="text-slate-900 dark:text-slate-100 truncate block">
                          {profile.sdm.levelPendidikan || '—'}
                          {profile.sdm.jurusan ? ` (${profile.sdm.jurusan})` : ''}
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          No HP / Email
                        </span>
                        <strong className="text-slate-900 dark:text-slate-100 truncate block">
                          {showSensitiveFields
                            ? `${profile.sdm.noHp || '—'} · ${profile.sdm.email || '—'}`
                            : 'Terlindungi (klik Tampilkan Info Sensitif)'}
                        </strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          Bank Penggajian
                        </span>
                        <strong className="text-slate-900 dark:text-slate-100 truncate block">
                          {profile.sdm.bankName || '—'}
                          {showSensitiveFields && profile.sdm.noRekening
                            ? ` · ${profile.sdm.noRekening}`
                            : ''}
                        </strong>
                      </div>
                    </div>

                    {profile.sdm.missingFields.length > 0 ? (
                      <div className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50/85 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/35 rounded-lg p-3">
                        <strong>Mohon lengkapi ke tim HR/Support:</strong>{' '}
                        {profile.sdm.missingFields
                          .map((k) => SDM_MANDATORY_FIELD_LABELS[k])
                          .join(', ')}
                      </div>
                    ) : (
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        Seluruh kolom wajib berkas SDM Anda sudah lengkap.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Data kelengkapan SDM belum ditemukan untuk akun ini.
                  </p>
                )}
              </section>

              {/* CCM Pribadi */}
              <section className="bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 rounded-2xl p-5 shadow-2xs space-y-3">
                <div className="flex items-center gap-2">
                  <FolderOpen
                    className="h-4.5 w-4.5 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Arsip Dokumen CCM Pribadi
                  </h3>
                </div>

                {profile?.ccm && profile.ccm.cases.length > 0 ? (
                  <div className="space-y-2">
                    {profile.ccm.cases.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 rounded-xl bg-slate-50/75 dark:bg-slate-800/50 border border-slate-200/75 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {c.monthLabel} · {c.stage}
                            <span
                              className={`ml-1.5 font-semibold ${
                                c.status === 'lengkap'
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              ·{' '}
                              {c.status === 'lengkap'
                                ? 'Terverifikasi'
                                : c.status === 'belum-verifikasi'
                                  ? 'Belum Verifikasi'
                                  : 'Tanpa File Konseling'}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {c.konselingDoc?.fileName ?? '—'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {c.konselingDoc && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewPdfDoc({
                                  title: `Konseling (${c.monthLabel}) · ${c.konselingDoc!.fileName}`,
                                  previewUrl: c.konselingDoc!.previewUrl,
                                  fileUrl: c.konselingDoc!.fileUrl,
                                })
                              }
                              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                            >
                              <FileText className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                              <span>Konseling</span>
                            </button>
                          )}
                          {c.verifikasiDoc && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewPdfDoc({
                                  title: `Verifikasi (${c.monthLabel}) · ${c.verifikasiDoc!.fileName}`,
                                  previewUrl: c.verifikasiDoc!.previewUrl,
                                  fileUrl: c.verifikasiDoc!.fileUrl,
                                })
                              }
                              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                            >
                              <ClipboardCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                              <span>Verifikasi</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tidak ada arsip dokumen PDF CCM atas nama Anda.
                  </p>
                )}
              </section>
            </div>
          </>
        ) : (
          /* TAB 2: Jadwal Semua Agent (Sheet REAL) + Filter Lengkap untuk Tudin / Tusift */
          <section className="space-y-4">
            <div className="bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                    Jadwal Shift Semua Agent (Referensi Tukar Dinas / Tukar Shift)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Gunakan filter Bulan, TL, Posisi, Tanggal, dan Kode Shift untuk mencari rekan yang cocok untuk pengajuan Tudin / Tusift. Data KPI, cuti, dan HR rekan kerja tetap dirahasiakan.
                  </p>
                </div>

                {activeRosterFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetRosterFilters}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 shrink-0 self-start sm:self-center"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Filter ({activeRosterFilterCount})</span>
                  </button>
                )}
              </div>

              {/* Active Filters Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                {/* Bulan */}
                <div className="space-y-1">
                  <label
                    htmlFor="roster-month"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Bulan Jadwal
                  </label>
                  <select
                    id="roster-month"
                    value={rosterMonth}
                    onChange={(e) => {
                      setRosterMonth(e.target.value);
                      setRosterDay('ALL');
                    }}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  >
                    {scheduleDirectory.availableMonths.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Team Leader */}
                <div className="space-y-1">
                  <label
                    htmlFor="roster-tl"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Team Leader (TL)
                  </label>
                  <select
                    id="roster-tl"
                    value={rosterTl}
                    onChange={(e) => setRosterTl(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="ALL">Semua TL</option>
                    {scheduleDirectory.tlOptions.map((tl) => (
                      <option key={tl} value={tl}>
                        {tl}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Posisi */}
                <div className="space-y-1">
                  <label
                    htmlFor="roster-posisi"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Posisi
                  </label>
                  <select
                    id="roster-posisi"
                    value={rosterPosisi}
                    onChange={(e) => setRosterPosisi(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="ALL">Semua Posisi</option>
                    {scheduleDirectory.posisiOptions.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tanggal */}
                <div className="space-y-1">
                  <label
                    htmlFor="roster-day"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Tanggal
                  </label>
                  <select
                    id="roster-day"
                    value={rosterDay}
                    onChange={(e) => setRosterDay(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 tabular-nums"
                  >
                    <option value="ALL">Semua Tanggal (1–31)</option>
                    {currentRosterMonthData?.dayHeaders.map((dh) => (
                      <option key={dh.day} value={String(dh.day)}>
                        Tgl {dh.day} ({dh.dayName || '—'})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Kode Shift */}
                <div className="space-y-1">
                  <label
                    htmlFor="roster-shift"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Kode Shift
                  </label>
                  <select
                    id="roster-shift"
                    value={rosterShift}
                    onChange={(e) => setRosterShift(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="ALL">Semua Shift</option>
                    <option value="GROUP_LIBUR">Libur (L / OFF)</option>
                    <option value="GROUP_PAGI">Shift Pagi (P*)</option>
                    <option value="GROUP_SIANG">Shift Siang (S*)</option>
                    <option value="GROUP_MALAM">Shift Malam (M*)</option>
                    <option value="GROUP_CUTI">Cuti / Izin (CT/CTF/CM/CK)</option>
                    {currentRosterMonthData?.shiftCodes.map((code) => (
                      <option key={code} value={code}>
                        Kode {code}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search */}
                <div className="space-y-1">
                  <label
                    htmlFor="roster-search"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Cari Nama / PERNER
                  </label>
                  <div className="relative">
                    <Search
                      className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="roster-search"
                      type="text"
                      value={rosterSearch}
                      onChange={(e) => setRosterSearch(e.target.value)}
                      placeholder="Nama / PERNER..."
                      className="w-full h-9 pl-8 pr-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Legend + Result Count */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Keterangan:
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100/85 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200">
                    P = Pagi
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-sky-100/85 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200">
                    S = Siang
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-indigo-100/85 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200">
                    M = Malam
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-200/85 dark:bg-slate-700/85 text-slate-700 dark:text-slate-200">
                    L = Libur
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-100/90 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200">
                    CT/CTF/CM = Cuti/Izin
                  </span>
                </div>
                <span className="tabular-nums font-medium">
                  Menampilkan {filteredRosterRows.length} dari{' '}
                  {currentRosterMonthData?.rows.length ?? 0} personel
                </span>
              </div>
            </div>

            {/* Pinned Own Schedule Summary + Full Roster Table */}
            <div className="bg-white/76 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/65 rounded-2xl shadow-2xs overflow-hidden">
              {!currentRosterMonthData ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  {isSyncing
                    ? 'Memuat jadwal REAL seluruh agent dari Google Drive...'
                    : 'Data jadwal REAL belum tersedia untuk bulan yang dipilih.'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/75 text-slate-600 dark:text-slate-300">
                        <th className="sticky left-0 z-20 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-xs px-3.5 py-2.5 font-semibold min-w-[210px] border-r border-slate-200/70 dark:border-slate-700/70">
                          Personel · PERNER · TL
                        </th>
                        {currentRosterMonthData.dayHeaders.map((dh) => {
                          const isSelectedDay =
                            rosterDay !== 'ALL' && Number(rosterDay) === dh.day;
                          return (
                            <th
                              key={dh.day}
                              className={`px-1.5 py-2 text-center font-semibold min-w-[40px] tabular-nums ${
                                isSelectedDay
                                  ? 'bg-blue-100/90 dark:bg-sky-500/25 text-blue-800 dark:text-sky-200'
                                  : ''
                              }`}
                            >
                              <span className="block text-[11px] leading-none">
                                {dh.day}
                              </span>
                              <span className="block text-[9px] font-normal opacity-75 mt-0.5">
                                {dh.dayName ? dh.dayName.slice(0, 3) : ''}
                              </span>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                      {/* Pinned Own Row */}
                      {ownRosterRow && (
                        <tr className="bg-blue-50/80 dark:bg-sky-500/15">
                          <td className="sticky left-0 z-10 bg-blue-50/95 dark:bg-slate-900/95 backdrop-blur-xs px-3.5 py-2.5 border-r border-blue-200/70 dark:border-sky-500/30">
                            <p className="font-bold text-blue-900 dark:text-sky-200 truncate">
                              {ownRosterRow.nama} (Jadwal Anda)
                            </p>
                            <p className="text-[10px] text-blue-700 dark:text-sky-300/90 truncate tabular-nums">
                              {ownRosterRow.perner || '—'} ·{' '}
                              {ownRosterRow.posisi || '—'}
                              {ownRosterRow.tl ? ` · ${ownRosterRow.tl}` : ''}
                            </p>
                          </td>
                          {currentRosterMonthData.dayHeaders.map((dh, idx) => {
                            const code = ownRosterRow.dailyCodes[idx] ?? '';
                            const isSelectedDay =
                              rosterDay !== 'ALL' && Number(rosterDay) === dh.day;
                            return (
                              <td
                                key={dh.day}
                                className={`px-1 py-1.5 text-center ${
                                  isSelectedDay
                                    ? 'bg-blue-100/70 dark:bg-sky-500/20'
                                    : ''
                                }`}
                              >
                                <span
                                  className={`inline-block min-w-[30px] px-1 py-0.5 rounded border text-[10px] font-bold tabular-nums ${getShiftCellStyle(
                                    code
                                  )}`}
                                >
                                  {code || '—'}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      )}

                      {filteredRosterRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={currentRosterMonthData.dayHeaders.length + 1}
                            className="px-6 py-10 text-center text-slate-500 dark:text-slate-400"
                          >
                            Tidak ada jadwal agent yang cocok dengan kombinasi filter Anda.
                          </td>
                        </tr>
                      ) : (
                        filteredRosterRows.map((row) => {
                          const own = isOwnRosterRow(row.nama, row.perner);
                          if (own && ownRosterRow) return null;
                          return (
                            <tr
                              key={`${row.personKey}-${row.perner}`}
                              className="hover:bg-slate-50/80 dark:hover:bg-slate-800/45 transition-colors"
                            >
                              <td className="sticky left-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-3.5 py-2 border-r border-slate-200/70 dark:border-slate-800">
                                <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {row.nama}
                                </p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                                  {row.perner || '—'} · {row.posisi || '—'}
                                  {row.tl ? ` · ${row.tl}` : ''}
                                </p>
                              </td>
                              {currentRosterMonthData.dayHeaders.map((dh, idx) => {
                                const code = row.dailyCodes[idx] ?? '';
                                const isSelectedDay =
                                  rosterDay !== 'ALL' &&
                                  Number(rosterDay) === dh.day;
                                const highlightMatch =
                                  rosterShift !== 'ALL' &&
                                  matchesShiftFilter(code, rosterShift);
                                return (
                                  <td
                                    key={dh.day}
                                    className={`px-1 py-1.5 text-center ${
                                      isSelectedDay
                                        ? 'bg-blue-50/70 dark:bg-sky-500/15'
                                        : ''
                                    }`}
                                  >
                                    <span
                                      className={`inline-block min-w-[30px] px-1 py-0.5 rounded border text-[10px] font-semibold tabular-nums ${getShiftCellStyle(
                                        code
                                      )} ${
                                        highlightMatch
                                          ? 'ring-2 ring-blue-500 dark:ring-sky-400'
                                          : ''
                                      }`}
                                    >
                                      {code || '—'}
                                    </span>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Inline PDF Preview Modal */}
      {previewPdfDoc && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={previewPdfDoc.title}
          onClick={() => setPreviewPdfDoc(null)}
        >
          <div
            className="w-full max-w-4xl h-[85vh] flex flex-col bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {previewPdfDoc.title}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openProtectedUrl(previewPdfDoc.fileUrl)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tab Baru</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPdfDoc(null)}
                  aria-label="Tutup pratinjau PDF"
                  className="h-8 w-8 rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <iframe
              src={previewPdfDoc.previewUrl}
              title={previewPdfDoc.title}
              className="w-full flex-1 border-0"
            />
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {passwordModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Ubah Password Agent"
          onClick={() => setPasswordModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Ubah Password Akun Agent
              </h3>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                aria-label="Tutup dialog ubah password"
                className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSubmitPasswordChange} className="p-5 space-y-3.5">
              <div className="space-y-1">
                <label
                  htmlFor="agent-current-pw"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Password Saat Ini
                </label>
                <input
                  id="agent-current-pw"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="agent-new-pw"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Password Baru (min. 6 karakter)
                </label>
                <input
                  id="agent-new-pw"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="agent-confirm-pw"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Ulangi Password Baru
                </label>
                <input
                  id="agent-confirm-pw"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              {passwordFeedback && (
                <p
                  role="alert"
                  className={`text-xs font-medium px-3 py-2 rounded-lg border ${
                    passwordFeedback.type === 'ok'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-200'
                  }`}
                >
                  {passwordFeedback.text}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="h-9 px-4 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-xs font-semibold text-white hover:bg-[#173a7d] dark:hover:bg-blue-500 disabled:opacity-60"
                >
                  {passwordLoading ? 'Menyimpan...' : 'Simpan Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
