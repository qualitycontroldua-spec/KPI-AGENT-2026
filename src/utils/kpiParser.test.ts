import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_KPI_CSV } from '../data/defaultKpiCsv';
import {
  buildDashboardSummary,
  evaluateKpiRow,
  parseCsvLine,
  parseKpiCsv,
  parseNumericValue,
  serializeGlidePivotCsv,
  serializeRawCsv,
} from './kpiParser';

test('parseCsvLine handles quoted Indonesian decimal commas accurately', () => {
  const fields = parseCsvLine('JANUARI,KEHADIRAN,"0,95",99.41%');
  assert.deepEqual(fields, ['JANUARI', 'KEHADIRAN', '0,95', '99.41%']);
});

test('parseKpiCsv parses all 60 rows from KPI_AGENT_2026 without errors', () => {
  const { rows, error } = parseKpiCsv(DEFAULT_KPI_CSV);
  assert.equal(error, undefined);
  assert.equal(rows.length, 60);
  assert.equal(rows[0].bulan, 'JANUARI');
  assert.equal(rows[0].parameter, 'KEHADIRAN');
  assert.equal(rows[0].targetRaw, '0,95');
  assert.equal(rows[0].pencapaianRaw, '99.41%');
});

test('parseNumericValue normalizes ratios, percentages, and unit strings', () => {
  assert.equal(parseNumericValue('0,95', 'KEHADIRAN', true), 95);
  assert.equal(parseNumericValue('99.41%', 'KEHADIRAN', false), 99.41);
  assert.equal(parseNumericValue('Max 60 Mnt', 'KETERLAMBATAN', true), 60);
  assert.equal(parseNumericValue('100 / Day', 'CONSUME ORDER', true), 100);
  assert.equal(parseNumericValue('', 'QM SCORE', false), null);
});

test('evaluateKpiRow evaluates min vs max thresholds and pending rows properly', () => {
  const kehadiranMet = evaluateKpiRow({
    id: '1',
    bulan: 'JANUARI',
    parameter: 'KEHADIRAN',
    targetRaw: '0,95',
    pencapaianRaw: '99.41%',
  });
  assert.equal(kehadiranMet.status, 'met');
  assert.equal(kehadiranMet.deltaValue, 4.41);

  const keterlambatanMet = evaluateKpiRow({
    id: '2',
    bulan: 'JANUARI',
    parameter: 'KETERLAMBATAN',
    targetRaw: 'Max 60 Mnt',
    pencapaianRaw: '0',
  });
  assert.equal(keterlambatanMet.status, 'met');
  assert.equal(keterlambatanMet.deltaDisplay, '0 Mnt (Nihil)');

  const keterlambatanMissed = evaluateKpiRow({
    id: '3',
    bulan: 'FEBRUARI',
    parameter: 'KETERLAMBATAN',
    targetRaw: 'Max 60 Mnt',
    pencapaianRaw: '75',
  });
  assert.equal(keterlambatanMissed.status, 'missed');

  const novemberPending = evaluateKpiRow({
    id: '4',
    bulan: 'NOVEMBER',
    parameter: 'PNP',
    targetRaw: '95',
    pencapaianRaw: '',
  });
  assert.equal(novemberPending.status, 'pending');
  assert.equal(novemberPending.actualValue, null);
});

test('buildDashboardSummary excludes empty Nov/Dec rows from averages and counts 10/12 months complete', () => {
  const { rows } = parseKpiCsv(DEFAULT_KPI_CSV);
  const summary = buildDashboardSummary(rows);

  assert.equal(summary.totalRows, 60);
  assert.equal(summary.filledRows, 50);
  assert.equal(summary.metRows, 50);
  assert.equal(summary.missedRows, 0);
  assert.equal(summary.pendingRows, 10);
  assert.equal(summary.completedMonths, 10);
  assert.equal(summary.overallComplianceRate, 100);

  const consumeOrder = summary.parameterStats.find((p) => p.parameter === 'CONSUME ORDER');
  assert.ok(consumeOrder);
  assert.equal(consumeOrder.average, 137.1);
  assert.equal(consumeOrder.max, 160);
  assert.equal(consumeOrder.bestMonth, 'MARET');
});

test('serializeRawCsv and serializeGlidePivotCsv produce valid CSV structures', () => {
  const { rows } = parseKpiCsv(DEFAULT_KPI_CSV);
  const roundTrip = parseKpiCsv(serializeRawCsv(rows));
  assert.equal(roundTrip.rows.length, 60);

  const summary = buildDashboardSummary(rows);
  const pivotCsv = serializeGlidePivotCsv(summary);
  const pivotLines = pivotCsv.split('\n');
  assert.equal(pivotLines.length, 13); // 1 header + 12 months
  assert.ok(pivotLines[3].startsWith('MARET,3,Lengkap,99.27,0,160,99.93,100.00,5,5'));
});
