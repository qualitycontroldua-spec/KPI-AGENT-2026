import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DETAIL_CUTI_GID,
  RESUME_ALL_CUTI_GID,
  buildCutiCsvUrl,
  parseDetailCutiCsv,
  parseResumeAllCutiCsv,
} from './cutiSheetParser';

test('buildCutiCsvUrl targets export CSV endpoint with exact gid', () => {
  assert.equal(
    buildCutiCsvUrl(DETAIL_CUTI_GID),
    'https://docs.google.com/spreadsheets/d/13IRW5MLIagDZKYAruMdlGzMHu6N1KYJA/export?format=csv&gid=1701023135'
  );
  assert.equal(
    buildCutiCsvUrl(RESUME_ALL_CUTI_GID),
    'https://docs.google.com/spreadsheets/d/13IRW5MLIagDZKYAruMdlGzMHu6N1KYJA/export?format=csv&gid=1434460168'
  );
});

test('parseDetailCutiCsv parses personnel, quota balances, monthly TGL CUTI/CUTI/CUDAK, and group aggregates', () => {
  const sampleCsv = [
    'NO,NAMA,TL,PERNER,LAYANAN,JABATAN,AWAL JOIN,PKWT 1,,TERAKHIR CUTI,ALL,,,JANUARI - FEBRUARI,,,MARET -  SEPTEMBER,,,2026,,,,,',
    ',,,,,,,AWAL KONTRAK,AKHIR KONTRAK,,JATAH CUTI,CUTI TERPAKAI,SISA CUTI,JATAH CUTI,CUTI TERPAKAI,SISA CUTI,JATAH CUTI,CUTI TERPAKAI,SISA CUTI,JAN,,,FEB,,',
    ',,,,,,,,,,,,,,,,,,,TGL CUTI,CUTI,CUDAK,TGL CUTI,CUTI,CUDAK',
    '1,Roy Sandi Andrian,Bayu Distika,68993,Quality Control 2,Non Agent,28/Agu/2013,01/Jan/2024,31/Des/2024,Oktober,12,3,9,2,0,2,8,2,6,29,1,0,,,',
    '2,Erwin Syahrier,Roy Sandi Andrian,56134,Quality Control 2,Non Agent,01/Des/2014,01/Jan/2024,31/Des/2024,November,12,12,0,2,2,0,8,8,0,,,1,5 & 6,2,0',
    '3,Kukuh Prastianingrum,Akbar Mubarok,186292,Quality Control 2,Agent,07/Okt/2021,01/Jan/2024,31/Des/2024,Mei,12,2,10,2,0,2,8,2,6,,,0,,,',
  ].join('\n');

  const parsed = parseDetailCutiCsv(sampleCsv);
  assert.equal(parsed.totalPersonnel, 3);
  assert.equal(parsed.totalJatah, 36);
  assert.equal(parsed.totalTerpakai, 17);
  assert.equal(parsed.totalSisa, 19);
  assert.equal(parsed.totalCudak, 1);
  assert.equal(parsed.habisCount, 1);
  assert.equal(parsed.tersediaCount, 2);

  assert.deepEqual(parsed.availableMonths, ['JANUARI', 'FEBRUARI']);

  const erwin = parsed.records.find((r) => r.nama === 'Erwin Syahrier');
  assert.ok(erwin);
  assert.equal(erwin.status, 'habis');
  assert.equal(erwin.totalCudak, 1);
  assert.equal(erwin.months['JANUARI']?.cudakDays, 1);
  assert.equal(erwin.months['FEBRUARI']?.tglCuti, '5 & 6');
  assert.equal(erwin.months['FEBRUARI']?.cutiDays, 2);
});

test('parseResumeAllCutiCsv extracts roster note, footnote, and side-by-side group blocks', () => {
  const sampleResumeCsv = [
    ',REKAP SISA CUTI QUALITY CONTROL 2,,,,,,,,,,,',
    ',Update s.d Roster 10 November 2026,,,,,,,,,,,',
    'NO,NON AGENT,Kontrak,,JANUARI - FEBRUARI,,MARET -  SEPTEMBER,,2026,,TERAKHIR CUTI,,AGUS HUMAEDI PERMANA,Kontrak,,JANUARI - FEBRUARI,,MARET -  SEPTEMBER,,2026,,TERAKHIR CUTI',
    ',,Awal,Akhir,Cuti Terpakai,Sisa Cuti,Cuti Terpakai,Sisa Cuti,Cuti Terpakai,Sisa Cuti,,,Awal,Akhir,Cuti Terpakai,Sisa Cuti,Cuti Terpakai,Sisa Cuti,Cuti Terpakai,Sisa Cuti,',
    '1,Roy Sandi Andrian,01/Jan/2024,31/Des/2024,12,0,2,0,3,9,Oktober,,Adelia Harvie Junicha,01/Jan/2024,31/Des/2024,12,0,0,0,3,9,Mei',
    '2,Erwin Syahrier,01/Jan/2024,31/Des/2024,12,14,2,1,12,0,November,,Aini Yulian Badri,01/Jan/2024,31/Des/2024,12,6,2,0,2,10,Juli',
    'Cudak = Mengurangi Jatah Cuti Tahunan,,,,,,,,,,,,Cudak = Mengurangi Jatah Cuti Tahunan,,,,,,,,,,',
  ].join('\n');

  const parsed = parseResumeAllCutiCsv(sampleResumeCsv);
  assert.equal(parsed.rosterUpdateNote, 'Update s.d Roster 10 November 2026');
  assert.equal(parsed.cudakFootnote, 'Cudak = Mengurangi Jatah Cuti Tahunan');
  assert.equal(parsed.groups.length, 2);
  assert.equal(parsed.groups[0].groupName, 'NON AGENT');
  assert.equal(parsed.groups[0].records.length, 2);
  assert.equal(parsed.groups[0].habisCount, 1);
  assert.equal(parsed.groups[1].groupName, 'AGUS HUMAEDI PERMANA');
  assert.equal(parsed.groups[1].records[0].nama, 'Adelia Harvie Junicha');
  assert.equal(parsed.groups[1].records[0].sisaCuti, 9);
});

test('parseDetailCutiCsv rejects unrelated sheets missing cuti headers', () => {
  assert.throws(
    () =>
      parseDetailCutiCsv(
        'NO,NAMA,ATASAN,JANUARI\n1,Budi,Andi,100%\n2,Sari,Andi,99%\n3,Rudi,Andi,98%'
      ),
    /tidak sesuai/
  );
});
