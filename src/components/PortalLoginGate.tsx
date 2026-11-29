import { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  Users,
} from 'lucide-react';
import { useThemeMode } from './ThemeModeContext';
import { OWNER_EMAIL_MASKED_HINT } from '../services/ownerAuth';
import {
  PortalSession,
  detectInitialPortalTab,
  enterNonAgentPortal,
  loginAgentWithPerner,
} from '../services/portalAuth';

interface PortalLoginGateProps {
  onAuthenticated: (session: PortalSession) => void;
  onAuthenticatedOwner: (
    email: string,
    code: string
  ) => { ok: true } | { ok: false; error: string };
}

export function PortalLoginGate({
  onAuthenticated,
  onAuthenticatedOwner,
}: PortalLoginGateProps) {
  const { themeMode, toggleThemeMode } = useThemeMode();
  const [activeTab, setActiveTab] = useState<'agent' | 'non-agent'>(() =>
    detectInitialPortalTab()
  );

  // Agent form state
  const [identifier, setIdentifier] = useState('');
  const [agentPassword, setAgentPassword] = useState('');
  const [showAgentPassword, setShowAgentPassword] = useState(false);
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  // Non-Agent / Owner form state
  const [nonAgentMode, setNonAgentMode] = useState<'viewer' | 'owner'>('viewer');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerCode, setOwnerCode] = useState('');
  const [nonAgentLoading, setNonAgentLoading] = useState(false);
  const [nonAgentError, setNonAgentError] = useState<string | null>(null);

  const handleAgentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAgentError(null);
    if (!identifier.trim()) {
      setAgentError('Masukkan PERNER atau NIK Anda terlebih dahulu.');
      return;
    }
    if (!agentPassword.trim()) {
      setAgentError('Masukkan password akun agent Anda.');
      return;
    }

    setAgentLoading(true);
    try {
      const session = await loginAgentWithPerner(identifier, agentPassword);
      onAuthenticated(session);
    } catch (err) {
      setAgentError(
        err instanceof Error
          ? err.message
          : 'Login gagal. Periksa kembali PERNER/NIK dan password Anda.'
      );
    } finally {
      setAgentLoading(false);
    }
  };

  const handleViewerEnter = async () => {
    setNonAgentError(null);
    setNonAgentLoading(true);
    try {
      const session = await enterNonAgentPortal();
      onAuthenticated(session);
    } catch (err) {
      setNonAgentError(
        err instanceof Error ? err.message : 'Gagal membuka mode Non-Agent.'
      );
    } finally {
      setNonAgentLoading(false);
    }
  };

  const handleOwnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNonAgentError(null);
    const verified = onAuthenticatedOwner(ownerEmail, ownerCode);
    if (!verified.ok) {
      setNonAgentError(verified.error);
      return;
    }
    setNonAgentLoading(true);
    try {
      const session = await enterNonAgentPortal();
      onAuthenticated(session);
    } catch (err) {
      setNonAgentError(
        err instanceof Error ? err.message : 'Gagal membuka sesi admin.'
      );
    } finally {
      setNonAgentLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 transition-colors">
      {/* Top Bar */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3 py-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-[#0f295c] dark:bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow-xs shrink-0">
            QC2
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              Activity QC2 · Portal Operasional
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Akses Terpadu Agent &amp; Manajemen · 2026
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleThemeMode}
          aria-pressed={themeMode === 'dark'}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          {themeMode === 'dark' ? (
            <Moon className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
          ) : (
            <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
          )}
          <span>{themeMode === 'dark' ? 'Mode Dark' : 'Mode Light'}</span>
        </button>
      </header>

      {/* Center Login Card */}
      <main className="flex-1 flex items-center justify-center py-6">
        <div className="w-full max-w-lg bg-white/82 dark:bg-slate-900/82 backdrop-blur-xl border border-white/80 dark:border-slate-700/75 rounded-2xl shadow-xl overflow-hidden">
          {/* Role Switcher Tabs */}
          <div className="p-2 bg-slate-100/80 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('agent');
                setNonAgentError(null);
              }}
              className={`h-10 px-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                activeTab === 'agent'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-sky-300 shadow-xs border border-slate-200/80 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Login Agent QC2</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('non-agent');
                setAgentError(null);
              }}
              className={`h-10 px-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                activeTab === 'non-agent'
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-sky-300 shadow-xs border border-slate-200/80 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Non-Agent &amp; Admin</span>
            </button>
          </div>

          {activeTab === 'agent' ? (
            <form onSubmit={handleAgentSubmit} className="p-5 sm:p-6 space-y-5">
              <div className="space-y-1">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  Portal Mandiri Agent QC2
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Masuk dengan <strong>PERNER</strong> atau <strong>NIK</strong> untuk melihat ringkasan KPI, PNP, sisa cuti, absensi, arsip CCM pribadi, serta jadwal shift untuk pengajuan Tudin/Tusift.
                </p>
              </div>

              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="agent-identifier"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    PERNER / NIK
                  </label>
                  <input
                    id="agent-identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      setAgentError(null);
                    }}
                    placeholder="Contoh: 110125"
                    className="w-full h-10 px-3 text-sm bg-white/85 dark:bg-slate-800/85 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="agent-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="agent-password"
                      type={showAgentPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={agentPassword}
                      onChange={(e) => {
                        setAgentPassword(e.target.value);
                        setAgentError(null);
                      }}
                      placeholder="Masukkan password akun agent"
                      className="w-full h-10 pl-3 pr-10 text-sm bg-white/85 dark:bg-slate-800/85 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAgentPassword((prev) => !prev)}
                      aria-label={
                        showAgentPassword
                          ? 'Sembunyikan password'
                          : 'Tampilkan password'
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showAgentPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Gunakan password default tim QC2 atau password baru yang sudah Anda ubah.
                  </p>
                </div>
              </div>

              {agentError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/40 rounded-lg px-3 py-2"
                >
                  {agentError}
                </p>
              )}

              <button
                type="submit"
                disabled={agentLoading}
                className="w-full h-10 px-4 rounded-xl bg-[#0f295c] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173a7d] dark:hover:bg-blue-500 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {agentLoading
                    ? 'Memverifikasi PERNER...'
                    : 'Masuk ke Dashboard Saya'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <div className="p-5 sm:p-6 space-y-5">
              <div className="space-y-1">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                  Akses Dashboard Non-Agent &amp; Admin
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Tim <strong>SPV, Team Leader, Support, &amp; QAD</strong> dapat membuka seluruh modul dalam mode lihat, sedangkan pengeditan teks &amp; link tetap dikunci untuk pemilik ({OWNER_EMAIL_MASKED_HINT}).
                </p>
              </div>

              {/* Sub-mode switch: Viewer vs Owner */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70">
                <button
                  type="button"
                  onClick={() => {
                    setNonAgentMode('viewer');
                    setNonAgentError(null);
                  }}
                  className={`h-8 rounded-lg text-xs font-semibold transition-colors ${
                    nonAgentMode === 'viewer'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Non-Agent (Hanya Lihat)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNonAgentMode('owner');
                    setNonAgentError(null);
                  }}
                  className={`h-8 rounded-lg text-xs font-semibold transition-colors ${
                    nonAgentMode === 'owner'
                      ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-300 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Admin / Owner (Edit)
                </button>
              </div>

              {nonAgentMode === 'viewer' ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-slate-50/85 dark:bg-slate-800/55 border border-slate-200/80 dark:border-slate-700/70 p-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                      Hak Akses Non-Agent (Read-Only):
                    </p>
                    <p>
                      Bisa melihat seluruh 7 modul analitik, 4 divisi, pencarian global, dan pratinjau data live. Tombol <strong>Edit Teks</strong>, pengaturan link <strong>07. Settings</strong>, dan ekspor CSV tetap memerlukan verifikasi email pemilik.
                    </p>
                  </div>

                  {nonAgentError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/40 rounded-lg px-3 py-2"
                    >
                      {nonAgentError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={nonAgentLoading}
                    onClick={handleViewerEnter}
                    className="w-full h-10 px-4 rounded-xl bg-[#0f295c] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173a7d] dark:hover:bg-blue-500 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>
                      {nonAgentLoading
                        ? 'Membuka Dashboard...'
                        : 'Buka Dashboard Non-Agent (Semua Tab)'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleOwnerSubmit} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="gate-owner-email"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Email Pemilik
                    </label>
                    <input
                      id="gate-owner-email"
                      type="email"
                      autoComplete="email"
                      value={ownerEmail}
                      onChange={(e) => {
                        setOwnerEmail(e.target.value);
                        setNonAgentError(null);
                      }}
                      placeholder="Masukkan email pemilik dashboard"
                      className="w-full h-10 px-3 text-sm bg-white/85 dark:bg-slate-800/85 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="gate-owner-code"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Kode Verifikasi Admin
                    </label>
                    <input
                      id="gate-owner-code"
                      type="password"
                      autoComplete="current-password"
                      value={ownerCode}
                      onChange={(e) => {
                        setOwnerCode(e.target.value);
                        setNonAgentError(null);
                      }}
                      placeholder="Masukkan kode verifikasi"
                      className="w-full h-10 px-3 text-sm bg-white/85 dark:bg-slate-800/85 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  {nonAgentError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/40 rounded-lg px-3 py-2"
                    >
                      {nonAgentError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={nonAgentLoading}
                    className="w-full h-10 px-4 rounded-xl bg-[#0f295c] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173a7d] dark:hover:bg-blue-500 disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {nonAgentLoading
                        ? 'Memverifikasi Admin...'
                        : 'Verifikasi Owner & Masuk Dashboard'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center py-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
        <Lock className="h-3 w-3" aria-hidden="true" />
        <span>
          Portal Agent hanya menampilkan resume pribadi &amp; jadwal shift operasional.
        </span>
      </footer>
    </div>
  );
}
