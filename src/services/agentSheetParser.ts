import { MONTHS_ORDER } from '../types/kpi';
import { parseCsvLine } from '../utils/kpiParser';
import { DEFAULT_PUBLIC_SHEET_URL, extractSpreadsheetId } from './googleSheets';

export const AGENT_SHEET_NAME = 'KPI_AGENT_DETAIL';

export function buildAgentSheetCsvUrl(
  spreadsheetUrlOrId: string = DEFAULT_PUBLIC_SHEET_URL,
  sheetName: string = AGENT_SHEET_NAME
): string | null {
  const id = extractSpreadsheetId(spreadsheetUrlOrId);
  if (!id) return null;
  const url = new URL(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq`);
  url.searchParams.set('tqx', 'out:csv');
  url.searchParams.set('sheet', sheetName);
  return url.toString();
}

export const DEFAULT_AGENT_SHEET_CSV_URL =
  buildAgentSheetCsvUrl(DEFAULT_PUBLIC_SHEET_URL, AGENT_SHEET_NAME) ??
  'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/gviz/tq?tqx=out:csv&sheet=KPI_AGENT_DETAIL';

export interface AgentMonthlyMetric {
  bulan: string;
  kehadiranRaw: string;
  kehadiranVal: number | null;
  keterlambatanRaw: string;
  keterlambatanVal: number | null;
  avgConsumeRaw: string;
  avgConsumeVal: number | null;
  qmsRaw: string;
  qmsVal: number | null;
  pnpRaw: string;
  pnpVal: number | null;
  totalRaw: string;
  totalVal: number | null;
  hasData: boolean;
}

export interface AgentRecord {
  no: number;
  nama: string;
  tl: string;
  avgConsumeYtdRaw: string;
  avgConsumeYtdVal: number | null;
  kpiIndicatorRaw: string;
  kpiIndicatorVal: number | null;
  competenceRaw: string;
  competenceVal: number | null;
  hasilYtdRaw: string;
  hasilYtdVal: number | null;
  rank: number | null;
  tenure: string;
  ket: string;
  consistencyHitCount: number;
  consistencyTotalCount: number;
  months: Record<string, AgentMonthlyMetric>;
}

export interface TeamLeaderAggregate {
  tl: string;
  agentCount: number;
  avgHasilYtd: number | null;
  avgConsumeYtd: number | null;
  topAgentName: string | null;
  topAgentHasil: number | null;
}

export interface AgentSheetDataset {
  agents: AgentRecord[];
  teamLeaders: string[];
  teamLeaderStats: TeamLeaderAggregate[];
  availableMonths: string[];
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

export function parseAgentSheetCsv(csvText: string): AgentSheetDataset {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    throw new Error('Sheet "KPI_AGENT_DETAIL" kosong atau tidak memiliki baris data.');
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toUpperCase().trim());
  const noIdx = headers.findIndex((h) => h === 'NO');
  const namaIdx = headers.findIndex((h) => h === 'NAMA');
  const tlIdx = headers.findIndex((h) => h === 'TL');

  if (noIdx === -1 || namaIdx === -1 || tlIdx === -1) {
    throw new Error(
      'Format header sheet "KPI_AGENT_DETAIL" tidak sesuai (harus memiliki kolom NO, NAMA, TL).'
    );
  }

  if (headers.some((h) => h === 'PERNER' || h === 'POSISI')) {
    throw new Error(
      'Sheet yang terbaca bukan "KPI_AGENT_DETAIL" melainkan sheet Support/QAD/PNP.'
    );
  }

  // Locate each month block dynamically by header "JANUARI KEHADIRAN", falling back to 3 + m*11
  const monthStartIndices: number[] = MONTHS_ORDER.map((bulan, mIdx) => {
    const exact = headers.findIndex((h) => h.startsWith(`${bulan} KEHADIRAN`));
    return exact !== -1 ? exact : 3 + mIdx * 11;
  });

  const avgConsumeYtdIdx =
    headers.findIndex((h) => h.includes('INDIKATOR A AVG. CONSUME')) !== -1
      ? headers.findIndex((h) => h.includes('INDIKATOR A AVG. CONSUME'))
      : 135;
  const kpiIndicatorIdx =
    headers.findIndex((h) => h === 'AVG. CONSUME (100%)') !== -1
      ? headers.findIndex((h) => h === 'AVG. CONSUME (100%)')
      : 139;
  const hasilYtdIdx =
    headers.findIndex((h) => h === 'HASIL') !== -1
      ? headers.findIndex((h) => h === 'HASIL')
      : 154;
  const rankIdx =
    headers.findIndex((h) => h === 'RANK') !== -1
      ? headers.findIndex((h) => h === 'RANK')
      : 156;
  const tenureIdx =
    headers.findIndex((h) => h === 'TENUR') !== -1
      ? headers.findIndex((h) => h === 'TENUR')
      : 157;
  const ketIdx =
    headers.findIndex((h) => h === 'KET') !== -1
      ? headers.findIndex((h) => h === 'KET')
      : 158;
  const competenceTotalIdx = 146;
  const consistencyStartIdx =
    headers.findIndex((h) => h.startsWith('CONSISTENCY')) !== -1
      ? headers.findIndex((h) => h.startsWith('CONSISTENCY'))
      : 160;

  const agents: AgentRecord[] = [];
  const activeMonthsSet = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const noRaw = (cols[noIdx] ?? '').trim();
    const nama = (cols[namaIdx] ?? '').trim();
    const tl = (cols[tlIdx] ?? '').trim();

    if (!/^\d+$/.test(noRaw) || !nama) {
      continue;
    }

    const months: Record<string, AgentMonthlyMetric> = {};
    for (let mIdx = 0; mIdx < MONTHS_ORDER.length; mIdx++) {
      const bulan = MONTHS_ORDER[mIdx];
      const base = monthStartIndices[mIdx];
      const kehadiranRaw = (cols[base] ?? '').trim();
      const keterlambatanRaw = (cols[base + 2] ?? '').trim();
      const avgConsumeRaw = (cols[base + 4] ?? '').trim();
      const qmsRaw = (cols[base + 6] ?? '').trim();
      const pnpRaw = (cols[base + 8] ?? '').trim();
      const totalRaw = (cols[base + 10] ?? '').trim();

      const hasData = Boolean(
        kehadiranRaw || avgConsumeRaw || qmsRaw || pnpRaw || totalRaw
      );
      if (hasData) {
        activeMonthsSet.add(bulan);
      }

      months[bulan] = {
        bulan,
        kehadiranRaw,
        kehadiranVal: parseIndoNumber(kehadiranRaw),
        keterlambatanRaw,
        keterlambatanVal: parseIndoNumber(keterlambatanRaw),
        avgConsumeRaw,
        avgConsumeVal: parseIndoNumber(avgConsumeRaw),
        qmsRaw,
        qmsVal: parseIndoNumber(qmsRaw),
        pnpRaw,
        pnpVal: parseIndoNumber(pnpRaw),
        totalRaw,
        totalVal: parseIndoNumber(totalRaw),
        hasData,
      };
    }

    let consistencyHitCount = 0;
    let consistencyTotalCount = 0;
    for (let c = 0; c < 12; c++) {
      const val = (cols[consistencyStartIdx + c] ?? '').trim();
      if (val === '1' || val === '0') {
        consistencyTotalCount++;
        if (val === '1') consistencyHitCount++;
      }
    }

    const rankParsed = parseIndoNumber(cols[rankIdx] ?? '');

    agents.push({
      no: Number.parseInt(noRaw, 10),
      nama,
      tl: tl || 'Tidak diketahui',
      avgConsumeYtdRaw: (cols[avgConsumeYtdIdx] ?? '').trim(),
      avgConsumeYtdVal: parseIndoNumber(cols[avgConsumeYtdIdx] ?? ''),
      kpiIndicatorRaw: (cols[kpiIndicatorIdx] ?? '').trim(),
      kpiIndicatorVal: parseIndoNumber(cols[kpiIndicatorIdx] ?? ''),
      competenceRaw: (cols[competenceTotalIdx] ?? '').trim(),
      competenceVal: parseIndoNumber(cols[competenceTotalIdx] ?? ''),
      hasilYtdRaw: (cols[hasilYtdIdx] ?? '').trim(),
      hasilYtdVal: parseIndoNumber(cols[hasilYtdIdx] ?? ''),
      rank: rankParsed !== null ? Math.round(rankParsed) : null,
      tenure: (cols[tenureIdx] ?? '').trim(),
      ket: (cols[ketIdx] ?? '').trim(),
      consistencyHitCount,
      consistencyTotalCount,
      months,
    });
  }

  if (agents.length === 0) {
    throw new Error('Tidak ada data agent valid yang ditemukan di sheet "agent".');
  }

  const tlMap = new Map<string, AgentRecord[]>();
  for (const agent of agents) {
    const list = tlMap.get(agent.tl) ?? [];
    list.push(agent);
    tlMap.set(agent.tl, list);
  }

  const teamLeaders = Array.from(tlMap.keys()).sort((a, b) => a.localeCompare(b));
  const teamLeaderStats: TeamLeaderAggregate[] = teamLeaders
    .map((tl) => {
      const members = tlMap.get(tl) ?? [];
      const hasilVals = members
        .map((m) => m.hasilYtdVal)
        .filter((v): v is number => v !== null);
      const consumeVals = members
        .map((m) => m.avgConsumeYtdVal)
        .filter((v): v is number => v !== null);

      const topMember = [...members]
        .filter((m) => m.hasilYtdVal !== null)
        .sort((a, b) => (b.hasilYtdVal ?? 0) - (a.hasilYtdVal ?? 0))[0];

      return {
        tl,
        agentCount: members.length,
        avgHasilYtd:
          hasilVals.length > 0
            ? Number(
                (
                  hasilVals.reduce((acc, v) => acc + v, 0) / hasilVals.length
                ).toFixed(2)
              )
            : null,
        avgConsumeYtd:
          consumeVals.length > 0
            ? Number(
                (
                  consumeVals.reduce((acc, v) => acc + v, 0) / consumeVals.length
                ).toFixed(1)
              )
            : null,
        topAgentName: topMember?.nama ?? null,
        topAgentHasil: topMember?.hasilYtdVal ?? null,
      };
    })
    .sort((a, b) => (b.avgHasilYtd ?? 0) - (a.avgHasilYtd ?? 0));

  const availableMonths = MONTHS_ORDER.filter((m) => activeMonthsSet.has(m));

  return {
    agents,
    teamLeaders,
    teamLeaderStats,
    availableMonths,
  };
}

export async function fetchAgentSheetCsv(
  spreadsheetUrlOrId: string = DEFAULT_PUBLIC_SHEET_URL,
  sheetName: string = AGENT_SHEET_NAME
): Promise<{ csvUrl: string; dataset: AgentSheetDataset }> {
  const csvUrl = buildAgentSheetCsvUrl(spreadsheetUrlOrId, sheetName);
  if (!csvUrl) {
    throw new Error('Link Google Sheets untuk data AGENT tidak valid.');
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
    dataset: parseAgentSheetCsv(text),
  };
}
