import { MONTHS_ORDER } from '../types/kpi';
import { parseCsvLine } from '../utils/kpiParser';

export const TUDIN_TUSIF_FOLDER_URL =
  'https://drive.google.com/drive/folders/1pU1gH5WbDTQj3VxRBmEpJlMMEz2dOCKb?hl=ID';

export const MAX_TUDIN_TUSIF_PER_CATEGORY = 2;

export interface TudinTusifMonthFile {
  month: string;
  label: string;
  fileId: string;
  fileUrl: string;
}

export const TUDIN_TUSIF_MONTHLY_FILES: TudinTusifMonthFile[] = [
  {
    month: 'JANUARI',
    label: 'Januari',
    fileId: '1biTgOpAINqqckZahH8Bf1WaUUIrBKiKl',
    fileUrl: 'https://drive.google.com/file/d/1biTgOpAINqqckZahH8Bf1WaUUIrBKiKl/view',
  },
  {
    month: 'FEBRUARI',
    label: 'Februari',
    fileId: '1qUkFMTPmf76lgynVHKJDNrr-8803GLn7',
    fileUrl: 'https://drive.google.com/file/d/1qUkFMTPmf76lgynVHKJDNrr-8803GLn7/view',
  },
  {
    month: 'MARET',
    label: 'Maret',
    fileId: '1A8G3_LjxNBlZhSvXhMdL8Dnpq7NwqmZm',
    fileUrl: 'https://drive.google.com/file/d/1A8G3_LjxNBlZhSvXhMdL8Dnpq7NwqmZm/view',
  },
  {
    month: 'APRIL',
    label: 'April',
    fileId: '1BRm5tyLM-Jah3H8h2B-T2RO2eRZ9Yob1',
    fileUrl: 'https://drive.google.com/file/d/1BRm5tyLM-Jah3H8h2B-T2RO2eRZ9Yob1/view',
  },
  {
    month: 'MEI',
    label: 'Mei',
    fileId: '1tmCOwxXLGv4FvX6PW64SJ3sukpnNMDQs',
    fileUrl: 'https://drive.google.com/file/d/1tmCOwxXLGv4FvX6PW64SJ3sukpnNMDQs/view',
  },
  {
    month: 'JUNI',
    label: 'Juni',
    fileId: '14TcsKjKaKeOIVfslQJlsmTb70Hg5jBlM',
    fileUrl: 'https://drive.google.com/file/d/14TcsKjKaKeOIVfslQJlsmTb70Hg5jBlM/view',
  },
  {
    month: 'JULI',
    label: 'Juli',
    fileId: '1M5M9IBXL_5ZFbxBixXvo4O-8dO_sCO2m',
    fileUrl: 'https://drive.google.com/file/d/1M5M9IBXL_5ZFbxBixXvo4O-8dO_sCO2m/view',
  },
  {
    month: 'AGUSTUS',
    label: 'Agustus',
    fileId: '14dlKBASRmUgT_BL4h0qtZrmB8tMAMhbU',
    fileUrl: 'https://drive.google.com/file/d/14dlKBASRmUgT_BL4h0qtZrmB8tMAMhbU/view',
  },
  {
    month: 'SEPTEMBER',
    label: 'September',
    fileId: '1w4RUlwlhuVat3IDflS3sk_kjnZOT5mS_',
    fileUrl: 'https://drive.google.com/file/d/1w4RUlwlhuVat3IDflS3sk_kjnZOT5mS_/view',
  },
  {
    month: 'OKTOBER',
    label: 'Oktober',
    fileId: '141gyu8WwW7n4VR567iz5v9kMYijuQjPj',
    fileUrl: 'https://drive.google.com/file/d/141gyu8WwW7n4VR567iz5v9kMYijuQjPj/view',
  },
  {
    month: 'NOVEMBER',
    label: 'November',
    fileId: '1OrhijMrTexcFYFi8WDc36JpaLgxIhroL',
    fileUrl: 'https://drive.google.com/file/d/1OrhijMrTexcFYFi8WDc36JpaLgxIhroL/view',
  },
];

export type TudinTusifCategoryKey =
  | 'tudinMengajukan'
  | 'tudinDiajukan'
  | 'tusiftMengajukan'
  | 'tusiftDiajukan';

export const TUDIN_TUSIF_CATEGORY_LABELS: Record<TudinTusifCategoryKey, string> = {
  tudinMengajukan: 'Tudin (Mengajukan)',
  tudinDiajukan: 'Tudin (Diajukan)',
  tusiftMengajukan: 'Tusift (Mengajukan)',
  tusiftDiajukan: 'Tusift (Diajukan)',
};

export interface TudinTusifCounts {
  tudinMengajukan: number;
  tudinDiajukan: number;
  tusiftMengajukan: number;
  tusiftDiajukan: number;
  totalTudin: number;
  totalTusift: number;
  totalAll: number;
  exceededCategories: TudinTusifCategoryKey[];
  hasViolation: boolean;
  maxCount: number;
}

export interface TudinTusifResumeRecord {
  no: number;
  month: string;
  personKey: string;
  nama: string;
  tl: string;
  perner: string;
  posisi: string;
  counts: TudinTusifCounts;
}

export interface TudinTusifDetailRecord {
  id: string;
  month: string;
  timestamp: string;
  nama: string;
  jenis: 'TUDIN' | 'TUSIFT';
  jabatan: string;
  perner: string;
  denganNama: string;
  tanggalAsal: string;
  keTanggal: string;
  kodeShift: string;
  alasan: string;
  evidenceUrl: string;
}

export interface TudinTusifMonthViolation {
  month: string;
  categories: TudinTusifCategoryKey[];
  maxCount: number;
}

export interface TudinTusifPersonSummary {
  personKey: string;
  no: number;
  nama: string;
  tl: string;
  perner: string;
  posisi: string;
  cumulative: TudinTusifCounts;
  monthlyCounts: Record<string, TudinTusifCounts>;
  violationMonths: TudinTusifMonthViolation[];
  hasMonthlyViolation: boolean;
  highestMonthlyCount: number;
}

export interface TudinTusifMonthSummary {
  month: string;
  label: string;
  fileId: string;
  fileUrl: string;
  personnelCount: number;
  detailCount: number;
  tudinCount: number;
  tusiftCount: number;
  tudinMengajukanTotal: number;
  tudinDiajukanTotal: number;
  tusiftMengajukanTotal: number;
  tusiftDiajukanTotal: number;
  violationPersonnelCount: number;
  violationCategoryCount: number;
  violationNames: string[];
}

export interface TudinTusifDataset {
  availableMonths: string[];
  monthlySummaries: TudinTusifMonthSummary[];
  resumeByMonth: Record<string, TudinTusifResumeRecord[]>;
  personSummaries: TudinTusifPersonSummary[];
  detailRecords: TudinTusifDetailRecord[];
  tlOptions: string[];
  posisiOptions: string[];
  totals: {
    totalPersonnel: number;
    totalDetailSubmissions: number;
    totalTudinSubmissions: number;
    totalTusiftSubmissions: number;
    totalTudinMengajukan: number;
    totalTudinDiajukan: number;
    totalTusiftMengajukan: number;
    totalTusiftDiajukan: number;
    totalViolationCases: number;
    uniqueViolationPersonnel: number;
  };
}

export function buildTudinTusifGvizCsvUrl(
  fileId: string,
  sheetName: 'Resume' | 'Rekap Tudin & Tusift'
): string {
  return `https://docs.google.com/spreadsheets/d/${fileId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
    sheetName
  )}`;
}

function parseIntCount(raw: string | undefined): number {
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

export function normalizePersonKey(perner: string, nama: string): string {
  const cleanName = nama.trim().toLowerCase().replace(/\s+/g, ' ');
  if (cleanName) {
    return `name:${cleanName}`;
  }
  const cleanPerner = normalizePerner(perner);
  return `perner:${cleanPerner.toLowerCase()}`;
}

export function evaluateTudinTusifRule(
  tudinMengajukan: number,
  tudinDiajukan: number,
  tusiftMengajukan: number,
  tusiftDiajukan: number,
  limit = MAX_TUDIN_TUSIF_PER_CATEGORY
): TudinTusifCounts {
  const exceededCategories: TudinTusifCategoryKey[] = [];
  if (tudinMengajukan > limit) exceededCategories.push('tudinMengajukan');
  if (tudinDiajukan > limit) exceededCategories.push('tudinDiajukan');
  if (tusiftMengajukan > limit) exceededCategories.push('tusiftMengajukan');
  if (tusiftDiajukan > limit) exceededCategories.push('tusiftDiajukan');

  const totalTudin = tudinMengajukan + tudinDiajukan;
  const totalTusift = tusiftMengajukan + tusiftDiajukan;
  const totalAll = totalTudin + totalTusift;
  const maxCount = Math.max(
    tudinMengajukan,
    tudinDiajukan,
    tusiftMengajukan,
    tusiftDiajukan
  );

  return {
    tudinMengajukan,
    tudinDiajukan,
    tusiftMengajukan,
    tusiftDiajukan,
    totalTudin,
    totalTusift,
    totalAll,
    exceededCategories,
    hasViolation: exceededCategories.length > 0,
    maxCount,
  };
}

export function parseTudinResumeCsv(
  csvText: string,
  month: string
): TudinTusifResumeRecord[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    throw new Error(`Sheet "Resume" bulan ${month} kosong atau belum lengkap.`);
  }

  const rows = lines.map((l) => parseCsvLine(l));

  const headerIdx = rows.findIndex(
    (cells) =>
      cells.some((c) => c.trim().toUpperCase() === 'NAMA') &&
      (cells.some((c) => c.trim().toUpperCase() === 'PERNER') ||
        cells.some((c) => c.trim().toUpperCase() === 'TL'))
  );

  if (headerIdx === -1) {
    throw new Error(
      `Header sheet "Resume" bulan ${month} tidak valid (kolom NAMA tidak ditemukan).`
    );
  }

  const headerRow = rows[headerIdx].map((c) => c.trim().toUpperCase());
  const nextRow = (rows[headerIdx + 1] ?? []).map((c) => c.trim().toUpperCase());

  const hasSubHeader =
    nextRow.some((c) => c.includes('TUDIN') || c.includes('TUSIF')) &&
    !(nextRow[1] ?? '').trim();

  const catSource = hasSubHeader ? nextRow : headerRow;

  const findExact = (label: string, fallback: number) => {
    const idx = headerRow.findIndex((c) => c === label);
    return idx !== -1 ? idx : fallback;
  };

  const noCol = findExact('NO', 0);
  const namaCol = findExact('NAMA', 1);
  const tlCol = findExact('TL', 2);
  const pernerCol = findExact('PERNER', 3);
  const posisiCol = findExact('POSISI', 4);

  const findCategoryCol = (
    keyword1: string,
    keyword2: string,
    fallback: number
  ) => {
    const idx = catSource.findIndex(
      (c) => c.includes(keyword1) && c.includes(keyword2)
    );
    return idx !== -1 ? idx : fallback;
  };

  const tudinMengajukanCol = findCategoryCol(
    'TUDIN',
    'MENGAJUKAN',
    posisiCol + 1
  );
  const tudinDiajukanCol = findCategoryCol(
    'TUDIN',
    'DIAJUKAN',
    tudinMengajukanCol + 1
  );
  const tusiftMengajukanCol = findCategoryCol(
    'TUSIF',
    'MENGAJUKAN',
    tudinDiajukanCol + 1
  );
  const tusiftDiajukanCol = findCategoryCol(
    'TUSIF',
    'DIAJUKAN',
    tusiftMengajukanCol + 1
  );

  const dataStartIdx = headerIdx + (hasSubHeader ? 2 : 1);
  const records: TudinTusifResumeRecord[] = [];
  const seenKeysInMonth = new Set<string>();

  for (let r = dataStartIdx; r < rows.length; r++) {
    const cells = rows[r];
    const rawNo = (cells[noCol] ?? '').trim();
    const nama = (cells[namaCol] ?? '').trim();

    if (!rawNo || !nama || !/^\d+(\.\d+)?$/.test(rawNo)) {
      continue;
    }

    const no = Math.round(Number(rawNo));
    const tl = (cells[tlCol] ?? '').trim() || '—';
    const perner = normalizePerner(cells[pernerCol]);
    const posisi = (cells[posisiCol] ?? '').trim() || 'AGENT';

    const counts = evaluateTudinTusifRule(
      parseIntCount(cells[tudinMengajukanCol]),
      parseIntCount(cells[tudinDiajukanCol]),
      parseIntCount(cells[tusiftMengajukanCol]),
      parseIntCount(cells[tusiftDiajukanCol])
    );

    let personKey = normalizePersonKey(perner, nama);
    if (seenKeysInMonth.has(personKey) && perner && perner !== '—') {
      personKey = `${personKey}|perner:${perner.toLowerCase()}`;
    }
    seenKeysInMonth.add(personKey);

    records.push({
      no,
      month,
      personKey,
      nama,
      tl,
      perner,
      posisi,
      counts,
    });
  }

  return records;
}

export function parseTudinRekapCsv(
  csvText: string,
  month: string
): TudinTusifDetailRecord[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length < 1) {
    throw new Error(`Sheet "Rekap Tudin & Tusift" bulan ${month} kosong.`);
  }

  const rows = lines.map((l) => parseCsvLine(l));

  const headerIdx = rows.findIndex((cells) =>
    cells.some((c) => c.trim().toUpperCase().includes('NAMA LENGKAP'))
  );

  if (headerIdx === -1) {
    throw new Error(
      `Header sheet "Rekap Tudin & Tusift" bulan ${month} tidak valid.`
    );
  }

  const headerRow = rows[headerIdx].map((c) => c.trim().toUpperCase());
  const findCol = (predicate: (h: string) => boolean, fallback: number) => {
    const idx = headerRow.findIndex(predicate);
    return idx !== -1 ? idx : fallback;
  };

  const tsCol = findCol((h) => h.includes('TIMESTAMP'), 1);
  const namaCol = findCol((h) => h.includes('NAMA LENGKAP'), 2);
  const jenisCol = findCol((h) => h.includes('TUDIN / TUSIF'), 3);
  const jabatanCol = findCol((h) => h === 'JABATAN', 4);
  const pernerCol = findCol((h) => h === 'PERNER', 5);
  const denganCol = findCol((h) => h.includes('DENGAN'), 6);
  const tglAsalCol = findCol(
    (h) => h.includes('TANGGAL TUDIN') && !h.includes('KE TANGGAL'),
    7
  );
  const keTglCol = findCol((h) => h.includes('KE TANGGAL'), 8);
  const shiftCol = findCol((h) => h === 'TUSHIFT', 9);
  const alasanCol = findCol((h) => h.includes('ALASAN'), 10);
  const evidenceCol = findCol((h) => h.includes('EVIDENCE'), 11);

  const records: TudinTusifDetailRecord[] = [];

  for (let r = headerIdx + 1; r < rows.length; r++) {
    const cells = rows[r];
    const nama = (cells[namaCol] ?? '').trim();
    if (!nama || nama.toUpperCase().includes('NAMA LENGKAP')) continue;

    const rawJenis = (cells[jenisCol] ?? '').trim().toUpperCase();
    const jenis: 'TUDIN' | 'TUSIFT' = rawJenis.includes('TUDIN')
      ? 'TUDIN'
      : 'TUSIFT';

    records.push({
      id: `${month}-${records.length + 1}`,
      month,
      timestamp: (cells[tsCol] ?? '').trim() || '—',
      nama,
      jenis,
      jabatan: (cells[jabatanCol] ?? '').trim() || 'AGENT',
      perner: normalizePerner(cells[pernerCol]),
      denganNama: (cells[denganCol] ?? '').trim() || '—',
      tanggalAsal: (cells[tglAsalCol] ?? '').trim() || '—',
      keTanggal: (cells[keTglCol] ?? '').trim() || '—',
      kodeShift: (cells[shiftCol] ?? '').trim() || '—',
      alasan: (cells[alasanCol] ?? '').trim() || '—',
      evidenceUrl: (cells[evidenceCol] ?? '').trim(),
    });
  }

  return records;
}

export interface MonthCsvPayload {
  month: string;
  label: string;
  fileId: string;
  fileUrl: string;
  resumeCsv: string;
  rekapCsv: string;
}

export function buildTudinTusifDataset(
  payloads: MonthCsvPayload[]
): TudinTusifDataset {
  const sortedPayloads = [...payloads].sort(
    (a, b) =>
      MONTHS_ORDER.indexOf(a.month as (typeof MONTHS_ORDER)[number]) -
      MONTHS_ORDER.indexOf(b.month as (typeof MONTHS_ORDER)[number])
  );

  const availableMonths: string[] = [];
  const monthlySummaries: TudinTusifMonthSummary[] = [];
  const resumeByMonth: Record<string, TudinTusifResumeRecord[]> = {};
  const detailRecords: TudinTusifDetailRecord[] = [];

  const personMap = new Map<string, TudinTusifPersonSummary>();
  const tlSet = new Set<string>();
  const posisiSet = new Set<string>();

  for (const payload of sortedPayloads) {
    const resumeRows = parseTudinResumeCsv(payload.resumeCsv, payload.month);
    const rekapRows = parseTudinRekapCsv(payload.rekapCsv, payload.month);

    availableMonths.push(payload.month);
    resumeByMonth[payload.month] = resumeRows;
    detailRecords.push(...rekapRows);

    let tudinMengajukanTotal = 0;
    let tudinDiajukanTotal = 0;
    let tusiftMengajukanTotal = 0;
    let tusiftDiajukanTotal = 0;
    let violationPersonnelCount = 0;
    let violationCategoryCount = 0;
    const violationNames: string[] = [];

    for (const rec of resumeRows) {
      tudinMengajukanTotal += rec.counts.tudinMengajukan;
      tudinDiajukanTotal += rec.counts.tudinDiajukan;
      tusiftMengajukanTotal += rec.counts.tusiftMengajukan;
      tusiftDiajukanTotal += rec.counts.tusiftDiajukan;

      if (rec.tl && rec.tl !== '—') tlSet.add(rec.tl);
      if (rec.posisi && rec.posisi !== '—') posisiSet.add(rec.posisi);

      if (rec.counts.hasViolation) {
        violationPersonnelCount++;
        violationCategoryCount += rec.counts.exceededCategories.length;
        violationNames.push(rec.nama);
      }

      let existing = personMap.get(rec.personKey);
      if (!existing) {
        existing = {
          personKey: rec.personKey,
          no: rec.no,
          nama: rec.nama,
          tl: rec.tl,
          perner: rec.perner,
          posisi: rec.posisi,
          cumulative: evaluateTudinTusifRule(0, 0, 0, 0),
          monthlyCounts: {},
          violationMonths: [],
          hasMonthlyViolation: false,
          highestMonthlyCount: 0,
        };
        personMap.set(rec.personKey, existing);
      } else {
        // Prefer latest month metadata (no, tl, perner, posisi)
        existing.no = rec.no;
        if (rec.tl && rec.tl !== '—') existing.tl = rec.tl;
        if (rec.perner && rec.perner !== '—') existing.perner = rec.perner;
        if (rec.posisi && rec.posisi !== '—') existing.posisi = rec.posisi;
      }

      existing.monthlyCounts[payload.month] = rec.counts;
      if (rec.counts.hasViolation) {
        existing.violationMonths.push({
          month: payload.month,
          categories: rec.counts.exceededCategories,
          maxCount: rec.counts.maxCount,
        });
        existing.hasMonthlyViolation = true;
      }
      if (rec.counts.maxCount > existing.highestMonthlyCount) {
        existing.highestMonthlyCount = rec.counts.maxCount;
      }
    }

    const tudinCount = rekapRows.filter((r) => r.jenis === 'TUDIN').length;
    const tusiftCount = rekapRows.filter((r) => r.jenis === 'TUSIFT').length;

    monthlySummaries.push({
      month: payload.month,
      label: payload.label,
      fileId: payload.fileId,
      fileUrl: payload.fileUrl,
      personnelCount: resumeRows.length,
      detailCount: rekapRows.length,
      tudinCount,
      tusiftCount,
      tudinMengajukanTotal,
      tudinDiajukanTotal,
      tusiftMengajukanTotal,
      tusiftDiajukanTotal,
      violationPersonnelCount,
      violationCategoryCount,
      violationNames,
    });
  }

  // Recompute cumulative sums for each person across loaded months
  const personSummaries: TudinTusifPersonSummary[] = Array.from(
    personMap.values()
  )
    .map((person) => {
      let tm = 0;
      let td = 0;
      let sm = 0;
      let sd = 0;
      for (const counts of Object.values(person.monthlyCounts)) {
        tm += counts.tudinMengajukan;
        td += counts.tudinDiajukan;
        sm += counts.tusiftMengajukan;
        sd += counts.tusiftDiajukan;
      }
      const cumulative = evaluateTudinTusifRule(tm, td, sm, sd);
      return {
        ...person,
        cumulative,
      };
    })
    .sort((a, b) => a.no - b.no || a.nama.localeCompare(b.nama));

  const totals = {
    totalPersonnel: personSummaries.length,
    totalDetailSubmissions: detailRecords.length,
    totalTudinSubmissions: monthlySummaries.reduce((s, m) => s + m.tudinCount, 0),
    totalTusiftSubmissions: monthlySummaries.reduce((s, m) => s + m.tusiftCount, 0),
    totalTudinMengajukan: monthlySummaries.reduce(
      (s, m) => s + m.tudinMengajukanTotal,
      0
    ),
    totalTudinDiajukan: monthlySummaries.reduce(
      (s, m) => s + m.tudinDiajukanTotal,
      0
    ),
    totalTusiftMengajukan: monthlySummaries.reduce(
      (s, m) => s + m.tusiftMengajukanTotal,
      0
    ),
    totalTusiftDiajukan: monthlySummaries.reduce(
      (s, m) => s + m.tusiftDiajukanTotal,
      0
    ),
    totalViolationCases: monthlySummaries.reduce(
      (s, m) => s + m.violationPersonnelCount,
      0
    ),
    uniqueViolationPersonnel: personSummaries.filter((p) => p.hasMonthlyViolation)
      .length,
  };

  return {
    availableMonths,
    monthlySummaries,
    resumeByMonth,
    personSummaries,
    detailRecords,
    tlOptions: Array.from(tlSet).sort((a, b) => a.localeCompare(b)),
    posisiOptions: Array.from(posisiSet).sort((a, b) => a.localeCompare(b)),
    totals,
  };
}

async function fetchCsvText(url: string, label: string): Promise<string> {
  const separator = url.includes('?') ? '&' : '?';
  const res = await fetch(`${url}${separator}t=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Gagal memuat ${label} dari Google Drive (HTTP ${res.status}).`);
  }
  const text = await res.text();
  const contentType = res.headers.get('content-type') ?? '';
  if (
    contentType.includes('text/html') ||
    text.trimStart().toLowerCase().startsWith('<!doctype html')
  ) {
    throw new Error(
      `File ${label} masih privat atau akses folder Google Drive belum diset ke Publik (Pelihat).`
    );
  }
  return text;
}

export async function fetchTudinTusifSheets(): Promise<{
  folderUrl: string;
  dataset: TudinTusifDataset;
}> {
  const payloads = await Promise.all(
    TUDIN_TUSIF_MONTHLY_FILES.map(async (file) => {
      const resumeUrl = buildTudinTusifGvizCsvUrl(file.fileId, 'Resume');
      const rekapUrl = buildTudinTusifGvizCsvUrl(
        file.fileId,
        'Rekap Tudin & Tusift'
      );
      const [resumeCsv, rekapCsv] = await Promise.all([
        fetchCsvText(resumeUrl, `${file.label} (Resume)`),
        fetchCsvText(rekapUrl, `${file.label} (Rekap Tudin & Tusift)`),
      ]);
      return {
        month: file.month,
        label: file.label,
        fileId: file.fileId,
        fileUrl: file.fileUrl,
        resumeCsv,
        rekapCsv,
      };
    })
  );

  return {
    folderUrl: TUDIN_TUSIF_FOLDER_URL,
    dataset: buildTudinTusifDataset(payloads),
  };
}
