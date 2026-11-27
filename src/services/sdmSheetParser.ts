export function parseCsvMatrix(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\n') {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else if (ch !== '\r') {
      cur += ch;
    }
  }

  if (cur.length > 0 || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

export const KELENGKAPAN_SDM_SHEET_ID = '1d1PMybZplnvWIfOFfmxlPyQlNavgiCQy';
export const FORMAT_CREATE_NIK_GID = '1862247167';
export const SDM_PENYELENGGARA_GID = '1904405615';
export const SDM_AGAMA_GID = '1594383557';
export const SDM_SUKU_GID = '1274672767';
export const SDM_JK_GID = '9493468';
export const SDM_GOLDAR_GID = '1741398421';
export const SDM_STATUS_NIKAH_GID = '1773701231';
export const SDM_LEVEL_PENDIDIKAN_GID = '588137839';
export const SDM_BANK_GID = '527624347';

export const KELENGKAPAN_SDM_SHEET_URL = `https://docs.google.com/spreadsheets/d/${KELENGKAPAN_SDM_SHEET_ID}/edit?usp=drivesdk`;

export function buildSdmCsvExportUrl(gid: string): string {
  return `https://docs.google.com/spreadsheets/d/${KELENGKAPAN_SDM_SHEET_ID}/export?format=csv&gid=${encodeURIComponent(gid)}`;
}

export interface SdmLookupMaps {
  agama: Record<string, string>;
  suku: Record<string, string>;
  jenisKelamin: Record<string, string>;
  golonganDarah: Record<string, string>;
  statusNikah: Record<string, string>;
  levelPendidikan: Record<string, string>;
  bank: Record<string, string>;
  penyelenggaraPendidikan: Record<string, string>;
}

export function createDefaultSdmLookupMaps(): SdmLookupMaps {
  return {
    agama: {
      '1': 'Islam',
      '2': 'Kristen',
      '3': 'Hindu',
      '4': 'Budha',
      '5': 'Konghucu',
      '6': 'Katholik',
    },
    suku: {
      '1': 'JAWA',
      '2': 'SUNDA',
      '3': 'MADURA',
      '25': 'BETAWI',
      '41': 'JAWA / SUNDA',
    },
    jenisKelamin: {
      '1': 'Laki-Laki',
      '2': 'Perempuan',
    },
    golonganDarah: {
      '0': 'Belum Diisi',
      '1': 'A',
      '2': 'AB',
      '3': 'B',
      '4': 'O',
      '5': 'A+',
      '6': 'AB',
      '7': 'B+',
      '8': 'O+',
    },
    statusNikah: {
      '0': 'Single',
      '1': 'Menikah',
      '2': 'Cerai',
    },
    levelPendidikan: {
      '30': 'SMA',
      '34': 'STM',
      '40': 'D1',
      '42': 'D2',
      '43': 'D3',
      '50': 'S1',
      '60': 'S2',
      '61': 'SMK',
      '62': 'MAN',
      '63': 'SMP',
      '64': 'SD',
      '65': 'SMEA',
      '66': 'D4',
    },
    bank: {
      '1': 'MANDIRI',
      '71': 'BCA',
      '76': 'BNI',
    },
    penyelenggaraPendidikan: {},
  };
}

export const SDM_MANDATORY_FIELD_KEYS = [
  'noKtp',
  'noKk',
  'noNpwp',
  'noHp',
  'email',
  'namaIbu',
  'bpjsKesehatan',
  'noJamsostek',
  'kodeFaskes',
  'levelPendidikan',
  'jurusan',
  'instansiPendidikan',
  'noRekening',
  'namaPosisi',
] as const;

export type SdmMandatoryFieldKey = (typeof SDM_MANDATORY_FIELD_KEYS)[number];

export const SDM_MANDATORY_FIELD_LABELS: Record<SdmMandatoryFieldKey, string> = {
  noKtp: 'No KTP',
  noKk: 'No KK',
  noNpwp: 'No NPWP',
  noHp: 'No HP',
  email: 'Email',
  namaIbu: 'Nama Ibu Kandung',
  bpjsKesehatan: 'BPJS Kesehatan',
  noJamsostek: 'No Jamsostek',
  kodeFaskes: 'Kode Faskes',
  levelPendidikan: 'Jenjang Pendidikan',
  jurusan: 'Jurusan',
  instansiPendidikan: 'Instansi Pendidikan',
  noRekening: 'No Rekening & Bank',
  namaPosisi: 'Posisi / Jabatan',
};

export interface SdmEmployeeRecord {
  no: number;
  nik: string;
  hasNik: boolean;
  nama: string;
  tanggalLahir: string;
  kotaLahir: string;
  agama: string;
  jenisKelamin: string;
  alamat: string;
  kota: string;
  suku: string;
  noKtp: string;
  masaBerlakuKtp: string;
  noKk: string;
  noNpwp: string;
  noHp: string;
  email: string;
  namaIbu: string;
  golonganDarah: string;
  noBpjsKesehatan: string;
  tglBpjsKesehatan: string;
  noJamsostek: string;
  tglJamsostek: string;
  kodeFaskes: string;
  kodeFaskesGigi: string;
  statusNikah: string;
  tglNikah: string;
  jumlahAnak: string;
  levelPendidikan: string;
  tahunLulus: string;
  jurusan: string;
  instansiPendidikan: string;
  noRekening: string;
  bankName: string;
  kantorCabangBank: string;
  alamatBank: string;
  namaDiRekening: string;
  picHr: string;
  namaPosisi: string;
  filledMandatoryCount: number;
  totalMandatoryCount: number;
  completenessPct: number;
  missingFields: SdmMandatoryFieldKey[];
  status: 'lengkap' | 'perlu-lengkapi';
}

export interface SdmBreakdownItem {
  name: string;
  count: number;
  readyCount: number;
  incompleteCount: number;
  avgCompletenessPct: number;
}

export interface SdmFieldCompletenessItem {
  key: SdmMandatoryFieldKey;
  label: string;
  filledCount: number;
  missingCount: number;
  pct: number;
}

export interface SdmSheetDataset {
  totalPersonnel: number;
  readyCount: number;
  incompleteCount: number;
  nikCreatedCount: number;
  avgCompletenessPct: number;
  records: SdmEmployeeRecord[];
  posisiStats: SdmBreakdownItem[];
  pendidikanStats: SdmBreakdownItem[];
  bankStats: SdmBreakdownItem[];
  kotaStats: SdmBreakdownItem[];
  genderStats: SdmBreakdownItem[];
  fieldCompleteness: SdmFieldCompletenessItem[];
}

function cleanText(val: string | undefined): string {
  return (val ?? '').trim();
}

function isPlaceholderEmpty(val: string | undefined): boolean {
  const v = cleanText(val);
  if (!v) return true;
  const upper = v.toUpperCase();
  return (
    upper === '-' ||
    upper === '—' ||
    upper === 'NULL' ||
    upper === 'N/A' ||
    upper === 'KOSONG' ||
    upper === '1899-12-30' ||
    upper === '1/1/0001'
  );
}

function cleanDocumentValue(val: string | undefined): string {
  const v = cleanText(val).replace(/^[‘’'`]+/, '');
  return isPlaceholderEmpty(v) ? '' : v;
}

export function parseTwoColumnLookupCsv(csvText: string): Record<string, string> {
  const matrix = parseCsvMatrix(csvText);
  const map: Record<string, string> = {};
  for (let i = 1; i < matrix.length; i++) {
    const row = matrix[i];
    const id = cleanText(row[0]);
    const label = cleanText(row[1]);
    if (id && label && label !== '-') {
      map[id] = label;
    }
  }
  return map;
}

function decodeLookup(
  raw: string | undefined,
  table: Record<string, string>,
  fallback = '—'
): string {
  const v = cleanText(raw);
  if (!v || isPlaceholderEmpty(v)) return fallback;
  if (table[v]) return table[v];
  return v;
}

function decodeGolonganDarah(
  raw: string | undefined,
  table: Record<string, string>
): string {
  const v = cleanText(raw);
  if (!v || v === '0' || isPlaceholderEmpty(v)) return 'Belum Diisi';
  if (table[v]) return table[v];
  return v.toUpperCase();
}

export function parseFormatCreateNikCsv(
  csvText: string,
  customLookups?: Partial<SdmLookupMaps>
): SdmSheetDataset {
  const defaults = createDefaultSdmLookupMaps();
  const lookups: SdmLookupMaps = {
    agama: { ...defaults.agama, ...customLookups?.agama },
    suku: { ...defaults.suku, ...customLookups?.suku },
    jenisKelamin: { ...defaults.jenisKelamin, ...customLookups?.jenisKelamin },
    golonganDarah: { ...defaults.golonganDarah, ...customLookups?.golonganDarah },
    statusNikah: { ...defaults.statusNikah, ...customLookups?.statusNikah },
    levelPendidikan: {
      ...defaults.levelPendidikan,
      ...customLookups?.levelPendidikan,
    },
    bank: { ...defaults.bank, ...customLookups?.bank },
    penyelenggaraPendidikan: {
      ...defaults.penyelenggaraPendidikan,
      ...customLookups?.penyelenggaraPendidikan,
    },
  };

  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 4) {
    throw new Error('Sheet "FORMAT CREATE NIK" kosong atau belum memiliki data.');
  }

  const headerIdx = matrix.findIndex((row) => {
    const c0 = cleanText(row[0]).toLowerCase();
    const c2 = cleanText(row[2]).toLowerCase();
    return c0 === 'no' && c2 === 'nama';
  });

  if (headerIdx < 0) {
    throw new Error(
      'Format kolom sheet "FORMAT CREATE NIK" tidak dikenali (header No / Nama tidak ditemukan).'
    );
  }

  const records: SdmEmployeeRecord[] = [];
  const fieldFilledCounts: Record<SdmMandatoryFieldKey, number> = {
    noKtp: 0,
    noKk: 0,
    noNpwp: 0,
    noHp: 0,
    email: 0,
    namaIbu: 0,
    bpjsKesehatan: 0,
    noJamsostek: 0,
    kodeFaskes: 0,
    levelPendidikan: 0,
    jurusan: 0,
    instansiPendidikan: 0,
    noRekening: 0,
    namaPosisi: 0,
  };

  for (let r = headerIdx + 1; r < matrix.length; r++) {
    const row = matrix[r];
    const noNum = Number(cleanText(row[0]));
    const nama = cleanText(row[2]);
    if (!nama || Number.isNaN(noNum) || noNum <= 0) continue;

    const nik = cleanDocumentValue(row[1]);
    const hasNik = nik.length > 0;
    const noKtp = cleanDocumentValue(row[10]);
    const noKk = cleanDocumentValue(row[12]);
    const noNpwp = cleanDocumentValue(row[13]);
    const noHp = cleanDocumentValue(row[14]);
    const email = cleanDocumentValue(row[15]);
    const namaIbu = cleanDocumentValue(row[16]);
    const noBpjsKesehatan = cleanDocumentValue(row[18]);
    const noJamsostek = cleanDocumentValue(row[20]);
    const kodeFaskes = cleanDocumentValue(row[22]);
    const kodeFaskesGigi = cleanDocumentValue(row[23]);

    const levelPendidikanRaw = cleanText(row[47]);
    const levelPendidikan = decodeLookup(
      levelPendidikanRaw,
      lookups.levelPendidikan,
      'Belum Diisi'
    );
    const jurusan = cleanDocumentValue(row[49]);
    const instansiRaw = cleanText(row[50]);
    const instansiPendidikan = isPlaceholderEmpty(instansiRaw)
      ? ''
      : lookups.penyelenggaraPendidikan[instansiRaw] ?? instansiRaw;

    const noRekening = cleanDocumentValue(row[51]);
    const idBankRaw = cleanText(row[52]);
    const bankName = decodeLookup(idBankRaw, lookups.bank, 'Belum Diisi');
    const namaPosisi = cleanDocumentValue(row[59]) || 'Belum Diisi';

    const genderFallback = cleanText(row[72]);
    const jkDecoded = decodeLookup(row[6], lookups.jenisKelamin, '');
    const jenisKelamin = jkDecoded || genderFallback || '—';

    const checks: Record<SdmMandatoryFieldKey, boolean> = {
      noKtp: noKtp.length > 0,
      noKk: noKk.length > 0,
      noNpwp: noNpwp.length > 0,
      noHp: noHp.length > 0,
      email: email.length > 0,
      namaIbu: namaIbu.length > 0,
      bpjsKesehatan: noBpjsKesehatan.length > 0,
      noJamsostek: noJamsostek.length > 0,
      kodeFaskes: kodeFaskes.length > 0,
      levelPendidikan:
        !isPlaceholderEmpty(levelPendidikanRaw) &&
        levelPendidikan !== 'Belum Diisi',
      jurusan: jurusan.length > 0,
      instansiPendidikan: instansiPendidikan.length > 0,
      noRekening:
        noRekening.length > 0 &&
        !isPlaceholderEmpty(idBankRaw) &&
        bankName !== 'Belum Diisi',
      namaPosisi: !isPlaceholderEmpty(row[59]),
    };

    const missingFields: SdmMandatoryFieldKey[] = [];
    for (const key of SDM_MANDATORY_FIELD_KEYS) {
      if (checks[key]) {
        fieldFilledCounts[key]++;
      } else {
        missingFields.push(key);
      }
    }

    const totalMandatoryCount = SDM_MANDATORY_FIELD_KEYS.length;
    const filledMandatoryCount = totalMandatoryCount - missingFields.length;
    const completenessPct = Math.round(
      (filledMandatoryCount / totalMandatoryCount) * 100
    );
    const status: SdmEmployeeRecord['status'] =
      missingFields.length === 0 ? 'lengkap' : 'perlu-lengkapi';

    records.push({
      no: noNum,
      nik,
      hasNik,
      nama,
      tanggalLahir: cleanDocumentValue(row[3]) || '—',
      kotaLahir: cleanDocumentValue(row[4]) || '—',
      agama: decodeLookup(row[5], lookups.agama),
      jenisKelamin,
      alamat: cleanDocumentValue(row[7]) || '—',
      kota: cleanDocumentValue(row[8]) || '—',
      suku: decodeLookup(row[9], lookups.suku),
      noKtp,
      masaBerlakuKtp: cleanDocumentValue(row[11]) || '—',
      noKk,
      noNpwp,
      noHp,
      email,
      namaIbu,
      golonganDarah: decodeGolonganDarah(row[17], lookups.golonganDarah),
      noBpjsKesehatan,
      tglBpjsKesehatan: cleanDocumentValue(row[19]) || '—',
      noJamsostek,
      tglJamsostek: cleanDocumentValue(row[21]) || '—',
      kodeFaskes,
      kodeFaskesGigi,
      statusNikah: decodeLookup(row[24], lookups.statusNikah, '—'),
      tglNikah: cleanDocumentValue(row[25]) || '—',
      jumlahAnak: cleanDocumentValue(row[26]) || '0',
      levelPendidikan,
      tahunLulus: cleanDocumentValue(row[48]) || '—',
      jurusan,
      instansiPendidikan,
      noRekening,
      bankName,
      kantorCabangBank: cleanDocumentValue(row[53]) || '—',
      alamatBank: cleanDocumentValue(row[54]) || '—',
      namaDiRekening: cleanDocumentValue(row[55]) || '—',
      picHr: cleanDocumentValue(row[56]) || '—',
      namaPosisi,
      filledMandatoryCount,
      totalMandatoryCount,
      completenessPct,
      missingFields,
      status,
    });
  }

  if (records.length === 0) {
    throw new Error(
      'Tidak ada baris data karyawan yang valid di sheet "FORMAT CREATE NIK".'
    );
  }

  const buildBreakdown = (
    selector: (rec: SdmEmployeeRecord) => string
  ): SdmBreakdownItem[] => {
    const groups = new Map<string, SdmEmployeeRecord[]>();
    for (const rec of records) {
      const key = selector(rec) || 'Lainnya';
      const arr = groups.get(key) ?? [];
      arr.push(rec);
      groups.set(key, arr);
    }
    return Array.from(groups.entries())
      .map(([name, list]) => {
        const readyCount = list.filter((r) => r.status === 'lengkap').length;
        const avgCompletenessPct = Math.round(
          list.reduce((sum, r) => sum + r.completenessPct, 0) / list.length
        );
        return {
          name,
          count: list.length,
          readyCount,
          incompleteCount: list.length - readyCount,
          avgCompletenessPct,
        };
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  };

  const totalPersonnel = records.length;
  const readyCount = records.filter((r) => r.status === 'lengkap').length;
  const incompleteCount = totalPersonnel - readyCount;
  const nikCreatedCount = records.filter((r) => r.hasNik).length;
  const avgCompletenessPct = Number(
    (
      records.reduce((sum, r) => sum + r.completenessPct, 0) / totalPersonnel
    ).toFixed(1)
  );

  const fieldCompleteness: SdmFieldCompletenessItem[] =
    SDM_MANDATORY_FIELD_KEYS.map((key) => {
      const filledCount = fieldFilledCounts[key];
      const missingCount = totalPersonnel - filledCount;
      return {
        key,
        label: SDM_MANDATORY_FIELD_LABELS[key],
        filledCount,
        missingCount,
        pct: Math.round((filledCount / totalPersonnel) * 100),
      };
    });

  return {
    totalPersonnel,
    readyCount,
    incompleteCount,
    nikCreatedCount,
    avgCompletenessPct,
    records,
    posisiStats: buildBreakdown((r) => r.namaPosisi),
    pendidikanStats: buildBreakdown((r) => r.levelPendidikan),
    bankStats: buildBreakdown((r) => r.bankName),
    kotaStats: buildBreakdown((r) => r.kota.toUpperCase()),
    genderStats: buildBreakdown((r) => r.jenisKelamin),
    fieldCompleteness,
  };
}

async function fetchOptionalLookupCsv(gid: string): Promise<Record<string, string>> {
  try {
    const res = await fetch(buildSdmCsvExportUrl(gid));
    if (!res.ok) return {};
    const txt = await res.text();
    if (txt.trim().startsWith('<')) return {};
    return parseTwoColumnLookupCsv(txt);
  } catch {
    return {};
  }
}

export async function fetchKelengkapanSdmSheets(): Promise<{
  dataset: SdmSheetDataset;
  mainCsvUrl: string;
}> {
  const mainCsvUrl = buildSdmCsvExportUrl(FORMAT_CREATE_NIK_GID);

  const [
    mainRes,
    agama,
    suku,
    jenisKelamin,
    golonganDarah,
    statusNikah,
    levelPendidikan,
    bank,
    penyelenggaraPendidikan,
  ] = await Promise.all([
    fetch(mainCsvUrl),
    fetchOptionalLookupCsv(SDM_AGAMA_GID),
    fetchOptionalLookupCsv(SDM_SUKU_GID),
    fetchOptionalLookupCsv(SDM_JK_GID),
    fetchOptionalLookupCsv(SDM_GOLDAR_GID),
    fetchOptionalLookupCsv(SDM_STATUS_NIKAH_GID),
    fetchOptionalLookupCsv(SDM_LEVEL_PENDIDIKAN_GID),
    fetchOptionalLookupCsv(SDM_BANK_GID),
    fetchOptionalLookupCsv(SDM_PENYELENGGARA_GID),
  ]);

  if (!mainRes.ok) {
    throw new Error(
      'Gagal mengambil data Google Sheets Kelengkapan Data SDM QC2. Pastikan file dapat diakses publik.'
    );
  }

  const mainCsv = await mainRes.text();
  if (mainCsv.trim().startsWith('<!DOCTYPE') || mainCsv.trim().startsWith('<html')) {
    throw new Error(
      'Google Sheets Kelengkapan SDM mengembalikan halaman HTML, bukan CSV. Pastikan akses link disetel publik.'
    );
  }

  const dataset = parseFormatCreateNikCsv(mainCsv, {
    agama,
    suku,
    jenisKelamin,
    golonganDarah,
    statusNikah,
    levelPendidikan,
    bank,
    penyelenggaraPendidikan,
  });

  return { dataset, mainCsvUrl };
}
