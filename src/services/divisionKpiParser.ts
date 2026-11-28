import { MONTHS_ORDER } from '../types/kpi';
import { parseCsvLine } from '../utils/kpiParser';
import { buildAgentSheetCsvUrl } from './agentSheetParser';
import { DEFAULT_PUBLIC_SHEET_URL } from './googleSheets';

export type DivisionKpiType = 'support' | 'qad' | 'team-leader' | 'supervisor';

export const DIVISION_KPI_SHEET_NAMES: Record<DivisionKpiType, string> = {
  support: 'KPI_SUPPORT',
  qad: 'KPI_QAD',
  'team-leader': 'KPI_TEAM_LEADER',
  supervisor: 'KPI_SUPERVISOR',
};

export function buildDivisionKpiCsvUrl(
  type: DivisionKpiType,
  spreadsheetUrlOrId: string = DEFAULT_PUBLIC_SHEET_URL
): string | null {
  return buildAgentSheetCsvUrl(spreadsheetUrlOrId, DIVISION_KPI_SHEET_NAMES[type]);
}

export interface DivisionKpiParameterMetric {
  key: string;
  label: string;
  weightLabel: string;
  rawValue: string;
  weightedRaw: string;
  weightedVal: number | null;
  isTargetColumn: boolean;
}

export interface DivisionKpiMonthlyEntry {
  bulan: string;
  metrics: DivisionKpiParameterMetric[];
  totalRaw: string;
  totalVal: number | null;
  hasData: boolean;
}

export interface DivisionKpiRecord {
  no: number;
  nama: string;
  atasan: string;
  perner: string;
  posisi: string;
  finalRaw: string;
  finalVal: number | null;
  rank: number | null;
  consistencyHitCount: number;
  consistencyTotalCount: number;
  months: Record<string, DivisionKpiMonthlyEntry>;
}

export interface DivisionKpiMonthlyAggregate {
  bulan: string;
  participantCount: number;
  avgTotal: number | null;
  minTotal: number | null;
  maxTotal: number | null;
}

export interface DivisionKpiParameterDefinition {
  key: string;
  label: string;
  weightLabel: string;
  isTargetColumn: boolean;
}

export interface DivisionKpiDataset {
  type: DivisionKpiType;
  sheetName: string;
  records: DivisionKpiRecord[];
  availableMonths: string[];
  parameters: DivisionKpiParameterDefinition[];
  monthlyTrends: DivisionKpiMonthlyAggregate[];
}

function parseIndoNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/%/g, '').replace(/\s+/g, '');
  if (!cleaned || cleaned === '-' || cleaned === '—') return null;
  let normalized = cleaned;
  if (normalized.includes(',') && normalized.includes('.')) {
    normalized = normalized.replace(/\./g, '').replace(',', '.');
  } else if (normalized.includes(',')) {
    normalized = normalized.replace(',', '.');
  }
  const num = Number.parseFloat(normalized);
  return Number.isFinite(num) ? num : null;
}

interface MonthBlockTemplate {
  bulan: string;
  totalIdx: number;
  columns: {
    key: string;
    label: string;
    weightLabel: string;
    valueIdx: number;
    weightedIdx: number | null;
    isTargetColumn: boolean;
  }[];
}

function normalizeMetricDescriptor(rawHeader: string, bulan: string): {
  key: string;
  label: string;
  weightLabel: string;
  isTargetColumn: boolean;
} {
  let clean = rawHeader.trim();
  const monthPrefixRegex = new RegExp(`^${bulan}\\s+`, 'i');
  clean = clean.replace(monthPrefixRegex, '').trim();

  const weightMatch = clean.match(/\(\s*(\d+(?:[.,]\d+)?%?)\s*\)\s*$/);
  const rawWeight = weightMatch ? weightMatch[1] : '';
  const weightLabel = rawWeight
    ? rawWeight.endsWith('%')
      ? rawWeight
      : `${rawWeight}%`
    : '';
  const withoutWeight = clean
    .replace(/\s*\(\s*\d+(?:[.,]\d+)?%?\s*\)\s*$/, '')
    .trim();
  const normalizedKey = withoutWeight.replace(/\s+/g, ' ').toUpperCase();
  const isTargetColumn = normalizedKey === 'TARGET TAPPING';

  const friendlyNames: Record<string, string> = {
    'KEHADIRAN INDIVIDU': 'Kehadiran Individu',
    KETERLAMBATAN: 'Keterlambatan',
    'KETERLAMBATAN PRIBADI': 'Keterlambatan Pribadi',
    'KEHADIRAN TEAM': 'Kehadiran Team',
    'KETERLAMBATAN TEAM': 'Keterlambatan Team',
    'PRODUCT & PROCEDURE TEST PRIBADI': 'PnP Pribadi',
    'PRODUCT & PROCEDURE TEST TEAM': 'PnP Team',
    'PENCAPAIAN TEAM': 'Pencapaian Team',
    'CONSISTENCY PERFORMANCE TEAM': 'Consistency Performance Team',
    'CCM ACTIVITY': 'CCM Activity',
    'SHARING KNOWLEDGE KEPADA TL DAN AGENT': 'Sharing Knowledge (TL & Agent)',
    'PEMBUATAN LAPORAN': 'Pembuatan Laporan',
    'SLA REKAP DATA PERFORMANSI': 'SLA Rekap Data Performansi',
    'AKURASI DATA PERFORMANSI': 'Akurasi Data Performansi',
    'PROSES ADMINISTRATIF CCM': 'Proses Administratif CCM',
    'RESPON TIME': 'Respon Time',
    'PENCAPAIAN TARGET LAYANAN': 'Pencapaian Target Layanan',
    'PENYELESAIAN LAPORAN': 'Penyelesaian Laporan',
    'TARGET TAPPING': 'Target Tapping',
    TAPPING: 'Tapping',
    'EFEKTIFITAS IMPROVEMENT BUDDY': 'Efektifitas Improvement Buddy',
    'PENCAPAIAN TARGET QUALITY LAYANAN': 'Pencapaian Target Quality Layanan',
    'AKURASI TAPPING': 'Akurasi Tapping',
    'IMPLEMENTASI REKOMENDASI & TINDAK LANJUT HASIL DARI QCO':
      'Implementasi Rekomendasi & Tindak Lanjut QCO',
    KALIBRASI: 'Kalibrasi',
  };

  return {
    key: normalizedKey,
    label: friendlyNames[normalizedKey] ?? withoutWeight,
    weightLabel,
    isTargetColumn,
  };
}

export function parseDivisionKpiCsv(
  csvText: string,
  type: DivisionKpiType
): DivisionKpiDataset {
  const sheetName = DIVISION_KPI_SHEET_NAMES[type];
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    throw new Error(`Sheet "${sheetName}" kosong atau tidak memiliki baris data.`);
  }

  const rawHeaders = parseCsvLine(lines[0]);
  const headers = rawHeaders.map((h) => h.toUpperCase().trim());

  const noIdx = headers.findIndex((h) => h === 'NO');
  const namaIdx = headers.findIndex((h) => h === 'NAMA');
  const atasanIdx = headers.findIndex((h) => h === 'ATASAN');
  const pernerIdx = headers.findIndex((h) => h === 'PERNER');
  const posisiIdx = headers.findIndex((h) => h === 'POSISI');

  if (noIdx === -1 || namaIdx === -1 || pernerIdx === -1 || posisiIdx === -1) {
    throw new Error(
      `Format header sheet "${sheetName}" tidak sesuai (harus memiliki kolom NO, NAMA, PERNER, POSISI).`
    );
  }

  // Strict sheet-fingerprint guard to prevent silent sheet swaps
  const hasSupportSignals = headers.some(
    (h) =>
      h.includes('SLA REKAP DATA PERFORMANSI') ||
      h.includes('PROSES ADMINISTRATIF CCM') ||
      h.includes('PENYELESAIAN LAPORAN')
  );
  const hasQadSignals = headers.some(
    (h) =>
      h.includes('TARGET TAPPING') ||
      h.includes('KALIBRASI') ||
      h.includes('IMPROVEMENT BUDDY')
  );
  const hasLeaderTeamSignals = headers.some(
    (h) =>
      h.includes('KEHADIRAN TEAM') ||
      h.includes('PENCAPAIAN TEAM') ||
      h.includes('CONSISTENCY PERFORMANCE TEAM') ||
      h.includes('CCM ACTIVITY')
  );
  const hasSupervisorSignals = headers.some(
    (h) =>
      h.includes('SHARING KNOWLEDGE') ||
      h.includes('PEMBUATAN LAPORAN')
  );

  if (type === 'support') {
    if (hasQadSignals || hasLeaderTeamSignals || hasSupervisorSignals || !hasSupportSignals) {
      throw new Error(
        `Sheet yang terbaca tidak sesuai struktur "${sheetName}" (pastikan tab Google Sheets bernama KPI_SUPPORT).`
      );
    }
  } else if (type === 'qad') {
    if (hasSupportSignals || hasLeaderTeamSignals || hasSupervisorSignals || !hasQadSignals) {
      throw new Error(
        `Sheet yang terbaca tidak sesuai struktur "${sheetName}" (pastikan tab Google Sheets bernama KPI_QAD).`
      );
    }
  } else if (type === 'team-leader') {
    if (hasSupportSignals || hasQadSignals || hasSupervisorSignals || !hasLeaderTeamSignals) {
      throw new Error(
        `Sheet yang terbaca tidak sesuai struktur "${sheetName}" (pastikan tab Google Sheets bernama KPI_TEAM_LEADER).`
      );
    }
  } else {
    if (hasSupportSignals || hasQadSignals || !hasSupervisorSignals) {
      throw new Error(
        `Sheet yang terbaca tidak sesuai struktur "${sheetName}" (pastikan tab Google Sheets bernama KPI_SUPERVISOR).`
      );
    }
  }

  // Locate month blocks dynamically
  const monthBlocks: MonthBlockTemplate[] = [];
  const paramDefsMap = new Map<string, DivisionKpiParameterDefinition>();

  for (const bulan of MONTHS_ORDER) {
    const startIdx = headers.findIndex((h) =>
      h.startsWith(`${bulan} KEHADIRAN`)
    );
    if (startIdx === -1) continue;

    let totalIdx = -1;
    for (let c = startIdx + 1; c < Math.min(headers.length, startIdx + 24); c++) {
      if (headers[c] === 'TOTAL') {
        totalIdx = c;
        break;
      }
    }
    if (totalIdx === -1) continue;

    const columns: MonthBlockTemplate['columns'] = [];
    for (let c = startIdx; c < totalIdx; c++) {
      const h = headers[c];
      if (!h || h === '%') continue;

      const descriptor = normalizeMetricDescriptor(rawHeaders[c] ?? h, bulan);
      const nextIsPct = c + 1 < totalIdx && headers[c + 1] === '%';
      const weightedIdx = nextIsPct ? c + 1 : null;

      columns.push({
        ...descriptor,
        valueIdx: c,
        weightedIdx,
      });

      if (!paramDefsMap.has(descriptor.key)) {
        paramDefsMap.set(descriptor.key, {
          key: descriptor.key,
          label: descriptor.label,
          weightLabel: descriptor.weightLabel,
          isTargetColumn: descriptor.isTargetColumn,
        });
      } else if (descriptor.weightLabel && !paramDefsMap.get(descriptor.key)?.weightLabel) {
        const existing = paramDefsMap.get(descriptor.key)!;
        existing.weightLabel = descriptor.weightLabel;
      }

      if (nextIsPct) {
        c += 1;
      }
    }

    monthBlocks.push({
      bulan,
      totalIdx,
      columns,
    });
  }

  const finalIdx = headers.findIndex(
    (h) => h === 'HASIL' || h.startsWith('FINAL PENCAPAIAN')
  );
  const rankIdx = headers.findIndex((h) => h === 'RANK');
  const consistencyStartIdx = headers.findIndex((h) =>
    h.startsWith('CONSISTENCY')
  );

  const records: DivisionKpiRecord[] = [];
  const activeMonthsSet = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const noRaw = (cols[noIdx] ?? '').trim();
    const nama = (cols[namaIdx] ?? '').trim();

    if (!/^\d+$/.test(noRaw) || !nama) {
      continue;
    }

    const atasan = atasanIdx !== -1 ? (cols[atasanIdx] ?? '').trim() : '';
    const perner = (cols[pernerIdx] ?? '').trim();
    const posisi = (cols[posisiIdx] ?? '').trim();

    const months: Record<string, DivisionKpiMonthlyEntry> = {};

    for (const block of monthBlocks) {
      const totalRaw = (cols[block.totalIdx] ?? '').trim();
      const totalVal = parseIndoNumber(totalRaw);
      const metrics: DivisionKpiParameterMetric[] = block.columns.map((col) => {
        const rawValue = (cols[col.valueIdx] ?? '').trim();
        const weightedRaw =
          col.weightedIdx !== null
            ? (cols[col.weightedIdx] ?? '').trim()
            : col.isTargetColumn
              ? ''
              : rawValue;
        const weightedVal = col.isTargetColumn
          ? null
          : parseIndoNumber(weightedRaw);

        return {
          key: col.key,
          label: col.label,
          weightLabel: col.weightLabel,
          rawValue,
          weightedRaw,
          weightedVal,
          isTargetColumn: col.isTargetColumn,
        };
      });

      const hasData =
        totalVal !== null || metrics.some((m) => m.rawValue.length > 0);
      if (hasData) {
        activeMonthsSet.add(block.bulan);
      }

      months[block.bulan] = {
        bulan: block.bulan,
        metrics,
        totalRaw,
        totalVal,
        hasData,
      };
    }

    let consistencyHitCount = 0;
    let consistencyTotalCount = 0;
    if (consistencyStartIdx !== -1) {
      for (let c = 0; c < 12; c++) {
        const val = (cols[consistencyStartIdx + c] ?? '').trim();
        if (val === '1' || val === '0') {
          consistencyTotalCount++;
          if (val === '1') consistencyHitCount++;
        }
      }
    }

    let finalRaw = finalIdx !== -1 ? (cols[finalIdx] ?? '').trim() : '';
    let finalVal = parseIndoNumber(finalRaw);
    if (finalVal === null) {
      const monthTotals = Object.values(months)
        .map((m) => m.totalVal)
        .filter((v): v is number => v !== null);
      if (monthTotals.length > 0) {
        finalVal = Number(
          (monthTotals.reduce((a, b) => a + b, 0) / monthTotals.length).toFixed(2)
        );
        finalRaw = `${finalVal}%`;
      }
    }
    const rankParsed = rankIdx !== -1 ? parseIndoNumber(cols[rankIdx] ?? '') : null;

    const defaultPosisi =
      type === 'support'
        ? 'SUPPORT'
        : type === 'qad'
          ? 'QAD'
          : type === 'team-leader'
            ? 'TEAM LEADER'
            : 'SUPERVISOR';

    records.push({
      no: Number.parseInt(noRaw, 10),
      nama,
      atasan: atasan || 'Tidak diketahui',
      perner,
      posisi: posisi || defaultPosisi,
      finalRaw,
      finalVal,
      rank: rankParsed !== null ? Math.round(rankParsed) : null,
      consistencyHitCount,
      consistencyTotalCount,
      months,
    });
  }

  if (records.length === 0) {
    throw new Error(
      `Tidak ada data personel valid yang ditemukan di sheet "${sheetName}".`
    );
  }

  // Deterministic rank fallback if sheet does not include a RANK column yet
  if (records.some((r) => r.rank === null && r.finalVal !== null)) {
    const sortedForRank = [...records]
      .filter((r) => r.finalVal !== null)
      .sort((a, b) => (b.finalVal ?? 0) - (a.finalVal ?? 0) || a.no - b.no);
    sortedForRank.forEach((rec, idx) => {
      if (rec.rank === null) {
        rec.rank = idx + 1;
      }
    });
  }

  const availableMonths = MONTHS_ORDER.filter((m) => activeMonthsSet.has(m));

  const monthlyTrends: DivisionKpiMonthlyAggregate[] = availableMonths.map(
    (bulan) => {
      const vals = records
        .map((r) => r.months[bulan]?.totalVal ?? null)
        .filter((v): v is number => v !== null);

      return {
        bulan,
        participantCount: vals.length,
        avgTotal:
          vals.length > 0
            ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2))
            : null,
        minTotal: vals.length > 0 ? Math.min(...vals) : null,
        maxTotal: vals.length > 0 ? Math.max(...vals) : null,
      };
    }
  );

  return {
    type,
    sheetName,
    records,
    availableMonths,
    parameters: Array.from(paramDefsMap.values()),
    monthlyTrends,
  };
}

export async function fetchDivisionKpiCsv(
  type: DivisionKpiType,
  spreadsheetUrlOrId: string = DEFAULT_PUBLIC_SHEET_URL
): Promise<{ csvUrl: string; dataset: DivisionKpiDataset }> {
  const sheetName = DIVISION_KPI_SHEET_NAMES[type];
  const csvUrl = buildDivisionKpiCsvUrl(type, spreadsheetUrlOrId);
  if (!csvUrl) {
    throw new Error(`Link Google Sheets untuk "${sheetName}" tidak valid.`);
  }

  const res = await fetch(`${csvUrl}&_ts=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(
      `Gagal membaca sheet "${sheetName}" (${res.status}). Pastikan file dibuka untuk publik.`
    );
  }

  const text = await res.text();
  if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
    throw new Error(
      `Sheet "${sheetName}" masih bersifat privat. Aktifkan akses lihat untuk siapa saja.`
    );
  }

  return {
    csvUrl,
    dataset: parseDivisionKpiCsv(text, type),
  };
}
