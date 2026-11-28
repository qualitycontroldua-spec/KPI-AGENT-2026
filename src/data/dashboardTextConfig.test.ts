import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultDashboardTextConfig,
  mergeDashboardTextConfig,
} from './dashboardTextConfig';

test('createDefaultDashboardTextConfig covers all 4 divisions and 59 submenus', () => {
  const defaults = createDefaultDashboardTextConfig();
  assert.equal(defaults.brandTitle, 'Activity QC2');
  assert.equal(defaults.divisionNames.supervisor, 'Supervisor');
  assert.equal(defaults.divisionNames['team-leader'], 'Team Leader');
  assert.equal(defaults.divisionNames.support, 'Support');
  assert.equal(defaults.divisionNames.qad, 'QAD');
  assert.equal(defaults.kpiBreadcrumbName, 'KPI Agent Overview');
  assert.equal(defaults.agentBreadcrumbName, 'KPI Agent Detail');
  assert.equal(defaults.kpiTeamLeaderBreadcrumbName, 'KPI Leader');
  assert.equal(defaults.kpiSupervisorBreadcrumbName, 'KPI Supervisor');
  assert.equal(defaults.kpiSupportBreadcrumbName, 'KPI Support');
  assert.equal(defaults.kpiQadBreadcrumbName, 'KPI QAD');
  assert.equal(defaults.cutiBreadcrumbName, 'Rekap Sisa Cuti');
  assert.equal(defaults.sdmBreadcrumbName, 'Kelengkapan Data SDM QC2');
  assert.equal(defaults.tudinBreadcrumbName, 'Rekap Tudin Tushift');
  assert.equal(Object.keys(defaults.submenuLabels).length, 59);
});

test('mergeDashboardTextConfig preserves valid overrides and rejects empty values', () => {
  const merged = mergeDashboardTextConfig({
    hubTitle: 'Portal Operasional QC2',
    brandTitle: '   ',
    divisionNames: {
      supervisor: 'SPV QC2',
    },
    submenuLabels: {
      'tl-logbook-kendala': 'Log Book Kendala',
    },
    parameterLabels: {
      KEHADIRAN: 'Absensi Agent',
    },
  });

  assert.equal(merged.hubTitle, 'Portal Operasional QC2');
  assert.equal(merged.brandTitle, 'Activity QC2');
  assert.equal(merged.divisionNames.supervisor, 'SPV QC2');
  assert.equal(merged.divisionNames.qad, 'QAD');
  assert.equal(merged.submenuLabels['tl-logbook-kendala'], 'Log Book Kendala');
  assert.equal(merged.parameterLabels.KEHADIRAN, 'Absensi Agent');
  assert.equal(merged.parameterLabels.PNP, 'PNP');
});
