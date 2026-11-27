import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAgentSheetCsvUrl,
  parseAgentSheetCsv,
} from './agentSheetParser';

test('buildAgentSheetCsvUrl targets gviz CSV endpoint for the KPI_AGENT_DETAIL tab', () => {
  const url = buildAgentSheetCsvUrl(
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/edit?gid=0#gid=0'
  );
  assert.equal(
    url,
    'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/gviz/tq?tqx=out%3Acsv&sheet=KPI_AGENT_DETAIL'
  );
});

test('parseAgentSheetCsv extracts agents, monthly parameters, YTD totals, rank, and TL stats', () => {
  const headers = new Array(172).fill('');
  headers[0] = 'NO';
  headers[1] = 'NAMA';
  headers[2] = 'TL';
  headers[3] = 'JANUARI KEHADIRAN';
  headers[135] = 'INDIKATOR A AVG. CONSUME';
  headers[139] = 'AVG. CONSUME (100%)';
  headers[146] = 'TOTAL';
  headers[154] = 'HASIL';
  headers[156] = 'RANK';
  headers[157] = 'TENUR';
  headers[160] = 'CONSISTENCY JAN';

  const makeRow = (
    no: string,
    nama: string,
    tl: string,
    janConsume: string,
    janTotal: string,
    ytdConsume: string,
    hasil: string,
    rank: string
  ) => {
    const r = new Array(172).fill('');
    r[0] = no;
    r[1] = nama;
    r[2] = tl;
    r[3] = '100%';
    r[5] = '0';
    r[7] = janConsume;
    r[9] = '100';
    r[11] = '100';
    r[13] = janTotal;
    r[135] = ytdConsume;
    r[139] = '261,0%';
    r[146] = '64,9%';
    r[154] = hasil;
    r[156] = rank;
    r[157] = '> 12 Bulan';
    r[160] = '1';
    r[161] = '1';
    return r.map((v) => `"${v}"`).join(',');
  };

  const csv = [
    headers.map((h) => `"${h}"`).join(','),
    makeRow('1', 'Budi Santoso', 'Agus Humaedi Permana', '125,8', '100%', '250,6', '133,53%', '2'),
    makeRow('2', 'Siti Rahma', 'Akbar Mubarok', '142,0', '100%', '280,4', '146,17%', '1'),
  ].join('\n');

  const parsed = parseAgentSheetCsv(csv);
  assert.equal(parsed.agents.length, 2);
  assert.deepEqual(parsed.teamLeaders, ['Agus Humaedi Permana', 'Akbar Mubarok']);
  assert.deepEqual(parsed.availableMonths, ['JANUARI']);

  const siti = parsed.agents[1];
  assert.equal(siti.nama, 'Siti Rahma');
  assert.equal(siti.rank, 1);
  assert.equal(siti.hasilYtdVal, 146.17);
  assert.equal(siti.avgConsumeYtdVal, 280.4);
  assert.equal(siti.consistencyHitCount, 2);
  assert.equal(siti.consistencyTotalCount, 2);
  assert.equal(siti.months.JANUARI.avgConsumeVal, 142);

  assert.equal(parsed.teamLeaderStats[0].tl, 'Akbar Mubarok');
  assert.equal(parsed.teamLeaderStats[0].avgHasilYtd, 146.17);
});
