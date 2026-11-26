import { parseCsvLine } from '../utils/kpiParser';
import { buildPublicSheetCsvUrl } from './googleSheets';

export interface NumericColumnSummary {
  columnIndex: number;
  header: string;
  count: number;
  sum: number;
  average: number;
  min: number;
  max: number;
}

export interface CategoryBreakdownItem {
  label: string;
  count: number;
}

export interface GenericSheetDataset {
  headers: string[];
  rows: string[][];
  numericSummaries: NumericColumnSummary[];
  categoryColumnHeader: string | null;
  categoryBreakdown: CategoryBreakdownItem[];
}

function parseFlexibleNumber(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/%/g, '')
    .replace(/rp\.?/gi, '')
    .replace(/\s+/g, '');
  if (!cleaned) return null;
  // Reject values that look like dates (e.g. 26/11/2026 or 2026-11-26)
  if (/^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}$/.test(cleaned)) return null;

  let normalized = cleaned;
  if (normalized.includes(',') && normalized.includes('.')) {
    normalized = normalized.replace(/\./g, '').replace(',', '.');
  } else if (normalized.includes(',')) {
    normalized = normalized.replace(',', '.');
  }
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

export function parseGenericSheetCsv(csvText: string): GenericSheetDataset {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) {
    throw new Error('Spreadsheet kosong atau tidak memiliki baris header.');
  }

  const parsedLines = lines.map((line) => parseCsvLine(line));
  // Pick first non-empty line with >= 1 non-empty cell as header
  const headerIdx = parsedLines.findIndex((cells) =>
    cells.some((c) => c.trim().length > 0)
  );
  if (headerIdx === -1) {
    throw new Error('Header kolom tidak ditemukan di spreadsheet.');
  }

  const rawHeaders = parsedLines[headerIdx];
  const colCount = Math.max(
    rawHeaders.length,
    ...parsedLines.slice(headerIdx + 1).map((r) => r.length)
  );

  const headers = Array.from({ length: colCount }, (_, idx) => {
    const val = (rawHeaders[idx] ?? '').trim();
    return val || `Kolom ${idx + 1}`;
  });

  const rows = parsedLines
    .slice(headerIdx + 1)
    .map((cells) =>
      Array.from({ length: colCount }, (_, idx) => (cells[idx] ?? '').trim())
    )
    .filter((cells) => cells.some((c) => c.length > 0));

  const numericSummaries: NumericColumnSummary[] = [];
  for (let colIdx = 0; colIdx < headers.length; colIdx++) {
    const nums: number[] = [];
    for (const row of rows) {
      const parsed = parseFlexibleNumber(row[colIdx] ?? '');
      if (parsed !== null) nums.push(parsed);
    }
    // Treat as numeric summary if at least 2 rows and >= 50% of non-empty cells parse as numbers
    const nonEmptyCount = rows.filter((r) => (r[colIdx] ?? '').length > 0).length;
    if (nums.length >= 2 && nonEmptyCount > 0 && nums.length / nonEmptyCount >= 0.6) {
      const sum = nums.reduce((acc, v) => acc + v, 0);
      numericSummaries.push({
        columnIndex: colIdx,
        header: headers[colIdx],
        count: nums.length,
        sum,
        average: sum / nums.length,
        min: Math.min(...nums),
        max: Math.max(...nums),
      });
    }
  }

  // Pick a categorical column for chart breakdown (skip date-like or all-unique ID columns)
  let categoryColumnHeader: string | null = null;
  let categoryBreakdown: CategoryBreakdownItem[] = [];
  const numericIndices = new Set(numericSummaries.map((n) => n.columnIndex));
  const looksLikeDate = (v: string) =>
    /^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}$/.test(v.trim());

  for (let colIdx = 0; colIdx < headers.length; colIdx++) {
    if (numericIndices.has(colIdx)) continue;
    const counts = new Map<string, number>();
    let dateCount = 0;
    let nonEmpty = 0;
    for (const row of rows) {
      const val = (row[colIdx] ?? '').trim();
      if (!val) continue;
      nonEmpty++;
      if (looksLikeDate(val)) dateCount++;
      counts.set(val, (counts.get(val) ?? 0) + 1);
    }
    if (nonEmpty > 0 && dateCount / nonEmpty >= 0.5) continue;
    const hasRepeats = rows.length <= 2 || counts.size < nonEmpty;
    if (counts.size >= 2 && counts.size <= 12 && hasRepeats) {
      categoryColumnHeader = headers[colIdx];
      categoryBreakdown = Array.from(counts.entries())
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);
      break;
    }
  }

  return {
    headers,
    rows,
    numericSummaries: numericSummaries.slice(0, 4),
    categoryColumnHeader,
    categoryBreakdown,
  };
}

export async function fetchGenericPublicSheetCsv(
  input: string
): Promise<{ csvUrl: string; dataset: GenericSheetDataset }> {
  const csvUrl = buildPublicSheetCsvUrl(input);
  if (!csvUrl) {
    throw new Error('Link Google Spreadsheet tidak valid.');
  }

  const separator = csvUrl.includes('?') ? '&' : '?';
  const uncachedUrl = `${csvUrl}${separator}t=${Date.now()}`;
  const response = await fetch(uncachedUrl, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(
      `Spreadsheet belum dibuka untuk publik (HTTP ${response.status}).`
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  const text = await response.text();
  if (
    contentType.includes('text/html') ||
    text.trimStart().toLowerCase().startsWith('<!doctype html')
  ) {
    throw new Error(
      'Spreadsheet masih privat. Ubah akses Bagikan menjadi "Siapa saja yang memiliki link".'
    );
  }

  return {
    csvUrl,
    dataset: parseGenericSheetCsv(text),
  };
}
