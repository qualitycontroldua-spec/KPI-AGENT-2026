export const OWNER_SESSION_STORAGE_KEY = 'qc2_owner_session_v1';
export const OWNER_CUSTOM_CODE_STORAGE_KEY = 'qc2_owner_custom_code_v1';

const OWNER_EMAIL_DIGEST = '0b516af7ed818183';
const DEFAULT_OWNER_CODE_DIGEST = '6a39d6dcf45d3e7d';

export const OWNER_EMAIL_MASKED_HINT = 'q***@gmail.com';

function computeDigest(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i * 31;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  );
}

export function hashOwnerEmail(email: string): string {
  return computeDigest(`qc2-owner-email:${email.trim().toLowerCase()}`);
}

export function hashOwnerCode(code: string): string {
  return computeDigest(`qc2-owner-code:${code.trim()}`);
}

export interface OwnerSession {
  email: string;
  emailDigest: string;
  codeDigest: string;
  verifiedAt: number;
}

function getExpectedCodeDigest(storage?: Pick<Storage, 'getItem'>): string {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    const custom = store?.getItem(OWNER_CUSTOM_CODE_STORAGE_KEY);
    if (custom && /^[0-9a-f]{16}$/.test(custom)) {
      return custom;
    }
  } catch {
    // Ignore storage read error
  }
  return DEFAULT_OWNER_CODE_DIGEST;
}

export function isOwnerEmailAuthorized(email: string): boolean {
  return hashOwnerEmail(email) === OWNER_EMAIL_DIGEST;
}

export function verifyOwnerCredentials(
  email: string,
  code: string,
  storage?: Pick<Storage, 'getItem' | 'setItem'>
): { ok: true; session: OwnerSession } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    return { ok: false, error: 'Masukkan email pemilik dashboard terlebih dahulu.' };
  }
  if (!isOwnerEmailAuthorized(normalizedEmail)) {
    return {
      ok: false,
      error: 'Email tersebut bukan pemilik resmi dashboard. Edit Teks hanya tersedia untuk pemilik email.',
    };
  }

  const trimmedCode = code.trim();
  if (!trimmedCode) {
    return { ok: false, error: 'Masukkan kode verifikasi pemilik.' };
  }

  const expectedCodeDigest = getExpectedCodeDigest(storage);
  const providedCodeDigest = hashOwnerCode(trimmedCode);
  if (providedCodeDigest !== expectedCodeDigest) {
    return {
      ok: false,
      error: 'Kode verifikasi pemilik tidak sesuai.',
    };
  }

  const session: OwnerSession = {
    email: normalizedEmail,
    emailDigest: OWNER_EMAIL_DIGEST,
    codeDigest: providedCodeDigest,
    verifiedAt: Date.now(),
  };

  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.setItem(OWNER_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage write error
  }

  return { ok: true, session };
}

export function loadActiveOwnerSession(
  storage?: Pick<Storage, 'getItem'>
): OwnerSession | null {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    const raw = store?.getItem(OWNER_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OwnerSession>;
    if (
      !parsed ||
      typeof parsed.email !== 'string' ||
      parsed.emailDigest !== OWNER_EMAIL_DIGEST ||
      hashOwnerEmail(parsed.email) !== OWNER_EMAIL_DIGEST
    ) {
      return null;
    }
    const expectedCode = getExpectedCodeDigest(store);
    if (parsed.codeDigest !== expectedCode) {
      return null;
    }
    return {
      email: parsed.email,
      emailDigest: parsed.emailDigest,
      codeDigest: parsed.codeDigest,
      verifiedAt: typeof parsed.verifiedAt === 'number' ? parsed.verifiedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearOwnerSession(
  storage?: Pick<Storage, 'removeItem'>
): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.removeItem(OWNER_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
}

export function updateOwnerAccessCode(
  currentSession: OwnerSession | null,
  newCode: string,
  storage?: Pick<Storage, 'getItem' | 'setItem'>
): { ok: true; session: OwnerSession } | { ok: false; error: string } {
  if (!currentSession || currentSession.emailDigest !== OWNER_EMAIL_DIGEST) {
    return { ok: false, error: 'Verifikasi pemilik diperlukan sebelum mengubah kode akses.' };
  }
  const trimmed = newCode.trim();
  if (trimmed.length < 4) {
    return { ok: false, error: 'Kode akses baru minimal 4 karakter.' };
  }

  const nextCodeDigest = hashOwnerCode(trimmed);
  const nextSession: OwnerSession = {
    ...currentSession,
    codeDigest: nextCodeDigest,
    verifiedAt: Date.now(),
  };

  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.setItem(OWNER_CUSTOM_CODE_STORAGE_KEY, nextCodeDigest);
    store?.setItem(OWNER_SESSION_STORAGE_KEY, JSON.stringify(nextSession));
  } catch {
    // Ignore storage write error
  }

  return { ok: true, session: nextSession };
}
