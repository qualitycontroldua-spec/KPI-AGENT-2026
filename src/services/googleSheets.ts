import { RawKpiRow } from '../types/kpi';
import { parseKpiCsv } from '../utils/kpiParser';

export const DEFAULT_PUBLIC_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/edit?gid=0#gid=0';

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/(?!e\/)([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export function buildPublicSheetCsvUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Accept raw spreadsheet ID directly
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) {
    return `https://docs.google.com/spreadsheets/d/${trimmed}/export?format=csv`;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsedUrl.protocol !== 'https:' || parsedUrl.hostname !== 'docs.google.com') {
    return null;
  }

  const gid =
    parsedUrl.searchParams.get('gid') ??
    parsedUrl.hash.match(/gid=([0-9]+)/)?.[1] ??
    null;

  // Handle "Publish to web" URLs: /spreadsheets/d/e/{PUB_ID}/pub...
  const pubMatch = parsedUrl.pathname.match(/\/spreadsheets\/d\/e\/([a-zA-Z0-9-_]+)/);
  if (pubMatch?.[1]) {
    const pubUrl = new URL(
      `https://docs.google.com/spreadsheets/d/e/${pubMatch[1]}/pub`
    );
    pubUrl.searchParams.set('output', 'csv');
    if (gid) {
      pubUrl.searchParams.set('gid', gid);
      pubUrl.searchParams.set('single', 'true');
    }
    return pubUrl.toString();
  }

  // Handle standard /spreadsheets/d/{ID}/... URLs via CORS-enabled export CSV endpoint
  const idMatch = parsedUrl.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (idMatch?.[1]) {
    const csvUrl = new URL(
      `https://docs.google.com/spreadsheets/d/${idMatch[1]}/export`
    );
    csvUrl.searchParams.set('format', 'csv');
    if (gid) {
      csvUrl.searchParams.set('gid', gid);
    }
    return csvUrl.toString();
  }

  return null;
}

export async function fetchPublicSheetCsv(input: string): Promise<{
  csvUrl: string;
  rows: RawKpiRow[];
}> {
  const csvUrl = buildPublicSheetCsvUrl(input);
  if (!csvUrl) {
    throw new Error(
      'Link Google Sheets tidak valid. Gunakan link Google Sheets publik (Publish to web CSV atau Bagikan untuk siapa saja).'
    );
  }

  const res = await fetch(csvUrl, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(
      `Gagal membaca Google Sheets (${res.status}). Pastikan file sudah diatur "Publikasikan ke web (CSV)" atau "Siapa saja yang memiliki link dapat melihat".`
    );
  }

  const text = await res.text();
  if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
    throw new Error(
      'Google Sheets masih bersifat privat. Aktifkan "Bagikan → Siapa saja yang memiliki link (Pelihat)" atau "File → Bagikan → Publikasikan ke web (CSV)".'
    );
  }

  const parsed = parseKpiCsv(text);
  if (parsed.error || parsed.rows.length === 0) {
    throw new Error(
      parsed.error ??
        'Format kolom Google Sheets tidak cocok. Pastikan header memiliki BULAN, PARAMETER, TARGET, PENCAPAIAN.'
    );
  }

  return { csvUrl, rows: parsed.rows };
}
