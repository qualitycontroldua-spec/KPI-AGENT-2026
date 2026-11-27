import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDivisionKpiCsvUrl,
  parseDivisionKpiCsv,
} from './divisionKpiParser';

test('buildDivisionKpiCsvUrl targets KPI_SUPPORT and KPI_QAD tabs explicitly', () => {
  const url =
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/edit?gid=0#gid=0';
  assert.equal(
    buildDivisionKpiCsvUrl('support', url),
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/gviz/tq?tqx=out%3Acsv&sheet=KPI_SUPPORT'
  );
  assert.equal(
    buildDivisionKpiCsvUrl('qad', url),
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/gviz/tq?tqx=out%3Acsv&sheet=KPI_QAD'
  );
});

test('parseDivisionKpiCsv parses KPI_SUPPORT records, monthly metrics, final score, rank, and consistency', () => {
  const headers = [
    'NO',
    'NAMA',
    'ATASAN',
    'PERNER',
    'POSISI',
    'JANUARI KEHADIRAN INDIVIDU (10%)',
    '%',
    'KETERLAMBATAN (5%)',
    '%',
    'SLA REKAP DATA PERFORMANSI (5%)',
    '%',
    'AKURASI DATA PERFORMANSI (10%)',
    '%',
    'PROSES ADMINISTRATIF CCM (20%)',
    '%',
    'RESPON TIME (5%)',
    '%',
    'PENCAPAIAN TARGET LAYANAN (25%)',
    '%',
    'PENYELESAIAN LAPORAN(20%)',
    '%',
    'TOTAL',
    '',
    'FINAL PENCAPAIAN PENCAPAIAN',
    'RANK',
    '',
    'CONSISTENCY JAN',
    'FEB',
  ];

  const row1 = [
    '1',
    'Fahd Musthofa',
    'Roy Sandi Andrian',
    '224662',
    'SUPPORT',
    '100%',
    '10,0%',
    '0',
    '5%',
    '0,0%',
    '5%',
    '100',
    '10,0%',
    '100',
    '20%',
    '0 Menit',
    '5,0%',
    '124',
    '25%',
    '100',
    '20,0%',
    '100,0%',
    '',
    '99,9%',
    '2',
    '',
    '1',
    '1',
  ];

  const row2 = [
    '2',
    'Indah Rahmawati',
    'Roy Sandi Andrian',
    '224663',
    'SUPPORT',
    '100%',
    '10,0%',
    '0',
    '5%',
    '0,0%',
    '5%',
    '100',
    '10,0%',
    '100',
    '20%',
    '0 Menit',
    '5,0%',
    '124',
    '25%',
    '100',
    '20,0%',
    '100,0%',
    '',
    '100,0%',
    '1',
    '',
    '1',
    '0',
  ];

  const csv = [
    headers.map((v) => `"${v}"`).join(','),
    row1.map((v) => `"${v}"`).join(','),
    row2.map((v) => `"${v}"`).join(','),
  ].join('\n');

  const dataset = parseDivisionKpiCsv(csv, 'support');
  assert.equal(dataset.sheetName, 'KPI_SUPPORT');
  assert.equal(dataset.records.length, 2);
  assert.deepEqual(dataset.availableMonths, ['JANUARI']);
  assert.equal(dataset.parameters.length, 8);

  const fahd = dataset.records[0];
  assert.equal(fahd.perner, '224662');
  assert.equal(fahd.posisi, 'SUPPORT');
  assert.equal(fahd.finalVal, 99.9);
  assert.equal(fahd.rank, 2);
  assert.equal(fahd.consistencyHitCount, 2);
  assert.equal(fahd.consistencyTotalCount, 2);
  assert.equal(fahd.months.JANUARI.totalVal, 100);
  assert.equal(fahd.months.JANUARI.metrics.length, 8);
  assert.equal(fahd.months.JANUARI.metrics[4].weightedVal, 20);
});

test('parseDivisionKpiCsv parses KPI_QAD records including TARGET TAPPING and single-column IMPROVEMENT BUDDY', () => {
  const headers = [
    'NO',
    'NAMA',
    'ATASAN',
    'PERNER',
    'POSISI',
    'JANUARI KEHADIRAN INDIVIDU (10%)',
    '%',
    'KETERLAMBATAN (5%)',
    '%',
    'TARGET TAPPING',
    'TAPPING (15%)',
    '%',
    'EFEKTIFITAS IMPROVEMENT BUDDY (20%)',
    'PENCAPAIAN TARGET QUALITY LAYANAN (20%)',
    '%',
    'AKURASI TAPPING (10%)',
    '%',
    'IMPLEMENTASI REKOMENDASI & TINDAK LANJUT HASIL DARI QCO (10%)',
    '%',
    'KALIBRASI (10%)',
    '%',
    'TOTAL',
    'HASIL',
    'RANK',
    '',
    'CONSISTENCY JAN',
  ];

  const row1 = [
    '1',
    'Dicky Zul Akbar',
    'Roy Sandi Andrian',
    '224873',
    'QAD',
    '100%',
    '10,0%',
    '0',
    '5,0%',
    '1260',
    '1260',
    '15%',
    '20%',
    '100,0%',
    '20%',
    '5',
    '10%',
    '100',
    '10,0%',
    '3',
    '10,0%',
    '100,0%',
    '99,8%',
    '2',
    '',
    '1',
  ];

  const csv = [
    headers.map((v) => `"${v}"`).join(','),
    row1.map((v) => `"${v}"`).join(','),
  ].join('\n');

  const dataset = parseDivisionKpiCsv(csv, 'qad');
  assert.equal(dataset.sheetName, 'KPI_QAD');
  assert.equal(dataset.records.length, 1);
  assert.deepEqual(dataset.availableMonths, ['JANUARI']);
  assert.equal(dataset.parameters.length, 9);

  const dicky = dataset.records[0];
  assert.equal(dicky.finalVal, 99.8);
  assert.equal(dicky.rank, 2);
  const buddy = dicky.months.JANUARI.metrics.find(
    (m) => m.key === 'EFEKTIFITAS IMPROVEMENT BUDDY'
  );
  assert.equal(buddy?.weightedVal, 20);
  const targetTapping = dicky.months.JANUARI.metrics.find(
    (m) => m.key === 'TARGET TAPPING'
  );
  assert.equal(targetTapping?.isTargetColumn, true);
  assert.equal(targetTapping?.rawValue, '1260');
});

test('parseDivisionKpiCsv rejects swapped KPI_SUPPORT vs KPI_QAD sheets', () => {
  const supportHeader =
    '"NO","NAMA","ATASAN","PERNER","POSISI","JANUARI KEHADIRAN INDIVIDU (10%)","%","SLA REKAP DATA PERFORMANSI (5%)","%","TOTAL"\n' +
    '"1","Fahd","Roy","224662","SUPPORT","100%","10%","0%","5%","100%"';
  assert.throws(() => parseDivisionKpiCsv(supportHeader, 'qad'));

  const qadHeader =
    '"NO","NAMA","ATASAN","PERNER","POSISI","JANUARI KEHADIRAN INDIVIDU (10%)","%","TARGET TAPPING","KALIBRASI (10%)","%","TOTAL"\n' +
    '"1","Dicky","Roy","224873","QAD","100%","10%","1260","3","10%","100%"';
  assert.throws(() => parseDivisionKpiCsv(qadHeader, 'support'));
});
