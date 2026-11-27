import { MONTHS_ORDER } from '../types/kpi';
import { parseCsvLine } from '../utils/kpiParser';
import { buildAgentSheetCsvUrl } from './agentSheetParser';
import { DEFAULT_PUBLIC_SHEET_URL } from './googleSheets';

export const PNP_SHEET_NAME = 'PNP';

export function buildPnpSheetCsvUrl(
  spreadsheetUrlOrId: string = DEFAULT_PUBLIC_SHEET_URL,
  sheetName: string = PNP_SHEET_NAME
): string | null {
  return buildAgentSheetCsvUrl(spreadsheetUrlOrId, sheetName);
}

export interface PnpMonthlyEntry {
  bulan: string;
  scoreRaw: string;
  scoreVal: number | null;
  nilaiRaw: string;
  nilaiVal: number | null;
  hasData: boolean;
}

export interface PnpRecord {
  no: number;
  nama: string;
  atasan: string;
  posisi: string;
  avgScore: number | null;
  passCount: number;
  filledMonthsCount: number;
  passRate: number | null;
  months: Record<string, PnpMonthlyEntry>;
}

export interface PnpMonthlyAggregate {
  bulan: string;
  participantCount: number;
  avgScore: number | null;
  passCount: number;
  passRate: number | null;
}

export interface PnpGroupAggregate {
  name: string;
  memberCount: number;
  avgScore: number | null;
  passRate: number | null;
}

export interface PnpSheetDataset {
  records: PnpRecord[];
  positions: string[];
  superiors: string[];
  availableMonths: string[];
  monthlyTrends: PnpMonthlyAggregate[];
  atasanStats: PnpGroupAggregate[];
  positionStats: PnpGroupAggregate[];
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

export function parsePnpSheetCsv(csvText: string): PnpSheetDataset {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    throw new Error('Sheet "PNP" kosong atau tidak memiliki baris data.');
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toUpperCase().trim());
  const noIdx = headers.findIndex((h) => h === 'NO');
  const namaIdx = headers.findIndex((h) => h === 'NAMA');
  const atasanIdx = headers.findIndex((h) => h === 'ATASAN');
  const posisiIdx = headers.findIndex((h) => h === 'POSISI');

  if (noIdx === -1 || namaIdx === -1) {
    throw new Error(
      'Format header sheet "PNP" tidak sesuai (harus memiliki kolom NO dan NAMA).'
    );
  }

  if (headers.some((h) => h.includes('KEHADIRAN') || h === 'TL' || h === 'PERNER')) {
    throw new Error(
      'Sheet yang terbaca bukan sheet "PNP" melainkan sheet KPI.'
    );
  }

  // Dynamically locate each month's score column & paired Nilai column
  const monthColumnMap: Record<
    string,
    { scoreIdx: number; nilaiIdx: number } | null
  > = {};
  for (const bulan of MONTHS_ORDER) {
    const scoreIdx = headers.findIndex(
      (h) => h === bulan || h.includes(bulan)
    );
    if (scoreIdx === -1) {
      monthColumnMap[bulan] = null;
    } else {
      const nextHeader = headers[scoreIdx + 1] ?? '';
      const nilaiIdx = nextHeader.includes('NILAI') ? scoreIdx + 1 : -1;
      monthColumnMap[bulan] = { scoreIdx, nilaiIdx };
    }
  }

  const records: PnpRecord[] = [];
  const activeMonthsSet = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const noRaw = (cols[noIdx] ?? '').trim();
    const nama = (cols[namaIdx] ?? '').trim();
    const atasan =
      atasanIdx !== -1 ? (cols[atasanIdx] ?? '').trim() : '';
    const posisi =
      posisiIdx !== -1 ? (cols[posisiIdx] ?? '').trim() : '';

    if (!/^\d+$/.test(noRaw) || !nama) {
      continue;
    }

    const months: Record<string, PnpMonthlyEntry> = {};
    const scores: number[] = [];
    let passCount = 0;
    let filledMonthsCount = 0;

    for (const bulan of MONTHS_ORDER) {
      const mapping = monthColumnMap[bulan];
      if (!mapping) {
        months[bulan] = {
          bulan,
          scoreRaw: '',
          scoreVal: null,
          nilaiRaw: '',
          nilaiVal: null,
          hasData: false,
        };
        continue;
      }

      const scoreRaw = (cols[mapping.scoreIdx] ?? '').trim();
      const scoreVal = parseIndoNumber(scoreRaw);
      const nilaiRaw =
        mapping.nilaiIdx !== -1 ? (cols[mapping.nilaiIdx] ?? '').trim() : '';
      const nilaiVal = parseIndoNumber(nilaiRaw);
      const hasData = scoreVal !== null;

      if (hasData) {
        activeMonthsSet.add(bulan);
        scores.push(scoreVal);
        filledMonthsCount++;
        if (nilaiVal === 1 || (nilaiVal === null && scoreVal >= 95)) {
          passCount++;
        }
      }

      months[bulan] = {
        bulan,
        scoreRaw,
        scoreVal,
        nilaiRaw,
        nilaiVal,
        hasData,
      };
    }

    const avgScore =
      scores.length > 0
        ? Number((scores.reduce((acc, v) => acc + v, 0) / scores.length).toFixed(2))
        : null;
    const passRate =
      filledMonthsCount > 0
        ? Number(((passCount / filledMonthsCount) * 100).toFixed(1))
        : null;

    records.push({
      no: Number.parseInt(noRaw, 10),
      nama,
      atasan: atasan || 'Tidak diketahui',
      posisi: posisi || 'Agent',
      avgScore,
      passCount,
      filledMonthsCount,
      passRate,
      months,
    });
  }

  if (records.length === 0) {
    throw new Error('Tidak ada data personel valid yang ditemukan di sheet "PNP".');
  }

  const availableMonths = MONTHS_ORDER.filter((m) => activeMonthsSet.has(m));

  const monthlyTrends: PnpMonthlyAggregate[] = availableMonths.map((bulan) => {
    const participants = records.filter((r) => r.months[bulan]?.hasData);
    const vals = participants
      .map((r) => r.months[bulan]?.scoreVal)
      .filter((v): v is number => v !== null);
    const pass = participants.filter(
      (r) =>
        r.months[bulan]?.nilaiVal === 1 ||
        (r.months[bulan]?.nilaiVal === null && (r.months[bulan]?.scoreVal ?? 0) >= 95)
    ).length;

    return {
      bulan,
      participantCount: participants.length,
      avgScore:
        vals.length > 0
          ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2))
          : null,
      passCount: pass,
      passRate:
        participants.length > 0
          ? Number(((pass / participants.length) * 100).toFixed(1))
          : null,
    };
  });

  const buildGroupStats = (
    groupKeyFn: (r: PnpRecord) => string
  ): PnpGroupAggregate[] => {
    const map = new Map<string, PnpRecord[]>();
    for (const r of records) {
      const key = groupKeyFn(r);
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return Array.from(map.entries())
      .map(([name, members]) => {
        const avgs = members
          .map((m) => m.avgScore)
          .filter((v): v is number => v !== null);
        const totalPass = members.reduce((a, b) => a + b.passCount, 0);
        const totalFilled = members.reduce((a, b) => a + b.filledMonthsCount, 0);
        return {
          name,
          memberCount: members.length,
          avgScore:
            avgs.length > 0
              ? Number((avgs.reduce((a, b) => a + b, 0) / avgs.length).toFixed(2))
              : null,
          passRate:
            totalFilled > 0
              ? Number(((totalPass / totalFilled) * 100).toFixed(1))
              : null,
        };
      })
      .sort((a, b) => (b.avgScore ?? 0) - (a.avgScore ?? 0));
  };

  const positionOrder = ['Supervisor', 'Team Leader', 'QAD', 'Support', 'Agent'];
  const positions = Array.from(new Set(records.map((r) => r.posisi))).sort(
    (a, b) => {
      const ia = positionOrder.indexOf(a);
      const ib = positionOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    }
  );
  const superiors = Array.from(new Set(records.map((r) => r.atasan))).sort((a, b) =>
    a.localeCompare(b)
  );

  return {
    records,
    positions,
    superiors,
    availableMonths,
    monthlyTrends,
    atasanStats: buildGroupStats((r) => r.atasan),
    positionStats: buildGroupStats((r) => r.posisi),
  };
}

export async function fetchPnpSheetCsv(
  spreadsheetUrlOrId: string = DEFAULT_PUBLIC_SHEET_URL,
  sheetName: string = PNP_SHEET_NAME
): Promise<{ csvUrl: string; dataset: PnpSheetDataset }> {
  const csvUrl = buildPnpSheetCsvUrl(spreadsheetUrlOrId, sheetName);
  if (!csvUrl) {
    throw new Error('Link Google Sheets untuk data PNP tidak valid.');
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
    dataset: parsePnpSheetCsv(text),
  };
}
