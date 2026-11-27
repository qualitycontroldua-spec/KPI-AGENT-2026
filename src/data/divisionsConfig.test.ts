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
    supervisor: 8,
    'team-leader': 16,
    support: 12,
    qad: 12,
  });
});

test('All 48 submenus are distributed across analytics modules 02-06', () => {
  const total = getAllSubmenus().length;
  assert.equal(total, 48);
  const moduleSum =
    getSubmenusByModule('activity').length +
    getSubmenusByModule('performance').length +
    getSubmenusByModule('attendance').length +
    getSubmenusByModule('divisions').length +
    getSubmenusByModule('reporting').length;
  assert.equal(moduleSum, total);
});

test('Team Leader KPI Agent 2026, AGENT, and PNP route inside performance-kpi dropdown', () => {
  const match = findDivisionAndSubmenu('team-leader', 'tl-kpi-agent-2026');
  assert.ok(match);
  assert.equal(match.division.name, 'Team Leader');
  assert.equal(match.item.label, 'KPI Agent 2026');
  assert.equal(match.item.kind, 'kpi-agent');
  assert.equal(match.item.module, 'performance');
  assert.equal(match.item.parentGroup, 'performance-kpi');

  const agentMatch = findDivisionAndSubmenu('team-leader', 'tl-agent-2026');
  assert.ok(agentMatch);
  assert.equal(agentMatch.division.name, 'Team Leader');
  assert.equal(agentMatch.item.label, 'AGENT');
  assert.equal(agentMatch.item.kind, 'agent-list');
  assert.equal(agentMatch.item.module, 'performance');
  assert.equal(agentMatch.item.parentGroup, 'performance-kpi');

  const pnpMatch = findDivisionAndSubmenu('team-leader', 'tl-pnp-2026');
  assert.ok(pnpMatch);
  assert.equal(pnpMatch.division.name, 'Team Leader');
  assert.equal(pnpMatch.item.label, 'PNP');
  assert.equal(pnpMatch.item.kind, 'pnp-list');
  assert.equal(pnpMatch.item.module, 'performance');
  assert.equal(pnpMatch.item.parentGroup, 'performance-kpi');
});

test('Supervisor and Support KPI 2026 submenus are marked kpi-division', () => {
  const supKpi = findDivisionAndSubmenu('supervisor', 'sup-kpi-2026');
  const supportKpi = findDivisionAndSubmenu('support', 'sup-support-kpi-2026');
  assert.equal(supKpi?.item.kind, 'kpi-division');
  assert.equal(supportKpi?.item.kind, 'kpi-division');
});

test('All submenu IDs are unique across all divisions', () => {
  const ids = DIVISIONS_CONFIG.flatMap((d) => d.items.map((i) => i.id));
  assert.equal(new Set(ids).size, ids.length);
});
