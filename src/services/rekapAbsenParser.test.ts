import assert from 'node:assert/strict';
import test from 'node:test';
import {
  REKAP_ABSEN_MONTHLY_FILES,
  buildRekapAbsenDataset,
  classifyRealShiftCode,
  parseAbsenRealCsv,
  parseAbsenRekapCsv,
  parseRekapTidakHadirCsv,
} from './rekapAbsenParser';

const SAMPLE_REKAP_CSV = [
  ',,31,,TOTAL HK,,PRODUKTIVITAS,,LIBUR,CTF,ALPHA,CUDAK,CIK,CUTI,OPNAME,CM,WIO,WFH,ROTASI,RESIGN,SHIFT ALLOWANCE',
  'NO.,NAMA,PERNER,POSISI,ROSTER,REALISASI,ROSTER,REALISASI,,,,,,,,,,,,,',
  'BAYU,ROY SANDI ANDRIAN,10252213,NON AGENT,20,20,20,20,11,,,,,,,,20,,,,',
  'ROY,AGUS HUMAEDI PERMANA,10252014,NON AGENT,20,19,20,20,11,1,,,,,,,20,,,,9',
  'GEMA,RESY ARINI,10253182,AGENT,20,18,20,20,11,2,,,,,,,20,,,,7',
].join('\n');

const SAMPLE_REKAP_NOV_CSV = [
  ',,31,,TOTAL HK,,PRODUKTIVITAS,,LIBUR,CTF,ALPHA,CUDAK,CIK,CUTI,OPNAME,CM,WIO,WFH,ROTASI,RESIGN,SHIFT ALLOWANCE',
  'NO.,NAMA,PERNER,POSISI,ROSTER,REALISASI,ROSTER,REALISASI,,,,,,,,,,,,,',
  'GEMA,RESY ARINI,226805,AGENT,21,16,21,20,9,4,,,,,,,20,,,,',
].join('\n');

const SAMPLE_REAL_CSV = [
  ',NAMA,2,,Min,Sen,Sel,Rab,Kam',
  ',,,POSISI,1,2,3,4,5',
  '1,ROY SANDI ANDRIAN,10252213,NON AGENT,-,B,B,B,B',
  '2,AGUS HUMAEDI PERMANA,10252014,NON AGENT,A,CTF,F,-,G',
  '3,RESY ARINI,10253182,AGENT,CT,-,E,F,OP',
].join('\n');

const SAMPLE_TIDAK_HADIR_CSV = [
  'TGL,NAMA,PERNER,TIDAK HADIR,REASON,STATUS,KODE,UBAH,LINK UPLOAD',
  '1,ABC,123,CDK,CONTOH,OK,1-123,CDK,',
  '2,Agus Humaedi Permana,224669,CTF,cacar,OK,2-224669,CTF,https://drive.google.com/open?id=abc123',
  '3,Resy Arini,226805,OP,Demam tinggi,OK,3-226805,OP,',
].join('\n');

test('parseAbsenRekapCsv parses REKAP header totals and ketidakhadiran metrics', () => {
  const rows = parseAbsenRekapCsv(SAMPLE_REKAP_CSV, 'JANUARI');
  assert.equal(rows.length, 3);
  assert.equal(rows[0].tl, 'BAYU');
  assert.equal(rows[0].hkRoster, 20);
  assert.equal(rows[0].hkRealisasi, 20);
  assert.equal(rows[0].attendanceRatePct, 100);
  assert.equal(rows[1].ctf, 1);
  assert.equal(rows[1].shiftAllowance, 9);
  assert.equal(rows[1].totalKetidakhadiran, 1);
  assert.equal(rows[2].posisi, 'AGENT');
  assert.equal(rows[2].ctf, 2);
});

test('parseAbsenRealCsv captures daily schedule columns and shift counts', () => {
  const real = parseAbsenRealCsv(SAMPLE_REAL_CSV, 'FEBRUARI', 5);
  assert.equal(real.daysInMonth, 5);
  assert.equal(real.dayHeaders.length, 5);
  assert.equal(real.dayHeaders[0].dayName, 'Min');
  assert.equal(real.rows.length, 3);
  assert.deepEqual(real.rows[1].dailyCodes, ['A', 'CTF', 'F', '-', 'G']);
  assert.equal(real.dailyStats[1].hadirCount, 1);
  assert.equal(real.dailyStats[1].liburCount, 1);
  assert.equal(real.dailyStats[1].absenCount, 1);
  assert.equal(classifyRealShiftCode('CTF'), 'absen');
  assert.equal(classifyRealShiftCode('-'), 'libur');
  assert.equal(classifyRealShiftCode('E'), 'hadir');
});

test('parseRekapTidakHadirCsv filters out example template row and preserves evidence', () => {
  const rows = parseRekapTidakHadirCsv(SAMPLE_TIDAK_HADIR_CSV, 'NOVEMBER');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].nama, 'Agus Humaedi Permana');
  assert.equal(rows[0].tidakHadir, 'CTF');
  assert.equal(rows[0].linkUpload, 'https://drive.google.com/open?id=abc123');
  assert.equal(rows[1].tidakHadir, 'OP');
});

test('buildRekapAbsenDataset consolidates mid-year PERNER changes cleanly', () => {
  const janFile = REKAP_ABSEN_MONTHLY_FILES[0];
  const novFile = REKAP_ABSEN_MONTHLY_FILES[10];

  const dataset = buildRekapAbsenDataset([
    {
      file: janFile,
      rekapRows: parseAbsenRekapCsv(SAMPLE_REKAP_CSV, 'JANUARI'),
      realMonth: parseAbsenRealCsv(SAMPLE_REAL_CSV, 'JANUARI', 5),
      tidakHadirRows: [],
    },
    {
      file: novFile,
      rekapRows: parseAbsenRekapCsv(SAMPLE_REKAP_NOV_CSV, 'NOVEMBER'),
      realMonth: parseAbsenRealCsv(SAMPLE_REAL_CSV, 'NOVEMBER', 5),
      tidakHadirRows: parseRekapTidakHadirCsv(SAMPLE_TIDAK_HADIR_CSV, 'NOVEMBER'),
    },
  ]);

  assert.equal(dataset.availableMonths.length, 2);
  assert.equal(dataset.totals.totalPersonnel, 3);
  const resy = dataset.personSummaries.find((p) => p.nama === 'RESY ARINI');
  assert.ok(resy);
  assert.equal(resy.monthsActive, 2);
  assert.equal(resy.perner, '226805');
  assert.equal(resy.ctf, 6);
  assert.equal(resy.hkRoster, 41);
  assert.equal(resy.hkRealisasi, 34);
  assert.equal(dataset.totals.tidakHadirLogCount, 2);
});
