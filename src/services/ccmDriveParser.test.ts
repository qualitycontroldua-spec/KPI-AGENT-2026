import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CCM_VERIFIED_FALLBACK_FILES,
  CCM_VERIFIED_MONTH_FOLDERS,
  buildCcmDataset,
  parseCcmFileName,
  resolveCcmMonthMeta,
} from './ccmDriveParser';

test('parseCcmFileName extracts stage and clean agent name across all filename conventions', () => {
  assert.deepEqual(parseCcmFileName('Aprilia Maharani.pdf'), {
    agentName: 'Aprilia Maharani',
    agentKey: 'aprilia maharani',
    stage: 'Umum',
    stageNumber: 1,
  });

  assert.deepEqual(parseCcmFileName('Salinan Aprilia Maharani.pdf'), {
    agentName: 'Aprilia Maharani',
    agentKey: 'aprilia maharani',
    stage: 'Umum',
    stageNumber: 1,
  });

  assert.deepEqual(parseCcmFileName('Konseling 1- Raden Dang Rosa.pdf'), {
    agentName: 'Raden Dang Rosa',
    agentKey: 'raden dang rosa',
    stage: 'Konseling 1',
    stageNumber: 1,
  });

  assert.deepEqual(parseCcmFileName('KONSELING 2 - DERY FRAJA.pdf'), {
    agentName: 'Dery Fraja',
    agentKey: 'dery fraja',
    stage: 'Konseling 2',
    stageNumber: 2,
  });

  assert.deepEqual(
    parseCcmFileName('Verifikasi Konseling 1 - Farah Dianing.pdf'),
    {
      agentName: 'Farah Dianing',
      agentKey: 'farah dianing',
      stage: 'Konseling 1',
      stageNumber: 1,
    }
  );
});

test('resolveCcmMonthMeta maps numbered Drive folder names cleanly', () => {
  const okt = resolveCcmMonthMeta('10. Oktober');
  assert.equal(okt.key, 'OKTOBER');
  assert.equal(okt.order, 10);

  const nov = resolveCcmMonthMeta('11. November');
  assert.equal(nov.key, 'NOVEMBER');
  assert.equal(nov.order, 11);
});

test('buildCcmDataset aggregates all 69 verified CCM PDFs, pairs Konseling vs Verifikasi, and flags October pending verification', () => {
  const ds = buildCcmDataset(
    CCM_VERIFIED_FALLBACK_FILES,
    CCM_VERIFIED_MONTH_FOLDERS
  );

  assert.equal(ds.totals.monthsWithFolder, 10);
  assert.equal(ds.totals.totalDocuments, 69);
  assert.equal(ds.totals.konselingCount, 36);
  assert.equal(ds.totals.verifikasiCount, 33);

  // Mei should pair Farah Dianing Sekarsari + Verifikasi Farah Dianing cleanly (4/4)
  const mei = ds.months.find((m) => m.month === 'MEI');
  assert.ok(mei);
  assert.equal(mei.lengkapCount, 4);
  assert.equal(mei.belumVerifikasiCount, 0);

  // Juni has 20 Konseling + 21 Verifikasi (Muhammad Subekti without Konseling)
  const juni = ds.months.find((m) => m.month === 'JUNI');
  assert.ok(juni);
  assert.equal(juni.lengkapCount, 20);
  assert.equal(juni.tanpaKonselingCount, 1);

  // Oktober has 5 Konseling and 0 Verifikasi
  const okt = ds.months.find((m) => m.month === 'OKTOBER');
  assert.ok(okt);
  assert.equal(okt.konselingCount, 5);
  assert.equal(okt.verifikasiCount, 0);
  assert.equal(okt.belumVerifikasiCount, 5);

  // Repeat/Stage-2 detection includes Dery Fraja (Konseling 2) & Aprilia Maharani
  const dery = ds.agents.find((a) => a.agentKey === 'dery fraja');
  assert.ok(dery);
  assert.equal(dery.hasStage2OrHigher, true);
});
