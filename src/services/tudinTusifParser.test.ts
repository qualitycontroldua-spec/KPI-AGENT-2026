import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTudinTusifDataset,
  buildTudinTusifGvizCsvUrl,
  evaluateTudinTusifRule,
  parseTudinRekapCsv,
  parseTudinResumeCsv,
} from './tudinTusifParser';

test('evaluateTudinTusifRule flags strictly > 2 per category and allows <= 2', () => {
  const okAtLimit = evaluateTudinTusifRule(2, 2, 2, 2);
  assert.equal(okAtLimit.hasViolation, false);
  assert.deepEqual(okAtLimit.exceededCategories, []);
  assert.equal(okAtLimit.totalTudin, 4);
  assert.equal(okAtLimit.totalTusift, 4);
  assert.equal(okAtLimit.totalAll, 8);

  const singleViolation = evaluateTudinTusifRule(0, 0, 2, 3);
  assert.equal(singleViolation.hasViolation, true);
  assert.deepEqual(singleViolation.exceededCategories, ['tusiftDiajukan']);
  assert.equal(singleViolation.maxCount, 3);

  const multiViolation = evaluateTudinTusifRule(3, 1, 4, 2);
  assert.equal(multiViolation.hasViolation, true);
  assert.deepEqual(multiViolation.exceededCategories, [
    'tudinMengajukan',
    'tusiftMengajukan',
  ]);
});

test('parseTudinResumeCsv handles normal headers, September blank NO header, and skips footer total rows', () => {
  const septemberCsv = [
    '                       ,NAMA ,TL ,PERNER ,POSISI ,SEPTEMBER Tudin (Mengajukan),Tudin (Diajukan),Tusift (Mengajukan),Tusift (Diajukan)',
    '1,Roy Sandi Andrian,Dian Haiyuna,226808,SUPERVISOR,0,0,0,0',
    '2,Rima Yulianti,Gema Gemilang,226780,AGENT,0,0,0,3',
    ',,,,,37,38,53,51',
  ].join('\n');

  const records = parseTudinResumeCsv(septemberCsv, 'SEPTEMBER');
  assert.equal(records.length, 2);
  assert.equal(records[0].nama, 'Roy Sandi Andrian');
  assert.equal(records[0].counts.hasViolation, false);
  assert.equal(records[1].nama, 'Rima Yulianti');
  assert.equal(records[1].counts.tusiftDiajukan, 3);
  assert.equal(records[1].counts.hasViolation, true);
  assert.deepEqual(records[1].counts.exceededCategories, ['tusiftDiajukan']);
});

test('parseTudinRekapCsv parses both January (Bukaajacoba header) and November formats cleanly', () => {
  const januaryCsv = [
    'Bukaajacoba,Timestamp,NAMA LENGKAP (SESUAI ROOSTER),TUDIN / TUSIFT,JABATAN,PERNER,TUDIN/TUSIFT DENGAN,TANGGAL TUDIN/TUSHIFT,TUDIN/TUSHIFT KE TANGGAL,TUSHIFT,ALASAN TUDIN/TUSHIFT,EVIDENCE APPROVAL TUDIN/TUSIF',
    'Januari,31/12/2025 13:29:38,Dhyas Lestari,TUSIFT,AGENT,180626,Ravika Ramadhani,01/01/2026,01/01/2026,B-D,Keperluan pribadi,https://drive.google.com/open?id=123',
    'Januari,31/12/2025 23:47:32,Adelia Harvie Junicha,TUDIN,AGENT,110125,Rismawati,03/01/2026,05/01/2026,TUDIN,Ada urusan,https://drive.google.com/open?id=456',
    ',,,,,,,,,,,',
  ].join('\n');

  const rows = parseTudinRekapCsv(januaryCsv, 'JANUARI');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].jenis, 'TUSIFT');
  assert.equal(rows[0].kodeShift, 'B-D');
  assert.equal(rows[0].denganNama, 'Ravika Ramadhani');
  assert.equal(rows[1].jenis, 'TUDIN');
  assert.equal(rows[1].tanggalAsal, '03/01/2026');
  assert.equal(rows[1].keTanggal, '05/01/2026');
});

test('buildTudinTusifDataset aggregates multi-month data and preserves per-month >2x violations', () => {
  const oktResume = [
    'No ,NAMA ,TL ,PERNER ,POSISI ,OKTOBER Tudin (Mengajukan),Tudin (Diajukan),Tusift (Mengajukan),Tusift (Diajukan)',
    '1,Nurul Fauziah,Ahmad Fauzi,224901,AGENT,0,1,1,2',
    '2,Armanzuli Hasmi,Ahmad Fauzi,224902,AGENT,0,1,1,3',
  ].join('\n');
  const novResume = [
    'No ,NAMA ,TL ,PERNER ,POSISI ,November Tudin (Mengajukan),Tudin (Diajukan),Tusift (Mengajukan),Tusift (Diajukan)',
    '1,Nurul Fauziah,Ahmad Fauzi,224901,AGENT,0,0,0,4',
    '2,Armanzuli Hasmi,Ahmad Fauzi,224902,AGENT,0,0,1,1',
  ].join('\n');
  const rekapStub = [
    'Bulan,Timestamp,NAMA LENGKAP (SESUAI ROOSTER),TUDIN / TUSIFT,JABATAN,PERNER,TUDIN/TUSIFT DENGAN,TANGGAL TUDIN/TUSHIFT,TUDIN/TUSHIFT KE TANGGAL,TUSHIFT,ALASAN TUDIN/TUSHIFT,EVIDENCE APPROVAL TUDIN/TUSIF',
    'Oktober,01/10/2026 10:00:00,Armanzuli Hasmi,TUSIFT,AGENT,224902,Nurul Fauziah,02/10/2026,02/10/2026,F-E,Keperluan,https://drive.google.com/open?id=abc',
  ].join('\n');

  const dataset = buildTudinTusifDataset([
    {
      month: 'NOVEMBER',
      label: 'November',
      fileId: 'id-nov',
      fileUrl: 'https://drive.google.com/file/d/id-nov/view',
      resumeCsv: novResume,
      rekapCsv: rekapStub,
    },
    {
      month: 'OKTOBER',
      label: 'Oktober',
      fileId: 'id-okt',
      fileUrl: 'https://drive.google.com/file/d/id-okt/view',
      resumeCsv: oktResume,
      rekapCsv: rekapStub,
    },
  ]);

  // Sorted chronologically OKTOBER -> NOVEMBER
  assert.deepEqual(dataset.availableMonths, ['OKTOBER', 'NOVEMBER']);
  assert.equal(dataset.totals.totalPersonnel, 2);
  assert.equal(dataset.totals.totalViolationCases, 2);
  assert.equal(dataset.totals.uniqueViolationPersonnel, 2);

  const nurul = dataset.personSummaries.find((p) => p.nama === 'Nurul Fauziah');
  assert.ok(nurul);
  assert.equal(nurul.cumulative.tusiftDiajukan, 6);
  assert.equal(nurul.hasMonthlyViolation, true);
  assert.equal(nurul.violationMonths.length, 1);
  assert.equal(nurul.violationMonths[0].month, 'NOVEMBER');
  assert.equal(nurul.violationMonths[0].maxCount, 4);
});

test('buildTudinTusifGvizCsvUrl encodes sheet names properly', () => {
  assert.equal(
    buildTudinTusifGvizCsvUrl('abc123', 'Rekap Tudin & Tusift'),
    'https://docs.google.com/spreadsheets/d/abc123/gviz/tq?tqx=out:csv&sheet=Rekap%20Tudin%20%26%20Tusift'
  );
});

test('buildTudinTusifDataset consolidates same person across mid-year PERNER change and keeps latest PERNER', () => {
  const janResume = [
    'No ,NAMA ,TL ,PERNER ,POSISI ,JANUARI Tudin (Mengajukan),Tudin (Diajukan),Tusift (Mengajukan),Tusift (Diajukan)',
    '1,Roy Sandi Andrian,Dian Haiyuna,68993,SUPERVISOR,1,0,1,0',
  ].join('\n');
  const novResume = [
    'No ,NAMA ,TL ,PERNER ,POSISI ,November Tudin (Mengajukan),Tudin (Diajukan),Tusift (Mengajukan),Tusift (Diajukan)',
    '1,Roy Sandi Andrian,Dian Haiyuna,226808,SUPERVISOR,0,1,2,0',
  ].join('\n');
  const rekapEmpty =
    'Bulan,Timestamp,NAMA LENGKAP (SESUAI ROOSTER),TUDIN / TUSIFT,JABATAN,PERNER,TUDIN/TUSIFT DENGAN,TANGGAL TUDIN/TUSHIFT,TUDIN/TUSHIFT KE TANGGAL,TUSHIFT,ALASAN TUDIN/TUSHIFT,EVIDENCE APPROVAL TUDIN/TUSIF';

  const dataset = buildTudinTusifDataset([
    {
      month: 'JANUARI',
      label: 'Januari',
      fileId: 'id-jan',
      fileUrl: 'https://drive.google.com/file/d/id-jan/view',
      resumeCsv: janResume,
      rekapCsv: rekapEmpty,
    },
    {
      month: 'NOVEMBER',
      label: 'November',
      fileId: 'id-nov',
      fileUrl: 'https://drive.google.com/file/d/id-nov/view',
      resumeCsv: novResume,
      rekapCsv: rekapEmpty,
    },
  ]);

  assert.equal(dataset.totals.totalPersonnel, 1);
  assert.equal(dataset.personSummaries.length, 1);
  const roy = dataset.personSummaries[0];
  assert.equal(roy.nama, 'Roy Sandi Andrian');
  assert.equal(roy.perner, '226808');
  assert.equal(roy.cumulative.tudinMengajukan, 1);
  assert.equal(roy.cumulative.tudinDiajukan, 1);
  assert.equal(roy.cumulative.tusiftMengajukan, 3);
  assert.equal(Object.keys(roy.monthlyCounts).length, 2);
});

