import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPnpSheetCsvUrl, parsePnpSheetCsv } from './pnpSheetParser';

test('buildPnpSheetCsvUrl targets gviz CSV endpoint for the PNP tab', () => {
  const url = buildPnpSheetCsvUrl(
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/edit?gid=0#gid=0',
    'PNP'
  );
  assert.equal(
    url,
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/gviz/tq?tqx=out%3Acsv&sheet=PNP'
  );
});

test('parsePnpSheetCsv parses personnel, positions, superiors, monthly scores, and aggregates', () => {
  const csv = [
    '"NO ","NAMA ","Atasan ","Posisi ","Hasil PNP Januari","Nilai","Februari","Nilai","Maret","Nilai"',
    '"1","Roy Sandi Andrian","Ismoyo","Supervisor","100","1","100","1","100","1"',
    '"2","Agus Humaedi Permana","Roy Sandi Andrian","Team Leader","100","1","95","1","100","1"',
    '"3","Riska Komalasari","Ahmad Fauzi","Agent","","","","","90","0"',
  ].join('\n');

  const parsed = parsePnpSheetCsv(csv);
  assert.equal(parsed.records.length, 3);
  assert.deepEqual(parsed.positions, ['Supervisor', 'Team Leader', 'Agent']);
  assert.deepEqual(parsed.availableMonths, ['JANUARI', 'FEBRUARI', 'MARET']);

  const riska = parsed.records[2];
  assert.equal(riska.nama, 'Riska Komalasari');
  assert.equal(riska.filledMonthsCount, 1);
  assert.equal(riska.passCount, 0);
  assert.equal(riska.avgScore, 90);
  assert.equal(riska.passRate, 0);

  const agus = parsed.records[1];
  assert.equal(agus.avgScore, 98.33);
  assert.equal(agus.passRate, 100);

  assert.equal(parsed.monthlyTrends[2].bulan, 'MARET');
  assert.equal(parsed.monthlyTrends[2].participantCount, 3);
  assert.equal(parsed.monthlyTrends[2].passCount, 2);
});
