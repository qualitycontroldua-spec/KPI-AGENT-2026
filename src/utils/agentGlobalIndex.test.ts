import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildUnifiedAgentIndex,
  extractPublicShiftSchedules,
  findAgentProfileByIdentity,
  normalizeSearchName,
  normalizeSearchPerner,
  searchUnifiedAgents,
} from './agentGlobalIndex.ts';

test('normalizeSearchPerner cleans decimals, quotes, and punctuation', () => {
  assert.equal(normalizeSearchPerner('223456.0'), '223456');
  assert.equal(normalizeSearchPerner("'223456 "), '223456');
  assert.equal(normalizeSearchPerner('—'), '');
  assert.equal(normalizeSearchPerner('12'), '');
});

test('normalizeSearchName normalizes spacing and punctuation', () => {
  assert.equal(normalizeSearchName('  Aprilia,  Maharani. '), 'aprilia maharani');
});

test('buildUnifiedAgentIndex merges datasets across Name and PERNER', () => {
  const profiles = buildUnifiedAgentIndex({
    agentDataset: {
      agents: [
        {
          no: 1,
          nama: 'Aprilia Maharani',
          tl: 'TL Raka',
          avgConsumeYtdRaw: '98.5%',
          avgConsumeYtdVal: 98.5,
          kpiIndicatorRaw: '97.2%',
          kpiIndicatorVal: 97.2,
          competenceRaw: '96.0%',
          competenceVal: 96.0,
          hasilYtdRaw: '97.8%',
          hasilYtdVal: 97.8,
          rank: 2,
          tenure: '14 bln',
          ket: 'Aman',
          consistencyHitCount: 9,
          consistencyTotalCount: 10,
          months: {},
        },
      ],
      teamLeaders: ['TL Raka'],
      teamLeaderStats: [],
      availableMonths: ['JANUARI'],
    },
    teamLeaderKpiDataset: null,
    supervisorKpiDataset: null,
    supportKpiDataset: null,
    qadKpiDataset: null,
    pnpDataset: {
      records: [
        {
          no: 1,
          nama: 'APRILIA MAHARANI',
          atasan: 'TL Raka',
          posisi: 'Agent QC2',
          avgScore: 92.5,
          passCount: 8,
          filledMonthsCount: 8,
          passRate: 100,
          months: {},
        },
      ],
      positions: ['Agent QC2'],
      superiors: ['TL Raka'],
      availableMonths: ['JANUARI'],
      monthlyTrends: [],
      atasanStats: [],
      positionStats: [],
    },
    cutiDataset: {
      records: [
        {
          no: 1,
          nama: 'Aprilia Maharani',
          tl: 'TL Raka',
          perner: '229901',
          layanan: 'QC2',
          jabatan: 'Agent QC2',
          awalJoin: '2024-01-10',
          awalKontrak: '2025-01-01',
          akhirKontrak: '2026-12-31',
          terakhirCuti: '12 Okt 2026',
          jatahTotal: 12,
          terpakaiTotal: 10,
          sisaTotal: 2,
          janFebJatah: 2,
          janFebTerpakai: 2,
          janFebSisa: 0,
          marSepJatah: 10,
          marSepTerpakai: 8,
          marSepSisa: 2,
          totalCudak: 1,
          status: 'menipis',
          months: {},
        },
      ],
      availableMonths: ['JANUARI'],
      monthlyAggregates: [],
      tlStats: [],
      jabatanStats: [],
      totalPersonnel: 1,
      totalJatah: 12,
      totalTerpakai: 10,
      totalSisa: 2,
      totalCudak: 1,
      avgSisa: 2,
      habisCount: 0,
      menipisCount: 1,
      tersediaCount: 0,
      rosterUpdateNote: null,
      cudakFootnote: null,
      resumeGroups: [],
    },
    sdmDataset: null,
    tudinDataset: {
      availableMonths: ['OKTOBER'],
      monthlySummaries: [],
      resumeByMonth: {},
      personSummaries: [
        {
          personKey: 'name:aprilia maharani',
          no: 1,
          nama: 'Aprilia Maharani',
          tl: 'TL Raka',
          perner: '229901',
          posisi: 'Agent QC2',
          cumulative: {
            tudinMengajukan: 3,
            tudinDiajukan: 1,
            tusiftMengajukan: 0,
            tusiftDiajukan: 1,
            totalTudin: 4,
            totalTusift: 1,
            totalAll: 5,
            exceededCategories: ['tudinMengajukan'],
            hasViolation: true,
            maxCount: 3,
          },
          monthlyCounts: {},
          violationMonths: [
            { month: 'OKTOBER', categories: ['tudinMengajukan'], maxCount: 3 },
          ],
          hasMonthlyViolation: true,
          highestMonthlyCount: 3,
        },
      ],
      detailRecords: [],
      tlOptions: ['TL Raka'],
      posisiOptions: ['Agent QC2'],
      totals: {
        totalPersonnel: 1,
        totalDetailSubmissions: 0,
        totalTudinSubmissions: 4,
        totalTusiftSubmissions: 1,
        totalTudinMengajukan: 3,
        totalTudinDiajukan: 1,
        totalTusiftMengajukan: 0,
        totalTusiftDiajukan: 1,
        totalViolationCases: 1,
        uniqueViolationPersonnel: 1,
      },
    },
    rekapAbsenDataset: {
      availableMonths: ['OKTOBER'],
      monthlySummaries: [],
      realByMonth: {
        OKTOBER: {
          month: 'OKTOBER',
          daysInMonth: 2,
          dayHeaders: [
            { day: 1, dayName: 'Kam' },
            { day: 2, dayName: 'Jum' },
          ],
          rows: [
            {
              month: 'OKTOBER',
              no: 1,
              personKey: 'name:aprilia maharani',
              nama: 'Aprilia Maharani',
              perner: '229901',
              posisi: 'Agent QC2',
              dailyCodes: ['P1', 'L'],
            },
          ],
          shiftCodeCounts: { P1: 1, L: 1 },
          dailyStats: [],
        },
      },
      rekapByMonth: {},
      personSummaries: [
        {
          personKey: 'name:aprilia maharani',
          no: 1,
          nama: 'Aprilia Maharani',
          tl: 'TL Raka',
          perner: '229901',
          posisi: 'Agent QC2',
          monthsActive: 1,
          hkRoster: 22,
          hkRealisasi: 21,
          prodRoster: 22,
          prodRealisasi: 21,
          libur: 8,
          ctf: 0,
          alpha: 0,
          cudak: 1,
          cik: 0,
          cuti: 1,
          opname: 0,
          cm: 0,
          wio: 2,
          wfh: 0,
          rotasi: 0,
          resign: 0,
          shiftAllowance: 5,
          totalKetidakhadiran: 2,
          attendanceRatePct: 95.5,
          monthlyRecords: {},
        },
      ],
      tidakHadirRecords: [],
      tlOptions: ['TL Raka'],
      posisiOptions: ['Agent QC2'],
      tidakHadirTypeOptions: [],
      totals: {
        totalPersonnel: 1,
        hkRoster: 22,
        hkRealisasi: 21,
        attendanceRatePct: 95.5,
        prodRoster: 22,
        prodRealisasi: 21,
        productivityRatePct: 95.5,
        libur: 8,
        ctf: 0,
        alpha: 0,
        cudak: 1,
        cik: 0,
        cuti: 1,
        opname: 0,
        cm: 0,
        wio: 2,
        wfh: 0,
        rotasi: 0,
        resign: 0,
        shiftAllowance: 5,
        totalKetidakhadiran: 2,
        tidakHadirLogCount: 0,
      },
    },
    ccmDataset: {
      folderId: 'root',
      folderUrl: 'https://drive.google.com',
      sourceMode: 'live-drive',
      fetchedAt: '2026-11-29T00:00:00Z',
      months: [],
      documents: [],
      cases: [
        {
          id: 'case-1',
          month: 'JANUARI',
          monthLabel: 'Januari',
          monthOrder: 1,
          agentName: 'Aprilia Maharani',
          agentKey: 'aprilia maharani',
          stage: 'CCM 1',
          stageNumber: 1,
          konselingDoc: {
            id: 'd1',
            fileId: 'f1',
            fileName: 'Aprilia Maharani.pdf',
            month: 'JANUARI',
            monthLabel: 'Januari',
            monthOrder: 1,
            category: 'KONSELING',
            stage: 'CCM 1',
            stageNumber: 1,
            agentName: 'Aprilia Maharani',
            agentKey: 'aprilia maharani',
            fileUrl: 'https://drive.google.com/file/d/f1/view',
            previewUrl: 'https://drive.google.com/file/d/f1/preview',
            subFolderUrl: 'https://drive.google.com',
            monthFolderUrl: 'https://drive.google.com',
          },
          verifikasiDoc: null,
          status: 'belum-verifikasi',
        },
      ],
      agents: [
        {
          agentKey: 'aprilia maharani',
          agentName: 'Aprilia Maharani',
          totalDocuments: 1,
          konselingCount: 1,
          verifikasiCount: 0,
          lengkapCases: 0,
          pendingCases: 1,
          hasStage2OrHigher: false,
          monthsActive: ['JANUARI'],
          documents: [],
        },
      ],
      totals: {
        monthsWithFolder: 1,
        monthsWithActivity: 1,
        totalDocuments: 1,
        konselingCount: 1,
        verifikasiCount: 0,
        uniqueAgents: 1,
        lengkapCount: 0,
        belumVerifikasiCount: 1,
        tanpaKonselingCount: 0,
        repeatAgentsCount: 0,
        verificationRatePct: 0,
      },
    },
  });

  assert.equal(profiles.length, 1);
  const p = profiles[0];
  assert.equal(p.nama, 'Aprilia Maharani');
  assert.equal(p.perner, '229901');
  assert.equal(p.sourcesConnected, 6);
  assert.equal(p.hasTudinViolation, true);
  assert.equal(p.hasCcmDocs, true);
  assert.equal(p.hasCcmPendingVerif, true);
  assert.equal(p.hasLowCuti, true);
  assert.equal(p.absen?.latestRealMonth, 'OKTOBER');
  assert.deepEqual(p.absen?.realByMonth.OKTOBER.dailyCodes, ['P1', 'L']);

  assert.equal(searchUnifiedAgents(profiles, '229901').length, 1);
  assert.equal(searchUnifiedAgents(profiles, 'aprilia').length, 1);
  assert.equal(searchUnifiedAgents(profiles, '', 'tudin-violation').length, 1);
  assert.equal(searchUnifiedAgents(profiles, '', 'incomplete-sdm').length, 0);

  const foundByPerner = findAgentProfileByIdentity(profiles, { perner: '229901' });
  assert.equal(foundByPerner?.nama, 'Aprilia Maharani');
  const foundByName = findAgentProfileByIdentity(profiles, { nama: 'APRILIA MAHARANI' });
  assert.equal(foundByName?.perner, '229901');
  assert.equal(findAgentProfileByIdentity(profiles, { perner: '999999' }), null);

  const schedules = extractPublicShiftSchedules({
    availableMonths: ['OKTOBER'],
    monthlySummaries: [],
    realByMonth: {
      OKTOBER: {
        month: 'OKTOBER',
        daysInMonth: 2,
        dayHeaders: [
          { day: 1, dayName: 'Kam' },
          { day: 2, dayName: 'Jum' },
        ],
        rows: [
          {
            month: 'OKTOBER',
            no: 1,
            personKey: 'name:aprilia maharani',
            nama: 'Aprilia Maharani',
            perner: '229901',
            posisi: 'Agent QC2',
            dailyCodes: ['P1', 'L'],
          },
        ],
        shiftCodeCounts: { P1: 1, L: 1 },
        dailyStats: [],
      },
    },
    rekapByMonth: {},
    personSummaries: [
      {
        personKey: 'name:aprilia maharani',
        no: 1,
        nama: 'Aprilia Maharani',
        tl: 'TL Raka',
        perner: '229901',
        posisi: 'Agent QC2',
        monthsActive: 1,
        hkRoster: 22,
        hkRealisasi: 21,
        prodRoster: 22,
        prodRealisasi: 21,
        libur: 8,
        ctf: 0,
        alpha: 0,
        cudak: 1,
        cik: 0,
        cuti: 1,
        opname: 0,
        cm: 0,
        wio: 2,
        wfh: 0,
        rotasi: 0,
        resign: 0,
        shiftAllowance: 5,
        totalKetidakhadiran: 2,
        attendanceRatePct: 95.5,
        monthlyRecords: {},
      },
    ],
    tidakHadirRecords: [],
    tlOptions: ['TL Raka'],
    posisiOptions: ['Agent QC2'],
    tidakHadirTypeOptions: [],
    totals: {
      totalPersonnel: 1,
      hkRoster: 22,
      hkRealisasi: 21,
      attendanceRatePct: 95.5,
      prodRoster: 22,
      prodRealisasi: 21,
      productivityRatePct: 95.5,
      libur: 8,
      ctf: 0,
      alpha: 0,
      cudak: 1,
      cik: 0,
      cuti: 1,
      opname: 0,
      cm: 0,
      wio: 2,
      wfh: 0,
      rotasi: 0,
      resign: 0,
      shiftAllowance: 5,
      totalKetidakhadiran: 2,
      tidakHadirLogCount: 0,
    },
  });

  assert.deepEqual(schedules.availableMonths, ['OKTOBER']);
  assert.deepEqual(schedules.tlOptions, ['TL Raka']);
  assert.equal(schedules.byMonth.OKTOBER.rows[0].tl, 'TL Raka');
  assert.deepEqual(schedules.byMonth.OKTOBER.shiftCodes, ['L', 'P1']);
});
