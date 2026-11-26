import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIVISIONS_CONFIG,
  findDivisionAndSubmenu,
} from './divisionsConfig';

test('DIVISIONS_CONFIG has 4 divisions with exact submenu counts matching Activity QC2', () => {
  assert.equal(DIVISIONS_CONFIG.length, 4);

  const counts = Object.fromEntries(
    DIVISIONS_CONFIG.map((division) => [division.id, division.items.length])
  );
  assert.deepEqual(counts, {
    supervisor: 8,
    'team-leader': 14,
    support: 12,
    qad: 12,
  });
});

test('Team Leader KPI Agent 2026 routes to kpi-agent kind', () => {
  const match = findDivisionAndSubmenu('team-leader', 'tl-kpi-agent-2026');
  assert.ok(match);
  assert.equal(match.division.name, 'Team Leader');
  assert.equal(match.item.label, 'KPI Agent 2026');
  assert.equal(match.item.kind, 'kpi-agent');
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
