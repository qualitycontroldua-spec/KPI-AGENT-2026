export function maskSpreadsheetUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes('docs.google.com')) {
      const match = parsed.pathname.match(/(\/spreadsheets\/d\/|\/document\/d\/|\/presentation\/d\/|\/forms\/d\/|\/file\/d\/)([^/]+)(.*)/);
      if (match) {
        const prefix = match[1];
        const docId = match[2];
        const maskedId =
          docId.length > 6
            ? `${docId.slice(0, 3)}${'*'.repeat(16)}${docId.slice(-3)}`
            : '*'.repeat(16);
        const tail = parsed.search || parsed.hash ? '/********' : '/****';
        return `${parsed.origin}${prefix}${maskedId}${tail}`;
      }
    }

    const host = parsed.origin;
    const maskedPath = parsed.pathname && parsed.pathname !== '/' ? '/****************' : '';
    const maskedQuery = parsed.search ? '?****' : '';
    return `${host}${maskedPath}${maskedQuery}`;
  } catch {
    if (trimmed.length <= 8) {
      return '*'.repeat(trimmed.length);
    }
    return `${trimmed.slice(0, 4)}${'*'.repeat(16)}${trimmed.slice(-4)}`;
  }
}

export function isAllowedExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function openProtectedUrl(rawUrl: string): boolean {
  if (!isAllowedExternalUrl(rawUrl)) return false;
  if (typeof window === 'undefined') return false;
  window.open(rawUrl.trim(), '_blank', 'noopener,noreferrer');
  return true;
}
