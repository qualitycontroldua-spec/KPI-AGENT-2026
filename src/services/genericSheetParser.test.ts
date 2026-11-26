import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGenericSheetCsv } from './genericSheetParser';

test('parseGenericSheetCsv parses arbitrary tabular spreadsheet and extracts numeric + category insights', () => {
  const csv = [
    'TANGGAL,NAMA AGENT,DIVISI,SKOR,STATUS',
    '2026-11-01,Andi,Team Leader,"98,5",Hadir',
    '2026-11-02,Budi,Team Leader,"95,0",Hadir',
    '2026-11-03,Citra,QAD,"92,0",Terlambat',
    '2026-11-04,Dewi,Support,"99,0",Hadir',
  ].join('\n');

  const dataset = parseGenericSheetCsv(csv);
  assert.deepEqual(dataset.headers, [
    'TANGGAL',
    'NAMA AGENT',
    'DIVISI',
    'SKOR',
    'STATUS',
  ]);
  assert.equal(dataset.rows.length, 4);
  assert.equal(dataset.numericSummaries.length, 1);
  assert.equal(dataset.numericSummaries[0].header, 'SKOR');
  assert.equal(Number(dataset.numericSummaries[0].average.toFixed(3)), 96.125);
  assert.equal(dataset.categoryColumnHeader, 'DIVISI');
  assert.equal(dataset.categoryBreakdown[0].label, 'Team Leader');
  assert.equal(dataset.categoryBreakdown[0].count, 2);
});
