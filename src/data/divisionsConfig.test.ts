import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANALYTICS_MODULES,
  DIVISIONS_CONFIG,
  findDivisionAndSubmenu,
  getAllSubmenus,
  getSubmenusByModule,
} from './divisionsConfig';

test('ANALYTICS_MODULES defines all 7 enterprise modules 01-07', () => {
  assert.equal(ANALYTICS_MODULES.length, 7);
  assert.deepEqual(
    ANALYTICS_MODULES.map((m) => `${m.code}:${m.id}`),
    [
      '01:overview',
      '02:activity',
      '03:performance',
      '04:attendance',
      '05:divisions',
      '06:reporting',
      '07:settings',
    ]
  );
});

test('DIVISIONS_CONFIG has 4 divisions with exact submenu counts matching Activity QC2', () => {
  assert.equal(DIVISIONS_CONFIG.length, 4);

  const counts = Object.fromEntries(
    DIVISIONS_CONFIG.map((division) => [division.id, division.items.length])
  );
  assert.deepEqual(counts, {
    supervisor: 14,
    'team-leader': 16,
    support: 17,
    qad: 12,
  });
});

test('All 59 submenus are distributed across analytics modules 02-06', () => {
  const total = getAllSubmenus().length;
  assert.equal(total, 59);
  const moduleSum =
    getSubmenusByModule('activity').length +
    getSubmenusByModule('performance').length +
    getSubmenusByModule('attendance').length +
    getSubmenusByModule('divisions').length +
    getSubmenusByModule('reporting').length;
  assert.equal(moduleSum, total);
});

test('Team Leader KPI dropdown contains KPI Leader, KPI Agent Overview, and KPI Agent Detail (no Support/QAD/Supervisor/PNP)', () => {
  const tl = DIVISIONS_CONFIG.find((d) => d.id === 'team-leader');
  assert.ok(tl);
  const tlDropdownItems = tl.items.filter(
    (i) => i.parentGroup === 'performance-kpi'
  );
  assert.deepEqual(
    tlDropdownItems.map((i) => `${i.id}:${i.kind}`),
    [
      'tl-kpi-leader:kpi-team-leader',
      'tl-kpi-agent-2026:kpi-agent',
      'tl-agent-2026:agent-list',
    ]
  );

  const tlPnp = findDivisionAndSubmenu('team-leader', 'tl-pnp');
  assert.equal(tlPnp?.item.kind, 'pnp-list');
  assert.equal(tlPnp?.item.parentGroup, undefined);
});

test('Supervisor and Support KPI 2026 dropdowns include all 6 separated KPIs and division PnP menus', () => {
  for (const [divId, group] of [
    ['supervisor', 'supervisor-kpi'],
    ['support', 'support-kpi'],
  ] as const) {
    const div = DIVISIONS_CONFIG.find((d) => d.id === divId);
    assert.ok(div);
    const kpis = div.items.filter((i) => i.parentGroup === group);
    assert.deepEqual(
      kpis.map((i) => i.kind),
      [
        'kpi-supervisor',
        'kpi-team-leader',
        'kpi-agent',
        'agent-list',
        'kpi-support',
        'kpi-qad',
      ]
    );
    const pnp = div.items.find((i) => i.kind === 'pnp-list');
    assert.ok(pnp);
    assert.equal(pnp.label, 'PnP');
    assert.equal(pnp.parentGroup, undefined);
  }
});

test('PNP never appears inside any KPI dropdown and QAD QMS & PnP routes to live PNP', () => {
  const all = getAllSubmenus();
  const pnpInsideDropdown = all.filter(
    ({ item }) => item.kind === 'pnp-list' && item.parentGroup !== undefined
  );
  assert.equal(pnpInsideDropdown.length, 0);

  const qadPnp = findDivisionAndSubmenu('qad', 'qad-qms-pnp');
  assert.equal(qadPnp?.item.kind, 'pnp-list');
});

test('Support Rekap Sisa Cuti routes to live sisa-cuti view and is marked live built-in', () => {
  const cuti = findDivisionAndSubmenu('support', 'sup-sisa-cuti');
  assert.equal(cuti?.item.kind, 'sisa-cuti');
  assert.equal(cuti?.item.module, 'attendance');
});

test('Support Kelengkapan data sdm qc2 routes to live kelengkapan-sdm view', () => {
  const sdm = findDivisionAndSubmenu('support', 'sup-kelengkapan-sdm');
  assert.equal(sdm?.item.kind, 'kelengkapan-sdm');
  assert.equal(sdm?.item.module, 'divisions');
});

test('Support Rekap Tudin Tushift routes to live tudin-tushift view', () => {
  const tudin = findDivisionAndSubmenu('support', 'sup-tudin-tushift');
  assert.equal(tudin?.item.kind, 'tudin-tushift');
  assert.equal(tudin?.item.module, 'attendance');
});

test('Support Rekap Absen QC2 routes to live rekap-absen view', () => {
  const absen = findDivisionAndSubmenu('support', 'sup-rekap-absen');
  assert.equal(absen?.item.kind, 'rekap-absen');
  assert.equal(absen?.item.module, 'attendance');
});

test('Support CCM routes to live ccm-drive view under divisions module', () => {
  const ccm = findDivisionAndSubmenu('support', 'sup-ccm');
  assert.equal(ccm?.item.kind, 'ccm-drive');
  assert.equal(ccm?.item.module, 'divisions');
});

test('All submenu IDs are unique across all divisions', () => {
  const ids = DIVISIONS_CONFIG.flatMap((d) => d.items.map((i) => i.id));
  assert.equal(new Set(ids).size, ids.length);
});
