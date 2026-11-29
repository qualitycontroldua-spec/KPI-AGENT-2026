import { useEffect, useRef, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { OWNER_EMAIL_MASKED_HINT } from '../services/ownerAuth';

interface OwnerAuthModalProps {
  open: boolean;
  reason: string;
  onClose: () => void;
  onVerify: (
    email: string,
    code: string
  ) => { ok: true } | { ok: false; error: string };
}

export function OwnerAuthModal({
  open,
  reason,
  onClose,
  onVerify,
}: OwnerAuthModalProps) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setEmail('');
      setCode('');
      setError(null);
      return;
    }
    const timer = window.setTimeout(() => {
      emailRef.current?.focus();
    }, 30);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onVerify(email, code);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-modal-title"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-white/75 dark:border-slate-700/70 rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-[#0f295c] dark:bg-[#09142c] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <Lock className="h-4 w-4 text-blue-100" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="owner-auth-modal-title"
                className="text-sm font-bold tracking-tight truncate"
              >
                Verifikasi Admin / Pemilik Dashboard
              </h2>
              <p className="text-[11px] text-blue-200 truncate">
                Akses terbatas untuk email resmi ({OWNER_EMAIL_MASKED_HINT})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog verifikasi"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-blue-100 hover:bg-white/10 hover:text-white shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="rounded-lg bg-amber-50/85 dark:bg-amber-950/45 border border-amber-200/80 dark:border-amber-500/35 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            {reason}
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label
                htmlFor="modal-owner-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Email Pemilik
              </label>
              <input
                ref={emailRef}
                id="modal-owner-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="Masukkan email pemilik dashboard"
                className="w-full h-10 px-3 text-sm bg-slate-50/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="modal-owner-code"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Kode Verifikasi Admin
              </label>
              <input
                id="modal-owner-code"
                type="password"
                autoComplete="current-password"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setError(null);
                }}
                placeholder="Masukkan kode verifikasi"
                className="w-full h-10 px-3 text-sm bg-slate-50/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/35 rounded-lg px-3 py-2"
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173a7d] dark:hover:bg-blue-500"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Verifikasi &amp; Lanjutkan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
