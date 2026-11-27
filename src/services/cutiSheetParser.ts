import { MONTHS_ORDER } from '../types/kpi';
import { parseCsvLine } from '../utils/kpiParser';

export const REKAP_CUTI_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/13IRW5MLIagDZKYAruMdlGzMHu6N1KYJA/edit?usp=drivesdk&ouid=110160671851427405541&rtpof=true&sd=true';

export const REKAP_CUTI_SPREADSHEET_ID = '13IRW5MLIagDZKYAruMdlGzMHu6N1KYJA';
export const RESUME_ALL_CUTI_GID = '1434460168';
export const DETAIL_CUTI_GID = '1701023135';

const MONTH_ALIAS_MAP: Record<string, string> = {
  JAN: 'JANUARI',
  JANUARI: 'JANUARI',
  FEB: 'FEBRUARI',
  FEBRUARI: 'FEBRUARI',
  MAR: 'MARET',
  MARET: 'MARET',
  APR: 'APRIL',
  APRIL: 'APRIL',
  MEI: 'MEI',
  JUN: 'JUNI',
  JUNI: 'JUNI',
  JUL: 'JULI',
  JULI: 'JULI',
  AGU: 'AGUSTUS',
  AGUSTUS: 'AGUSTUS',
  SEP: 'SEPTEMBER',
  SEPTEMBER: 'SEPTEMBER',
  OKT: 'OKTOBER',
  OKTOBER: 'OKTOBER',
  NOV: 'NOVEMBER',
  NOVEMBER: 'NOVEMBER',
  DES: 'DESEMBER',
  DESEMBER: 'DESEMBER',
};

export interface CutiMonthlyEntry {
  month: string;
  tglCuti: string;
  cutiDays: number;
  cudakDays: number;
  hasActivity: boolean;
}

export type CutiBalanceStatus = 'habis' | 'menipis' | 'tersedia';

export interface DetailCutiRecord {
  no: number;
  nama: string;
  tl: string;
  perner: string;
  layanan: string;
  jabatan: string;
  awalJoin: string;
  awalKontrak: string;
  akhirKontrak: string;
  terakhirCuti: string;
  jatahTotal: number;
  terpakaiTotal: number;
  sisaTotal: number;
  janFebJatah: number;
  janFebTerpakai: number;
  janFebSisa: number;
  marSepJatah: number;
  marSepTerpakai: number;
  marSepSisa: number;
  totalCudak: number;
  status: CutiBalanceStatus;
  months: Record<string, CutiMonthlyEntry>;
}

export interface CutiMonthlyAggregate {
  month: string;
  totalCutiDays: number;
  totalCudakDays: number;
  combinedDays: number;
  personnelCount: number;
}

export interface CutiGroupAggregate {
  name: string;
  count: number;
  totalJatah: number;
  totalTerpakai: number;
  totalSisa: number;
  avgSisa: number;
  habisCount: number;
  menipisCount: number;
}

export interface ResumeCutiPerson {
  no: number;
  nama: string;
  awalKontrak: string;
  akhirKontrak: string;
  janFebTerpakai: number;
  janFebSisa: number;
  marSepTerpakai: number;
  marSepSisa: number;
  totalTerpakai: number;
  sisaCuti: number;
  terakhirCuti: string;
}

export interface ResumeCutiGroup {
  groupName: string;
  records: ResumeCutiPerson[];
  totalSisa: number;
  totalTerpakai: number;
  avgSisa: number;
  habisCount: number;
}

export interface RekapCutiDataset {
  records: DetailCutiRecord[];
  availableMonths: string[];
  monthlyAggregates: CutiMonthlyAggregate[];
  tlStats: CutiGroupAggregate[];
  jabatanStats: CutiGroupAggregate[];
  totalPersonnel: number;
  totalJatah: number;
  totalTerpakai: number;
  totalSisa: number;
  totalCudak: number;
  avgSisa: number;
  habisCount: number;
  menipisCount: number;
  tersediaCount: number;
  rosterUpdateNote: string | null;
  cudakFootnote: string | null;
  resumeGroups: ResumeCutiGroup[];
}

export function buildCutiCsvUrl(
  gid: string,
  spreadsheetId = REKAP_CUTI_SPREADSHEET_ID
): string {
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${encodeURIComponent(
    gid
  )}`;
}

function parseCutiNum(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function normalizeCutiMonth(raw: string): string | null {
  const key = raw.trim().toUpperCase().replace(/[^A-Z]/g, '');
  return MONTH_ALIAS_MAP[key] ?? null;
}

export function classifySisaStatus(sisa: number): CutiBalanceStatus {
  if (sisa <= 0) return 'habis';
  if (sisa <= 3) return 'menipis';
  return 'tersedia';
}

export interface ParsedDetailCuti {
  records: DetailCutiRecord[];
  availableMonths: string[];
  monthlyAggregates: CutiMonthlyAggregate[];
  tlStats: CutiGroupAggregate[];
  jabatanStats: CutiGroupAggregate[];
  totalPersonnel: number;
  totalJatah: number;
  totalTerpakai: number;
  totalSisa: number;
  totalCudak: number;
  avgSisa: number;
  habisCount: number;
  menipisCount: number;
  tersediaCount: number;
}

export function parseDetailCutiCsv(csvText: string): ParsedDetailCuti {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length < 4) {
    throw new Error('Sheet "Detail Cuti Fresh 2026" kosong atau belum lengkap.');
  }

  const rows = lines.map((l) => parseCsvLine(l));

  // Locate primary header row containing NAMA, TL, PERNER, JABATAN
  const topHeaderIdx = rows.findIndex(
    (cells) =>
      cells.some((c) => c.trim().toUpperCase() === 'NAMA') &&
      cells.some((c) => c.trim().toUpperCase() === 'PERNER') &&
      cells.some((c) => c.trim().toUpperCase() === 'JABATAN')
  );

  if (topHeaderIdx === -1 || topHeaderIdx + 2 >= rows.length) {
    throw new Error(
      'Header "Detail Cuti Fresh 2026" tidak sesuai (kolom NAMA / PERNER / JABATAN tidak ditemukan).'
    );
  }

  const topRow = rows[topHeaderIdx];
  const monthRow = rows[topHeaderIdx + 1];
  const subHeaderRow = rows[topHeaderIdx + 2];

  const colOf = (name: string): number =>
    topRow.findIndex((c) => c.trim().toUpperCase() === name);

  const colNo = Math.max(0, colOf('NO'));
  const colNama = colOf('NAMA');
  const colTl = colOf('TL');
  const colPerner = colOf('PERNER');
  const colLayanan = colOf('LAYANAN');
  const colJabatan = colOf('JABATAN');
  const colAwalJoin = colOf('AWAL JOIN');
  const colTerakhir = colOf('TERAKHIR CUTI');

  // Identify month triplets (TGL CUTI | CUTI | CUDAK) from monthRow + subHeaderRow
  const monthColumns: Array<{
    month: string;
    tglCol: number;
    cutiCol: number;
    cudakCol: number;
  }> = [];

  for (let c = 0; c < monthRow.length; c++) {
    const normalizedMonth = normalizeCutiMonth(monthRow[c] ?? '');
    if (!normalizedMonth) continue;
    const sub0 = (subHeaderRow[c] ?? '').trim().toUpperCase();
    const sub1 = (subHeaderRow[c + 1] ?? '').trim().toUpperCase();
    const sub2 = (subHeaderRow[c + 2] ?? '').trim().toUpperCase();
    if (sub0.includes('TGL') || sub1 === 'CUTI' || sub2 === 'CUDAK') {
      monthColumns.push({
        month: normalizedMonth,
        tglCol: c,
        cutiCol: c + 1,
        cudakCol: c + 2,
      });
    }
  }

  // Locate summary ALL block columns (cols 10..12 or fallback trailing ALL)
  const allStartCol = topRow.findIndex(
    (c, idx) => idx < 20 && c.trim().toUpperCase() === 'ALL'
  );
  const trailingAllCol = topRow.findIndex(
    (c, idx) => idx > 20 && c.trim().toUpperCase() === 'ALL'
  );

  const jatahCol = allStartCol !== -1 ? allStartCol : 10;
  const terpakaiCol = allStartCol !== -1 ? allStartCol + 1 : 11;
  const sisaCol = allStartCol !== -1 ? allStartCol + 2 : 12;

  const janFebCol = topRow.findIndex((c) =>
    c.trim().toUpperCase().includes('JANUARI - FEBRUARI')
  );
  const marSepCol = topRow.findIndex((c) =>
    c.trim().toUpperCase().includes('MARET')
  );

  const records: DetailCutiRecord[] = [];

  for (let r = topHeaderIdx + 3; r < rows.length; r++) {
    const cells = rows[r];
    const noVal = parseCutiNum(cells[colNo]);
    const nama = (cells[colNama] ?? '').trim();
    if (noVal === null || !nama) continue;

    const tl = (colTl >= 0 ? cells[colTl] : '')?.trim() || '—';
    const perner = (colPerner >= 0 ? cells[colPerner] : '')?.trim() || '—';
    const layanan = (colLayanan >= 0 ? cells[colLayanan] : '')?.trim() || 'Quality Control 2';
    const jabatan = (colJabatan >= 0 ? cells[colJabatan] : '')?.trim() || 'Agent';
    const awalJoin = (colAwalJoin >= 0 ? cells[colAwalJoin] : '')?.trim() || '—';
    const awalKontrak = (cells[7] ?? '').trim() || '—';
    const akhirKontrak = (cells[8] ?? '').trim() || '—';
    const terakhirCuti = (colTerakhir >= 0 ? cells[colTerakhir] : '')?.trim() || 'Belum Cuti';

    const months: Record<string, CutiMonthlyEntry> = {};
    let computedCuti = 0;
    let totalCudak = 0;

    for (const mc of monthColumns) {
      const tglCuti = (cells[mc.tglCol] ?? '').trim();
      const cutiDays = parseCutiNum(cells[mc.cutiCol]) ?? 0;
      const cudakDays = parseCutiNum(cells[mc.cudakCol]) ?? 0;
      computedCuti += cutiDays;
      totalCudak += cudakDays;

      months[mc.month] = {
        month: mc.month,
        tglCuti,
        cutiDays,
        cudakDays,
        hasActivity: Boolean(tglCuti) || cutiDays > 0 || cudakDays > 0,
      };
    }

    const jatahTotal = parseCutiNum(cells[jatahCol]) ?? 12;
    const terpakaiTotal =
      parseCutiNum(cells[terpakaiCol]) ??
      (trailingAllCol !== -1 ? parseCutiNum(cells[trailingAllCol]) : null) ??
      computedCuti + totalCudak;
    const sisaTotal =
      parseCutiNum(cells[sisaCol]) ??
      (trailingAllCol !== -1 ? parseCutiNum(cells[trailingAllCol + 1]) : null) ??
      jatahTotal - terpakaiTotal;

    const jfBase = janFebCol !== -1 ? janFebCol : 13;
    const msBase = marSepCol !== -1 ? marSepCol : 16;

    const janFebJatah = parseCutiNum(cells[jfBase]) ?? 2;
    const janFebTerpakai = parseCutiNum(cells[jfBase + 1]) ?? 0;
    const janFebSisa = parseCutiNum(cells[jfBase + 2]) ?? Math.max(0, janFebJatah - janFebTerpakai);

    const marSepJatah = parseCutiNum(cells[msBase]) ?? 8;
    const marSepTerpakai = parseCutiNum(cells[msBase + 1]) ?? 0;
    const marSepSisa = parseCutiNum(cells[msBase + 2]) ?? Math.max(0, marSepJatah - marSepTerpakai);

    records.push({
      no: noVal,
      nama,
      tl,
      perner,
      layanan,
      jabatan,
      awalJoin,
      awalKontrak,
      akhirKontrak,
      terakhirCuti,
      jatahTotal,
      terpakaiTotal,
      sisaTotal,
      janFebJatah,
      janFebTerpakai,
      janFebSisa,
      marSepJatah,
      marSepTerpakai,
      marSepSisa,
      totalCudak,
      status: classifySisaStatus(sisaTotal),
      months,
    });
  }

  if (records.length === 0) {
    throw new Error('Tidak ada baris personel yang berhasil dibaca dari "Detail Cuti Fresh 2026".');
  }

  const availableMonths = monthColumns
    .map((m) => m.month)
    .sort((a, b) => MONTHS_ORDER.indexOf(a as (typeof MONTHS_ORDER)[number]) - MONTHS_ORDER.indexOf(b as (typeof MONTHS_ORDER)[number]));

  const monthlyAggregates: CutiMonthlyAggregate[] = availableMonths.map((month) => {
    let totalCutiDays = 0;
    let totalCudakDays = 0;
    let personnelCount = 0;
    for (const rec of records) {
      const entry = rec.months[month];
      if (!entry) continue;
      totalCutiDays += entry.cutiDays;
      totalCudakDays += entry.cudakDays;
      if (entry.hasActivity) personnelCount++;
    }
    return {
      month,
      totalCutiDays,
      totalCudakDays,
      combinedDays: totalCutiDays + totalCudakDays,
      personnelCount,
    };
  });

  const buildGroupAggregates = (
    keyFn: (r: DetailCutiRecord) => string
  ): CutiGroupAggregate[] => {
    const map = new Map<string, DetailCutiRecord[]>();
    for (const rec of records) {
      const k = keyFn(rec);
      const list = map.get(k) ?? [];
      list.push(rec);
      map.set(k, list);
    }
    return Array.from(map.entries())
      .map(([name, group]) => {
        const totalJatah = group.reduce((a, b) => a + b.jatahTotal, 0);
        const totalTerpakai = group.reduce((a, b) => a + b.terpakaiTotal, 0);
        const totalSisa = group.reduce((a, b) => a + b.sisaTotal, 0);
        return {
          name,
          count: group.length,
          totalJatah,
          totalTerpakai,
          totalSisa,
          avgSisa: group.length > 0 ? totalSisa / group.length : 0,
          habisCount: group.filter((g) => g.sisaTotal <= 0).length,
          menipisCount: group.filter((g) => g.sisaTotal >= 1 && g.sisaTotal <= 3).length,
        };
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  };

  const totalPersonnel = records.length;
  const totalJatah = records.reduce((a, b) => a + b.jatahTotal, 0);
  const totalTerpakai = records.reduce((a, b) => a + b.terpakaiTotal, 0);
  const totalSisa = records.reduce((a, b) => a + b.sisaTotal, 0);
  const totalCudak = records.reduce((a, b) => a + b.totalCudak, 0);

  return {
    records,
    availableMonths,
    monthlyAggregates,
    tlStats: buildGroupAggregates((r) => r.tl),
    jabatanStats: buildGroupAggregates((r) => r.jabatan),
    totalPersonnel,
    totalJatah,
    totalTerpakai,
    totalSisa,
    totalCudak,
    avgSisa: totalPersonnel > 0 ? totalSisa / totalPersonnel : 0,
    habisCount: records.filter((r) => r.status === 'habis').length,
    menipisCount: records.filter((r) => r.status === 'menipis').length,
    tersediaCount: records.filter((r) => r.status === 'tersedia').length,
  };
}

export interface ParsedResumeAllCuti {
  rosterUpdateNote: string | null;
  cudakFootnote: string | null;
  groups: ResumeCutiGroup[];
}

export function parseResumeAllCutiCsv(csvText: string): ParsedResumeAllCuti {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length < 5) {
    throw new Error('Sheet "Resume ALL" kosong atau tidak valid.');
  }

  const rows = lines.map((l) => parseCsvLine(l));

  let rosterUpdateNote: string | null = null;
  let cudakFootnote: string | null = null;

  for (const cells of rows) {
    for (const c of cells) {
      const trimmed = c.trim();
      if (!rosterUpdateNote && /update\s+s\.?d/i.test(trimmed)) {
        rosterUpdateNote = trimmed;
      }
      if (!cudakFootnote && /cudak\s*=/i.test(trimmed)) {
        cudakFootnote = trimmed;
      }
    }
  }

  // Locate horizontal band header rows where "TERAKHIR CUTI" appears
  const bandHeaderRowIndices: number[] = [];
  for (let r = 0; r < rows.length; r++) {
    if (rows[r].some((c) => c.trim().toUpperCase() === 'TERAKHIR CUTI')) {
      bandHeaderRowIndices.push(r);
    }
  }

  if (bandHeaderRowIndices.length === 0) {
    throw new Error('Header grup "Resume ALL" tidak ditemukan.');
  }

  const groups: ResumeCutiGroup[] = [];

  for (let bIdx = 0; bIdx < bandHeaderRowIndices.length; bIdx++) {
    const headerRowIdx = bandHeaderRowIndices[bIdx];
    const nextBandRowIdx =
      bIdx + 1 < bandHeaderRowIndices.length
        ? bandHeaderRowIndices[bIdx + 1]
        : rows.length;

    const headerCells = rows[headerRowIdx];
    const subHeaderRowIdx =
      headerRowIdx + 1 < nextBandRowIdx &&
      rows[headerRowIdx + 1].some((c) => c.trim().toUpperCase() === 'AWAL')
        ? headerRowIdx + 1
        : headerRowIdx;

    // Each block in Resume ALL has "TERAKHIR CUTI" at tCol, and nameCol = tCol - 9
    const blockAnchors: Array<{ nameCol: number; groupName: string }> = [];
    for (let c = 0; c < headerCells.length; c++) {
      if (headerCells[c].trim().toUpperCase() === 'TERAKHIR CUTI') {
        const nameCol = Math.max(0, c - 9);
        const groupName = (headerCells[nameCol] ?? '').trim();
        if (groupName) {
          blockAnchors.push({ nameCol, groupName });
        }
      }
    }

    for (const anchor of blockAnchors) {
      const records: ResumeCutiPerson[] = [];
      for (let r = subHeaderRowIdx + 1; r < nextBandRowIdx; r++) {
        const cells = rows[r];
        const nama = (cells[anchor.nameCol] ?? '').trim();
        if (!nama || /cudak\s*=/i.test(nama)) continue;

        const awalKontrak = (cells[anchor.nameCol + 1] ?? '').trim() || '—';
        const akhirKontrak = (cells[anchor.nameCol + 2] ?? '').trim() || '—';
        const janFebTerpakai = parseCutiNum(cells[anchor.nameCol + 3]) ?? 0;
        const janFebSisa = parseCutiNum(cells[anchor.nameCol + 4]) ?? 0;
        const marSepTerpakai = parseCutiNum(cells[anchor.nameCol + 5]) ?? 0;
        const marSepSisa = parseCutiNum(cells[anchor.nameCol + 6]) ?? 0;
        const totalTerpakai = parseCutiNum(cells[anchor.nameCol + 7]) ?? 0;
        const sisaCuti = parseCutiNum(cells[anchor.nameCol + 8]) ?? 0;
        const terakhirCuti = (cells[anchor.nameCol + 9] ?? '').trim() || 'Belum Cuti';

        records.push({
          no: records.length + 1,
          nama,
          awalKontrak,
          akhirKontrak,
          janFebTerpakai,
          janFebSisa,
          marSepTerpakai,
          marSepSisa,
          totalTerpakai,
          sisaCuti,
          terakhirCuti,
        });
      }

      if (records.length > 0) {
        const totalSisa = records.reduce((a, b) => a + b.sisaCuti, 0);
        const totalTerpakai = records.reduce((a, b) => a + b.totalTerpakai, 0);
        groups.push({
          groupName: anchor.groupName,
          records,
          totalSisa,
          totalTerpakai,
          avgSisa: totalSisa / records.length,
          habisCount: records.filter((rec) => rec.sisaCuti <= 0).length,
        });
      }
    }
  }

  return {
    rosterUpdateNote,
    cudakFootnote,
    groups,
  };
}

async function fetchCsvText(url: string): Promise<string> {
  const separator = url.includes('?') ? '&' : '?';
  const res = await fetch(`${url}${separator}t=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(
      `Gagal membaca Google Sheets Rekap Sisa Cuti (HTTP ${res.status}).`
    );
  }
  const text = await res.text();
  const contentType = res.headers.get('content-type') ?? '';
  if (
    contentType.includes('text/html') ||
    text.trimStart().toLowerCase().startsWith('<!doctype html')
  ) {
    throw new Error(
      'File Google Sheets Rekap Sisa Cuti masih privat atau tidak dapat diakses publik.'
    );
  }
  return text;
}

export async function fetchRekapCutiSheets(): Promise<{
  detailUrl: string;
  resumeUrl: string;
  dataset: RekapCutiDataset;
}> {
  const detailUrl = buildCutiCsvUrl(DETAIL_CUTI_GID);
  const resumeUrl = buildCutiCsvUrl(RESUME_ALL_CUTI_GID);

  const [detailCsv, resumeCsv] = await Promise.all([
    fetchCsvText(detailUrl),
    fetchCsvText(resumeUrl),
  ]);

  const detail = parseDetailCutiCsv(detailCsv);
  const resume = parseResumeAllCutiCsv(resumeCsv);

  return {
    detailUrl,
    resumeUrl,
    dataset: {
      ...detail,
      rosterUpdateNote: resume.rosterUpdateNote,
      cudakFootnote: resume.cudakFootnote,
      resumeGroups: resume.groups,
    },
  };
}
