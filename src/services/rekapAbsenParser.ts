import { MONTHS_ORDER } from '../types/kpi';
import { parseCsvLine } from '../utils/kpiParser';

export const REKAP_ABSEN_FOLDER_URL =
  'https://drive.google.com/drive/folders/1_7n_entB4Dy65F2eLZYGCONOhfKT2l21?hl=ID';

export const ABSEN_SHEET_GIDS = {
  rekapTidakHadir: '1993263205',
  real: '1644495045',
  rekap: '1997704431',
} as const;

export interface RekapAbsenMonthFile {
  month: string;
  label: string;
  daysInMonth: number;
  fileId: string;
  fileUrl: string;
}

export const REKAP_ABSEN_MONTHLY_FILES: RekapAbsenMonthFile[] = [
  {
    month: 'JANUARI',
    label: 'Januari',
    daysInMonth: 31,
    fileId: '1yV2bpafR_LJvODKciB-yst1q9YkulpFB',
    fileUrl: 'https://drive.google.com/file/d/1yV2bpafR_LJvODKciB-yst1q9YkulpFB/view',
  },
  {
    month: 'FEBRUARI',
    label: 'Februari',
    daysInMonth: 28,
    fileId: '1oVBzqkzdx-0tZK2g-3oMt5OWfzMT6rsY',
    fileUrl: 'https://drive.google.com/file/d/1oVBzqkzdx-0tZK2g-3oMt5OWfzMT6rsY/view',
  },
  {
    month: 'MARET',
    label: 'Maret',
    daysInMonth: 31,
    fileId: '1W1ALb935yXVnnlXzaDI5eSgasv6XwR59',
    fileUrl: 'https://drive.google.com/file/d/1W1ALb935yXVnnlXzaDI5eSgasv6XwR59/view',
  },
  {
    month: 'APRIL',
    label: 'April',
    daysInMonth: 30,
    fileId: '1yoaMvG6ikOG94uGlXXX1MG3zdfWv4j5Y',
    fileUrl: 'https://drive.google.com/file/d/1yoaMvG6ikOG94uGlXXX1MG3zdfWv4j5Y/view',
  },
  {
    month: 'MEI',
    label: 'Mei',
    daysInMonth: 31,
    fileId: '1pFJEnMbnwJFkvcG-U6PIo8Im5y0pShz1',
    fileUrl: 'https://drive.google.com/file/d/1pFJEnMbnwJFkvcG-U6PIo8Im5y0pShz1/view',
  },
  {
    month: 'JUNI',
    label: 'Juni',
    daysInMonth: 30,
    fileId: '1HgbsMK4HCLo4h4Cg1dEFBzyV9SJTj46c',
    fileUrl: 'https://drive.google.com/file/d/1HgbsMK4HCLo4h4Cg1dEFBzyV9SJTj46c/view',
  },
  {
    month: 'JULI',
    label: 'Juli',
    daysInMonth: 31,
    fileId: '1GSQ4bEroy-UpBd4mBs_0Y4auAF6bnDIQ',
    fileUrl: 'https://drive.google.com/file/d/1GSQ4bEroy-UpBd4mBs_0Y4auAF6bnDIQ/view',
  },
  {
    month: 'AGUSTUS',
    label: 'Agustus',
    daysInMonth: 31,
    fileId: '1-0bI4drrJzPv8F8lD2Cpqi9OVKbvdTLZ',
    fileUrl: 'https://drive.google.com/file/d/1-0bI4drrJzPv8F8lD2Cpqi9OVKbvdTLZ/view',
  },
  {
    month: 'SEPTEMBER',
    label: 'September',
    daysInMonth: 30,
    fileId: '1w0DzvSQ3EA02wV8A2iMKObJ1_92uulrf',
    fileUrl: 'https://drive.google.com/file/d/1w0DzvSQ3EA02wV8A2iMKObJ1_92uulrf/view',
  },
  {
    month: 'OKTOBER',
    label: 'Oktober',
    daysInMonth: 31,
    fileId: '1SPoB8cIVXGuleVS8fqVTmQZvMqN8Jz9u',
    fileUrl: 'https://drive.google.com/file/d/1SPoB8cIVXGuleVS8fqVTmQZvMqN8Jz9u/view',
  },
  {
    month: 'NOVEMBER',
    label: 'November',
    daysInMonth: 30,
    fileId: '1E8L5_B6SmeZzMlxdbY0G1I730W3IofWD',
    fileUrl: 'https://drive.google.com/file/d/1E8L5_B6SmeZzMlxdbY0G1I730W3IofWD/view',
  },
];

export interface RekapAbsenPersonMonth {
  month: string;
  personKey: string;
  tl: string;
  nama: string;
  perner: string;
  posisi: string;
  hkRoster: number;
  hkRealisasi: number;
  prodRoster: number;
  prodRealisasi: number;
  libur: number;
  ctf: number;
  alpha: number;
  cudak: number;
  cik: number;
  cuti: number;
  opname: number;
  cm: number;
  wio: number;
  wfh: number;
  rotasi: number;
  resign: number;
  shiftAllowance: number;
  totalKetidakhadiran: number;
  attendanceRatePct: number;
}

export interface RekapAbsenDayHeader {
  day: number;
  dayName: string;
}

export interface RekapAbsenRealRow {
  month: string;
  no: number;
  personKey: string;
  nama: string;
  perner: string;
  posisi: string;
  dailyCodes: string[];
}

export interface RekapAbsenRealMonth {
  month: string;
  daysInMonth: number;
  dayHeaders: RekapAbsenDayHeader[];
  rows: RekapAbsenRealRow[];
  shiftCodeCounts: Record<string, number>;
  dailyStats: {
    day: number;
    dayName: string;
    hadirCount: number;
    liburCount: number;
    absenCount: number;
  }[];
}

export interface RekapTidakHadirRecord {
  id: string;
  month: string;
  tgl: string;
  dayNum: number;
  nama: string;
  perner: string;
  tidakHadir: string;
  reason: string;
  status: string;
  kode: string;
  ubah: string;
  linkUpload: string;
}

export interface RekapAbsenPersonSummary {
  personKey: string;
  no: number;
  nama: string;
  tl: string;
  perner: string;
  posisi: string;
  monthsActive: number;
  hkRoster: number;
  hkRealisasi: number;
  prodRoster: number;
  prodRealisasi: number;
  libur: number;
  ctf: number;
  alpha: number;
  cudak: number;
  cik: number;
  cuti: number;
  opname: number;
  cm: number;
  wio: number;
  wfh: number;
  rotasi: number;
  resign: number;
  shiftAllowance: number;
  totalKetidakhadiran: number;
  attendanceRatePct: number;
  monthlyRecords: Record<string, RekapAbsenPersonMonth>;
}

export interface RekapAbsenMonthSummary {
  month: string;
  label: string;
  daysInMonth: number;
  fileId: string;
  fileUrl: string;
  personnelCount: number;
  hkRoster: number;
  hkRealisasi: number;
  attendanceRatePct: number;
  prodRoster: number;
  prodRealisasi: number;
  productivityRatePct: number;
  libur: number;
  ctf: number;
  alpha: number;
  cudak: number;
  cik: number;
  cuti: number;
  opname: number;
  cm: number;
  wio: number;
  wfh: number;
  rotasi: number;
  resign: number;
  shiftAllowance: number;
  totalKetidakhadiran: number;
  tidakHadirLogCount: number;
  shiftCodeCounts: Record<string, number>;
}

export interface RekapAbsenDataset {
  availableMonths: string[];
  monthlySummaries: RekapAbsenMonthSummary[];
  realByMonth: Record<string, RekapAbsenRealMonth>;
  rekapByMonth: Record<string, RekapAbsenPersonMonth[]>;
  personSummaries: RekapAbsenPersonSummary[];
  tidakHadirRecords: RekapTidakHadirRecord[];
  tlOptions: string[];
  posisiOptions: string[];
  tidakHadirTypeOptions: string[];
  totals: {
    totalPersonnel: number;
    hkRoster: number;
    hkRealisasi: number;
    attendanceRatePct: number;
    prodRoster: number;
    prodRealisasi: number;
    productivityRatePct: number;
    libur: number;
    ctf: number;
    alpha: number;
    cudak: number;
    cik: number;
    cuti: number;
    opname: number;
    cm: number;
    wio: number;
    wfh: number;
    rotasi: number;
    resign: number;
    shiftAllowance: number;
    totalKetidakhadiran: number;
    tidakHadirLogCount: number;
  };
}

export function buildAbsenExportCsvUrl(fileId: string, gid: string): string {
  return `https://docs.google.com/spreadsheets/d/${fileId}/export?format=csv&gid=${gid}`;
}

export function buildAbsenGvizCsvUrl(
  fileId: string,
  sheetName: 'Rekap Tidak Hadir' | 'REAL' | 'REKAP'
): string {
  return `https://docs.google.com/spreadsheets/d/${fileId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
    sheetName
  )}`;
}

function parseIntMetric(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned) return 0;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.round(parsed);
}

function normalizePerner(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '—';
  if (/^\d+\.0+$/.test(trimmed)) {
    return trimmed.replace(/\.0+$/, '');
  }
  return trimmed;
}

export function normalizeAbsenPersonKey(perner: string, nama: string): string {
  const cleanName = nama.trim().toLowerCase().replace(/\s+/g, ' ');
  if (cleanName) {
    return `name:${cleanName}`;
  }
  const cleanPerner = normalizePerner(perner);
  return `perner:${cleanPerner.toLowerCase()}`;
}

const ABSENCE_CODES = new Set([
  'CT',
  'CTF',
  'CDK',
  'CIK',
  'OP',
  'CM',
  'ALPHA',
  'A1',
]);

export function classifyRealShiftCode(
  rawCode: string
): 'hadir' | 'libur' | 'absen' | 'empty' {
  const code = rawCode.trim().toUpperCase();
  if (!code) return 'empty';
  if (code === '-') return 'libur';
  if (ABSENCE_CODES.has(code)) return 'absen';
  return 'hadir';
}

export function parseAbsenRekapCsv(
  csvText: string,
  month: string
): RekapAbsenPersonMonth[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');

  let startRow = -1;
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const cells = parseCsvLine(lines[i]).map((c) => c.trim().toUpperCase());
    if (cells.includes('NAMA') && cells.includes('PERNER')) {
      startRow = i + 1;
      break;
    }
  }
  if (startRow < 0) return [];

  const records: RekapAbsenPersonMonth[] = [];
  const seenInMonth = new Map<string, number>();

  for (let i = startRow; i < lines.length; i++) {
    const rawLine = lines[i];
    if (!rawLine || !rawLine.trim()) continue;
    const cols = parseCsvLine(rawLine);

    const tl = (cols[0] ?? '').trim() || '—';
    const nama = (cols[1] ?? '').trim();
    const perner = normalizePerner(cols[2]);
    const posisi = (cols[3] ?? '').trim().toUpperCase() || '—';

    if (!nama || nama.toUpperCase() === 'NAMA' || nama.toUpperCase() === 'TOTAL') {
      continue;
    }

    const baseKey = normalizeAbsenPersonKey(perner, nama);
    const seenCount = seenInMonth.get(baseKey) ?? 0;
    seenInMonth.set(baseKey, seenCount + 1);
    const personKey =
      seenCount === 0
        ? baseKey
        : `${baseKey}#${normalizePerner(perner).toLowerCase()}#${seenCount}`;

    const hkRoster = parseIntMetric(cols[4]);
    const hkRealisasi = parseIntMetric(cols[5]);
    const prodRoster = parseIntMetric(cols[6]);
    const prodRealisasi = parseIntMetric(cols[7]);
    const libur = parseIntMetric(cols[8]);
    const ctf = parseIntMetric(cols[9]);
    const alpha = parseIntMetric(cols[10]);
    const cudak = parseIntMetric(cols[11]);
    const cik = parseIntMetric(cols[12]);
    const cuti = parseIntMetric(cols[13]);
    const opname = parseIntMetric(cols[14]);
    const cm = parseIntMetric(cols[15]);
    const wio = parseIntMetric(cols[16]);
    const wfh = parseIntMetric(cols[17]);
    const rotasi = parseIntMetric(cols[18]);
    const resign = parseIntMetric(cols[19]);
    const shiftAllowance = parseIntMetric(cols[20]);

    const totalKetidakhadiran =
      ctf + alpha + cudak + cik + cuti + opname + cm;
    const attendanceRatePct =
      hkRoster > 0
        ? Math.round((hkRealisasi / hkRoster) * 1000) / 10
        : hkRealisasi > 0
          ? 100
          : 0;

    records.push({
      month,
      personKey,
      tl,
      nama,
      perner,
      posisi,
      hkRoster,
      hkRealisasi,
      prodRoster,
      prodRealisasi,
      libur,
      ctf,
      alpha,
      cudak,
      cik,
      cuti,
      opname,
      cm,
      wio,
      wfh,
      rotasi,
      resign,
      shiftAllowance,
      totalKetidakhadiran,
      attendanceRatePct,
    });
  }

  return records;
}

export function parseAbsenRealCsv(
  csvText: string,
  month: string,
  expectedDaysInMonth = 31
): RekapAbsenRealMonth {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');

  let dayNameRowIdx = -1;
  let dayNumRowIdx = -1;

  for (let i = 0; i < Math.min(8, lines.length); i++) {
    const cells = parseCsvLine(lines[i]).map((c) => c.trim().toUpperCase());
    if (cells.includes('POSISI') && cells.includes('1')) {
      dayNumRowIdx = i;
      dayNameRowIdx = Math.max(0, i - 1);
      break;
    }
  }

  if (dayNumRowIdx < 0) {
    return {
      month,
      daysInMonth: expectedDaysInMonth,
      dayHeaders: [],
      rows: [],
      shiftCodeCounts: {},
      dailyStats: [],
    };
  }

  const dayNameCells = parseCsvLine(lines[dayNameRowIdx]);
  const dayNumCells = parseCsvLine(lines[dayNumRowIdx]);

  // Detect columns corresponding to calendar days 1..31
  const dayColIndices: { colIdx: number; day: number; dayName: string }[] = [];
  for (let c = 0; c < dayNumCells.length; c++) {
    const dayNum = Number((dayNumCells[c] ?? '').trim());
    if (Number.isInteger(dayNum) && dayNum >= 1 && dayNum <= expectedDaysInMonth) {
      dayColIndices.push({
        colIdx: c,
        day: dayNum,
        dayName: (dayNameCells[c] ?? '').trim() || `H${dayNum}`,
      });
    }
  }

  const rows: RekapAbsenRealRow[] = [];
  const shiftCodeCounts: Record<string, number> = {};
  const seenInMonth = new Map<string, number>();

  const dailyTotals = dayColIndices.map((d) => ({
    day: d.day,
    dayName: d.dayName,
    hadirCount: 0,
    liburCount: 0,
    absenCount: 0,
  }));

  for (let i = dayNumRowIdx + 1; i < lines.length; i++) {
    const rawLine = lines[i];
    if (!rawLine || !rawLine.trim()) continue;
    const cols = parseCsvLine(rawLine);

    const no = parseIntMetric(cols[0]);
    const nama = (cols[1] ?? '').trim();
    const perner = normalizePerner(cols[2]);
    const posisi = (cols[3] ?? '').trim().toUpperCase() || '—';

    if (!nama || nama.toUpperCase() === 'NAMA') continue;

    const baseKey = normalizeAbsenPersonKey(perner, nama);
    const seenCount = seenInMonth.get(baseKey) ?? 0;
    seenInMonth.set(baseKey, seenCount + 1);
    const personKey =
      seenCount === 0
        ? baseKey
        : `${baseKey}#${normalizePerner(perner).toLowerCase()}#${seenCount}`;

    const dailyCodes = dayColIndices.map((d, idx) => {
      const code = (cols[d.colIdx] ?? '').trim().toUpperCase();
      if (code) {
        shiftCodeCounts[code] = (shiftCodeCounts[code] ?? 0) + 1;
      }
      const cls = classifyRealShiftCode(code);
      if (cls === 'hadir') dailyTotals[idx].hadirCount++;
      else if (cls === 'libur') dailyTotals[idx].liburCount++;
      else if (cls === 'absen') dailyTotals[idx].absenCount++;
      return code;
    });

    rows.push({
      month,
      no: no || rows.length + 1,
      personKey,
      nama,
      perner,
      posisi,
      dailyCodes,
    });
  }

  return {
    month,
    daysInMonth: dayColIndices.length || expectedDaysInMonth,
    dayHeaders: dayColIndices.map((d) => ({ day: d.day, dayName: d.dayName })),
    rows,
    shiftCodeCounts,
    dailyStats: dailyTotals,
  };
}

export function parseRekapTidakHadirCsv(
  csvText: string,
  month: string
): RekapTidakHadirRecord[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');

  let headerRowIdx = -1;
  for (let i = 0; i < Math.min(8, lines.length); i++) {
    const cells = parseCsvLine(lines[i]).map((c) => c.trim().toUpperCase());
    if (cells.includes('NAMA') && cells.includes('TIDAK HADIR')) {
      headerRowIdx = i;
      break;
    }
  }
  if (headerRowIdx < 0) return [];

  const records: RekapTidakHadirRecord[] = [];
  for (let i = headerRowIdx + 1; i < lines.length; i++) {
    const rawLine = lines[i];
    if (!rawLine || !rawLine.trim()) continue;
    const cols = parseCsvLine(rawLine);

    const tgl = (cols[0] ?? '').trim();
    const nama = (cols[1] ?? '').trim();
    const perner = normalizePerner(cols[2]);
    const tidakHadir = (cols[3] ?? '').trim().toUpperCase() || '—';
    const reason = (cols[4] ?? '').trim() || '—';
    const status = (cols[5] ?? '').trim().toUpperCase() || '—';
    const kode = (cols[6] ?? '').trim() || '—';
    const ubah = (cols[7] ?? '').trim().toUpperCase() || '—';
    const linkUpload = (cols[8] ?? '').trim();

    if (!nama && !tgl) continue;
    // Skip built-in template example row ("1","ABC","123","CDK","CONTOH","OK","1-123","CDK")
    if (
      perner === '123' ||
      nama.toUpperCase() === 'ABC' ||
      reason.toUpperCase() === 'CONTOH'
    ) {
      continue;
    }

    const dayNumMatch = tgl.match(/\d+/);
    const dayNum = dayNumMatch ? Number(dayNumMatch[0]) : 0;

    records.push({
      id: `${month}-${i}-${perner}-${tgl}`,
      month,
      tgl: tgl || '—',
      dayNum,
      nama: nama || '—',
      perner,
      tidakHadir,
      reason,
      status,
      kode,
      ubah,
      linkUpload,
    });
  }

  return records;
}

export interface MonthlyAbsenPayload {
  file: RekapAbsenMonthFile;
  rekapRows: RekapAbsenPersonMonth[];
  realMonth: RekapAbsenRealMonth;
  tidakHadirRows: RekapTidakHadirRecord[];
}

export function buildRekapAbsenDataset(
  monthPayloads: MonthlyAbsenPayload[]
): RekapAbsenDataset {
  const orderedPayloads = [...monthPayloads].sort(
    (a, b) =>
      MONTHS_ORDER.indexOf(a.file.month as (typeof MONTHS_ORDER)[number]) -
      MONTHS_ORDER.indexOf(b.file.month as (typeof MONTHS_ORDER)[number])
  );

  const availableMonths = orderedPayloads.map((p) => p.file.month);
  const rekapByMonth: Record<string, RekapAbsenPersonMonth[]> = {};
  const realByMonth: Record<string, RekapAbsenRealMonth> = {};
  const tidakHadirRecords: RekapTidakHadirRecord[] = [];

  const personMap = new Map<
    string,
    {
      personKey: string;
      nama: string;
      tl: string;
      perner: string;
      posisi: string;
      monthlyRecords: Record<string, RekapAbsenPersonMonth>;
    }
  >();

  const monthlySummaries: RekapAbsenMonthSummary[] = [];

  for (const payload of orderedPayloads) {
    const { file, rekapRows, realMonth, tidakHadirRows } = payload;
    rekapByMonth[file.month] = rekapRows;
    realByMonth[file.month] = realMonth;
    tidakHadirRecords.push(...tidakHadirRows);

    let hkRoster = 0;
    let hkRealisasi = 0;
    let prodRoster = 0;
    let prodRealisasi = 0;
    let libur = 0;
    let ctf = 0;
    let alpha = 0;
    let cudak = 0;
    let cik = 0;
    let cuti = 0;
    let opname = 0;
    let cm = 0;
    let wio = 0;
    let wfh = 0;
    let rotasi = 0;
    let resign = 0;
    let shiftAllowance = 0;

    for (const rec of rekapRows) {
      hkRoster += rec.hkRoster;
      hkRealisasi += rec.hkRealisasi;
      prodRoster += rec.prodRoster;
      prodRealisasi += rec.prodRealisasi;
      libur += rec.libur;
      ctf += rec.ctf;
      alpha += rec.alpha;
      cudak += rec.cudak;
      cik += rec.cik;
      cuti += rec.cuti;
      opname += rec.opname;
      cm += rec.cm;
      wio += rec.wio;
      wfh += rec.wfh;
      rotasi += rec.rotasi;
      resign += rec.resign;
      shiftAllowance += rec.shiftAllowance;

      const existing = personMap.get(rec.personKey);
      if (!existing) {
        personMap.set(rec.personKey, {
          personKey: rec.personKey,
          nama: rec.nama,
          tl: rec.tl,
          perner: rec.perner,
          posisi: rec.posisi,
          monthlyRecords: { [file.month]: rec },
        });
      } else {
        existing.monthlyRecords[file.month] = rec;
        if (rec.nama && rec.nama !== '—') existing.nama = rec.nama;
        if (rec.tl && rec.tl !== '—') existing.tl = rec.tl;
        if (rec.perner && rec.perner !== '—') existing.perner = rec.perner;
        if (rec.posisi && rec.posisi !== '—') existing.posisi = rec.posisi;
      }
    }

    const totalKetidakhadiran = ctf + alpha + cudak + cik + cuti + opname + cm;
    const attendanceRatePct =
      hkRoster > 0 ? Math.round((hkRealisasi / hkRoster) * 1000) / 10 : 0;
    const productivityRatePct =
      prodRoster > 0 ? Math.round((prodRealisasi / prodRoster) * 1000) / 10 : 0;

    monthlySummaries.push({
      month: file.month,
      label: file.label,
      daysInMonth: realMonth.daysInMonth || file.daysInMonth,
      fileId: file.fileId,
      fileUrl: file.fileUrl,
      personnelCount: rekapRows.length,
      hkRoster,
      hkRealisasi,
      attendanceRatePct,
      prodRoster,
      prodRealisasi,
      productivityRatePct,
      libur,
      ctf,
      alpha,
      cudak,
      cik,
      cuti,
      opname,
      cm,
      wio,
      wfh,
      rotasi,
      resign,
      shiftAllowance,
      totalKetidakhadiran,
      tidakHadirLogCount: tidakHadirRows.length,
      shiftCodeCounts: realMonth.shiftCodeCounts,
    });
  }

  const personSummaries: RekapAbsenPersonSummary[] = Array.from(
    personMap.values()
  ).map((p, idx) => {
    const records = Object.values(p.monthlyRecords);
    const hkRoster = records.reduce((s, r) => s + r.hkRoster, 0);
    const hkRealisasi = records.reduce((s, r) => s + r.hkRealisasi, 0);
    const prodRoster = records.reduce((s, r) => s + r.prodRoster, 0);
    const prodRealisasi = records.reduce((s, r) => s + r.prodRealisasi, 0);
    const libur = records.reduce((s, r) => s + r.libur, 0);
    const ctf = records.reduce((s, r) => s + r.ctf, 0);
    const alpha = records.reduce((s, r) => s + r.alpha, 0);
    const cudak = records.reduce((s, r) => s + r.cudak, 0);
    const cik = records.reduce((s, r) => s + r.cik, 0);
    const cuti = records.reduce((s, r) => s + r.cuti, 0);
    const opname = records.reduce((s, r) => s + r.opname, 0);
    const cm = records.reduce((s, r) => s + r.cm, 0);
    const wio = records.reduce((s, r) => s + r.wio, 0);
    const wfh = records.reduce((s, r) => s + r.wfh, 0);
    const rotasi = records.reduce((s, r) => s + r.rotasi, 0);
    const resign = records.reduce((s, r) => s + r.resign, 0);
    const shiftAllowance = records.reduce((s, r) => s + r.shiftAllowance, 0);
    const totalKetidakhadiran = ctf + alpha + cudak + cik + cuti + opname + cm;
    const attendanceRatePct =
      hkRoster > 0 ? Math.round((hkRealisasi / hkRoster) * 1000) / 10 : 0;

    return {
      personKey: p.personKey,
      no: idx + 1,
      nama: p.nama,
      tl: p.tl,
      perner: p.perner,
      posisi: p.posisi,
      monthsActive: records.length,
      hkRoster,
      hkRealisasi,
      prodRoster,
      prodRealisasi,
      libur,
      ctf,
      alpha,
      cudak,
      cik,
      cuti,
      opname,
      cm,
      wio,
      wfh,
      rotasi,
      resign,
      shiftAllowance,
      totalKetidakhadiran,
      attendanceRatePct,
      monthlyRecords: p.monthlyRecords,
    };
  });

  personSummaries.sort((a, b) => a.nama.localeCompare(b.nama));
  personSummaries.forEach((p, idx) => {
    p.no = idx + 1;
  });

  const tlOptions = Array.from(
    new Set(personSummaries.map((p) => p.tl).filter((v) => v && v !== '—'))
  ).sort((a, b) => a.localeCompare(b));

  const posisiOptions = Array.from(
    new Set(personSummaries.map((p) => p.posisi).filter((v) => v && v !== '—'))
  ).sort((a, b) => a.localeCompare(b));

  const tidakHadirTypeOptions = Array.from(
    new Set(
      tidakHadirRecords
        .map((r) => r.tidakHadir)
        .filter((v) => v && v !== '—')
    )
  ).sort((a, b) => a.localeCompare(b));

  const sumField = (
    pick: (m: RekapAbsenMonthSummary) => number
  ): number => monthlySummaries.reduce((s, m) => s + pick(m), 0);

  const hkRosterTotal = sumField((m) => m.hkRoster);
  const hkRealisasiTotal = sumField((m) => m.hkRealisasi);
  const prodRosterTotal = sumField((m) => m.prodRoster);
  const prodRealisasiTotal = sumField((m) => m.prodRealisasi);

  return {
    availableMonths,
    monthlySummaries,
    realByMonth,
    rekapByMonth,
    personSummaries,
    tidakHadirRecords,
    tlOptions,
    posisiOptions,
    tidakHadirTypeOptions,
    totals: {
      totalPersonnel: personSummaries.length,
      hkRoster: hkRosterTotal,
      hkRealisasi: hkRealisasiTotal,
      attendanceRatePct:
        hkRosterTotal > 0
          ? Math.round((hkRealisasiTotal / hkRosterTotal) * 1000) / 10
          : 0,
      prodRoster: prodRosterTotal,
      prodRealisasi: prodRealisasiTotal,
      productivityRatePct:
        prodRosterTotal > 0
          ? Math.round((prodRealisasiTotal / prodRosterTotal) * 1000) / 10
          : 0,
      libur: sumField((m) => m.libur),
      ctf: sumField((m) => m.ctf),
      alpha: sumField((m) => m.alpha),
      cudak: sumField((m) => m.cudak),
      cik: sumField((m) => m.cik),
      cuti: sumField((m) => m.cuti),
      opname: sumField((m) => m.opname),
      cm: sumField((m) => m.cm),
      wio: sumField((m) => m.wio),
      wfh: sumField((m) => m.wfh),
      rotasi: sumField((m) => m.rotasi),
      resign: sumField((m) => m.resign),
      shiftAllowance: sumField((m) => m.shiftAllowance),
      totalKetidakhadiran: sumField((m) => m.totalKetidakhadiran),
      tidakHadirLogCount: tidakHadirRecords.length,
    },
  };
}

async function fetchSheetCsvWithFallback(
  fileId: string,
  gid: string,
  sheetName: 'Rekap Tidak Hadir' | 'REAL' | 'REKAP'
): Promise<string> {
  const exportRes = await fetch(buildAbsenExportCsvUrl(fileId, gid), {
    cache: 'no-store',
  });
  if (exportRes.ok) {
    const txt = await exportRes.text();
    if (!txt.trim().startsWith('<!DOCTYPE') && !txt.trim().startsWith('<html')) {
      return txt;
    }
  }

  const gvizRes = await fetch(buildAbsenGvizCsvUrl(fileId, sheetName), {
    cache: 'no-store',
  });
  if (!gvizRes.ok) {
    throw new Error(
      `Gagal membaca sheet "${sheetName}" bulan (${gvizRes.status}).`
    );
  }
  const gvizText = await gvizRes.text();
  if (
    gvizText.trim().startsWith('<!DOCTYPE') ||
    gvizText.trim().startsWith('<html')
  ) {
    throw new Error(
      `File Google Drive (${fileId}) masih dibatasi. Pastikan folder & file disetel "Siapa saja yang memiliki link — Pelihat".`
    );
  }
  return gvizText;
}

export async function fetchRekapAbsenSheets(): Promise<{
  dataset: RekapAbsenDataset;
}> {
  const payloads = await Promise.all(
    REKAP_ABSEN_MONTHLY_FILES.map(async (file) => {
      const [rekapText, realText, tidakHadirText] = await Promise.all([
        fetchSheetCsvWithFallback(file.fileId, ABSEN_SHEET_GIDS.rekap, 'REKAP'),
        fetchSheetCsvWithFallback(file.fileId, ABSEN_SHEET_GIDS.real, 'REAL'),
        fetchSheetCsvWithFallback(
          file.fileId,
          ABSEN_SHEET_GIDS.rekapTidakHadir,
          'Rekap Tidak Hadir'
        ),
      ]);

      return {
        file,
        rekapRows: parseAbsenRekapCsv(rekapText, file.month),
        realMonth: parseAbsenRealCsv(realText, file.month, file.daysInMonth),
        tidakHadirRows: parseRekapTidakHadirCsv(tidakHadirText, file.month),
      };
    })
  );

  const validPayloads = payloads.filter(
    (p) => p.rekapRows.length > 0 || p.realMonth.rows.length > 0
  );

  if (validPayloads.length === 0) {
    throw new Error(
      'Data Rekap Absen tidak ditemukan pada folder Google Drive.'
    );
  }

  return {
    dataset: buildRekapAbsenDataset(validPayloads),
  };
}
