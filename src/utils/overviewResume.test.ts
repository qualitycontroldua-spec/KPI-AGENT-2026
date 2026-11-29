import test from 'node:test';
import assert from 'node:assert/strict';
import { buildOverviewResume, calculateAgeYears } from './overviewResume';
import { buildDashboardSummary, parseKpiCsv } from './kpiParser';
import { DEFAULT_KPI_CSV } from '../data/defaultKpiCsv';
import { parseFormatCreateNikCsv } from '../services/sdmSheetParser';
import { parsePnpSheetCsv } from '../services/pnpSheetParser';
import { parseDetailCutiCsv } from '../services/cutiSheetParser';
import { parseDivisionKpiCsv } from '../services/divisionKpiParser';
import { buildTudinTusifDataset } from '../services/tudinTusifParser';
import {
  REKAP_ABSEN_MONTHLY_FILES,
  buildRekapAbsenDataset,
  parseAbsenRealCsv,
  parseAbsenRekapCsv,
  parseRekapTidakHadirCsv,
} from '../services/rekapAbsenParser';
import {
  CCM_VERIFIED_FALLBACK_FILES,
  CCM_VERIFIED_MONTH_FOLDERS,
  buildCcmDataset,
} from '../services/ccmDriveParser';

test('calculateAgeYears parses ISO and slash dates accurately and rejects placeholders', () => {
  const ref = new Date('2026-11-27T00:00:00Z');
  assert.equal(calculateAgeYears('1996-11-26', ref), 30);
  assert.equal(calculateAgeYears('1996-12-01', ref), 29);
  assert.equal(calculateAgeYears('15/05/1990', ref), 36);
  assert.equal(calculateAgeYears('1899-12-30', ref), null);
  assert.equal(calculateAgeYears('—', ref), null);
});

test('buildOverviewResume aggregates SDM gender, age buckets, KPI divisions, PNP, and Cuti cleanly', () => {
  const headerRows = Array.from({ length: 8 }, () => ',,,').join('\n');
  const sdmHeader = [
    'No', 'NIK', 'Nama', 'TGL LAHIR', 'KOTA LAHIR', 'ID AGAMA', 'ID JENIS KELAMIN',
    'ALAMAT', 'KOTA', 'ID SUKU', 'No KTP', 'MASA KTP', 'No KK', 'NO NPWP', 'No HP', 'EMAIL', 'NAMA IBU', 'ID GOLDAR',
    'NO BPJS KES', 'TGL BPJS', 'No Jamsostek', 'TGL JSK', 'Kode Faskes', 'Kode Gigi', 'Status Nikah', 'TGL NIKAH', 'ANAK',
    ...Array(20).fill(''),
    'ID PENDIDIKAN', 'THN LULUS', 'JURUSAN', 'INSTANSI', 'NO REK', 'ID BANK', 'CABANG', 'ALAMAT BANK', 'NAMA REK', 'PIC HR', '', '', 'NAMA POSISI',
  ].join(',');
  const sdmRow1 = [
    '1', '', 'Budi', '1995-01-10', 'Bogor', '1', '1',
    'Jl A', 'BOGOR', '1', '3201', 'SEUMUR HIDUP', '3202', '123', '081', 'budi@x.com', 'Siti', '1',
    '0001', '', '1600', '', '0102', '', '1', '', '1',
    ...Array(20).fill(''),
    '50', '2017', 'Manajemen', 'UI', '111', '76', 'Bogor', 'Jl B', 'Budi', 'HR', '', '', 'Agent',
  ].join(',');
  const sdmRow2 = [
    '2', '', 'Ani', '2000-06-15', 'Jakarta', '1', '2',
    'Jl C', 'JAKARTA', '2', '3203', 'SEUMUR HIDUP', '3204', '456', '082', 'ani@x.com', 'Dewi', '2',
    '0002', '', '1601', '', '', '', '0', '', '0',
    ...Array(20).fill(''),
    '43', '2021', 'Akuntansi', 'UNPAD', '222', '71', 'Jakarta', 'Jl D', 'Ani', 'HR', '', '', 'Support',
  ].join(',');
  const sdmDataset = parseFormatCreateNikCsv(`${headerRows}\n${sdmHeader}\n${sdmRow1}\n${sdmRow2}`);

  const pnpDataset = parsePnpSheetCsv([
    'NO,NAMA,ATASAN,POSISI,JANUARI,NILAI JANUARI',
    '1,Budi,Gema,Agent,100%,Lulus',
    '2,Ani,Rizal,Support,96%,Lulus',
  ].join('\n'));

  const cutiDetail = parseDetailCutiCsv([
    'NO,NAMA,TL,PERNER,LAYANAN,JABATAN,AWAL JOIN,AWAL KONTRAK,AKHIR KONTRAK,TERAKHIR CUTI,ALL,,,JANUARI - FEBRUARI,,,MARET - SEPTEMBER,,,',
    ',,,,,,,,,,,,,JANUARI,,,FEBRUARI,,,',
    ',,,,,,,,,,JATAH,TERPAKAI,SISA,JATAH,TERPAKAI,SISA,JATAH,TERPAKAI,SISA,TGL,CUTI,CUDAK,TGL,CUTI,CUDAK',
    '1,Budi,Gema,111,QC2,Agent,2024,2025,2026,10 Agu,12,4,8,2,1,1,8,3,5,10 Agu,1,0,,0,0',
    '2,Ani,Rizal,222,QC2,Support,2024,2025,2026,12 Sep,12,10,2,2,2,0,8,8,0,12 Sep,2,0,,0,0',
  ].join('\n'));
  const cutiDataset = {
    ...cutiDetail,
    rosterUpdateNote: null,
    cudakFootnote: null,
    resumeGroups: [],
  };

  const supportKpiDataset = parseDivisionKpiCsv(
    [
      'NO,NAMA,ATASAN,PERNER,POSISI,JANUARI KEHADIRAN INDIVIDU (20%),JANUARI SLA REKAP DATA PERFORMANSI (20%),JANUARI TOTAL,HASIL,RANK',
      '1,Ani,Rizal,222,Support,100%,100%,100%,98.5%,1',
    ].join('\n'),
    'support'
  );

  const teamLeaderKpiDataset = parseDivisionKpiCsv(
    [
      'NO,NAMA,ATASAN,PERNER,POSISI,JANUARI KEHADIRAN INDIVIDU (10%),KEHADIRAN TEAM (5%),PENCAPAIAN TEAM (30%),CCM ACTIVITY (10),TOTAL,HASIL,RANK',
      '1,Akbar Mubarok,Roy,111,TEAM LEADER,100%,5%,29%,100,97%,96.8%,1',
    ].join('\n'),
    'team-leader'
  );

  const supervisorKpiDataset = parseDivisionKpiCsv(
    [
      'NO,NAMA,ATASAN,PERNER,POSISI,JANUARI KEHADIRAN INDIVIDU (10%),KEHADIRAN TEAM (5%),SHARING KNOWLEDGE KEPADA TL DAN AGENT (5%),PEMBUATAN LAPORAN (10%),TOTAL',
      '1,Roy Sandi Andrian,Ismoyo,226808,Supervisor,100%,5%,5,10,99.1%',
    ].join('\n'),
    'supervisor'
  );

  const tudinDataset = buildTudinTusifDataset([
    {
      month: 'NOVEMBER',
      label: 'November',
      fileId: 'id-nov',
      fileUrl: 'https://drive.google.com/file/d/id-nov/view',
      resumeCsv: [
        'No,NAMA,TL,PERNER,POSISI,November Tudin (Mengajukan),Tudin (Diajukan),Tusift (Mengajukan),Tusift (Diajukan)',
        '1,Nurul Fauziah,Erwin Syahrier,226804,QUALITY CONTROL 2,0,0,0,4',
        '2,Ani,Rizal,222,Support,1,1,2,1',
      ].join('\n'),
      rekapCsv: [
        'Bulan,Timestamp,NAMA LENGKAP (SESUAI ROOSTER),TUDIN / TUSIFT,JABATAN,PERNER,TUDIN/TUSIFT DENGAN,TANGGAL TUDIN/TUSHIFT,TUDIN/TUSHIFT KE TANGGAL,TUSHIFT,ALASAN TUDIN/TUSHIFT,EVIDENCE APPROVAL TUDIN/TUSIF',
        'November,01/11/2026 10:00:00,Ani,TUSIFT,Support,222,Nurul Fauziah,02/11/2026,02/11/2026,A-F,Keperluan,https://drive.google.com/open?id=abc',
      ].join('\n'),
    },
  ]);

  const rekapAbsenDataset = buildRekapAbsenDataset([
    {
      file: REKAP_ABSEN_MONTHLY_FILES[10],
      rekapRows: parseAbsenRekapCsv(
        [
          ',,30,,TOTAL HK,,PRODUKTIVITAS,,LIBUR,CTF,ALPHA,CUDAK,CIK,CUTI,OPNAME,CM,WIO,WFH,ROTASI,RESIGN,SHIFT ALLOWANCE',
          'NO.,NAMA,PERNER,POSISI,ROSTER,REALISASI,ROSTER,REALISASI,,,,,,,,,,,,,',
          'BAYU,Budi,111,AGENT,21,20,21,20,9,1,,,,0,,,20,,,,8',
          'ROY,Ani,222,NON AGENT,21,19,21,20,9,1,,,1,,,,20,,,,9',
        ].join('\n'),
        'NOVEMBER'
      ),
      realMonth: parseAbsenRealCsv(
        [
          ',NAMA,11,,Min,Sen,Sel',
          ',,,POSISI,1,2,3',
          '1,Budi,111,AGENT,-,E,CTF',
          '2,Ani,222,NON AGENT,A,CDK,F',
        ].join('\n'),
        'NOVEMBER',
        3
      ),
      tidakHadirRows: parseRekapTidakHadirCsv(
        [
          'TGL,NAMA,PERNER,TIDAK HADIR,REASON,STATUS,KODE,UBAH,LINK UPLOAD',
          '2,Ani,222,CDK,Acara keluarga,OK,2-222,CDK,',
        ].join('\n'),
        'NOVEMBER'
      ),
    },
  ]);

  const ccmDataset = buildCcmDataset(
    CCM_VERIFIED_FALLBACK_FILES,
    CCM_VERIFIED_MONTH_FOLDERS
  );

  const kpiSummary = buildDashboardSummary(parseKpiCsv(DEFAULT_KPI_CSV).rows);

  const resume = buildOverviewResume({
    sdmDataset,
    cutiDataset,
    pnpDataset,
    agentDataset: null,
    teamLeaderKpiDataset,
    supportKpiDataset,
    qadKpiDataset: null,
    supervisorKpiDataset,
    tudinDataset,
    rekapAbsenDataset,
    ccmDataset,
    kpiSummary,
    divisionFilter: 'ALL',
    selectedPeriod: 'ALL',
    referenceDate: new Date('2026-11-27T00:00:00Z'),
  });

  assert.equal(resume.sdm.total, 2);
  assert.equal(resume.sdm.maleCount, 1);
  assert.equal(resume.sdm.femaleCount, 1);
  assert.equal(resume.sdm.readyCount, 1);
  assert.equal(resume.sdm.incompleteCount, 1);
  assert.equal(resume.sdm.avgAgeYears, 28.5);
  assert.equal(resume.pnp.totalParticipants, 2);
  assert.equal(resume.pnp.avgScore, 98);
  assert.equal(resume.cuti.totalSisa, 10);
  assert.equal(resume.cuti.totalTerpakai, 14);
  assert.equal(resume.kpi.teamLeaderAvg, 96.8);
  assert.equal(resume.kpi.supportAvg, 98.5);
  assert.equal(resume.kpi.supervisorAvg, 99.1);
  const tlCard = resume.kpi.divisionCards.find((c) => c.id === 'team-leader');
  const spvCard = resume.kpi.divisionCards.find((c) => c.id === 'supervisor');
  assert.equal(tlCard?.viewTarget, 'kpi-team-leader');
  assert.equal(tlCard?.avgScore, 96.8);
  assert.equal(spvCard?.viewTarget, 'kpi-supervisor');
  assert.equal(spvCard?.avgScore, 99.1);
  assert.ok(resume.kpi.monthlySeries.length > 0);
  assert.equal(resume.tudin.available, true);
  assert.equal(resume.tudin.totalAllResume, 9);
  assert.equal(resume.tudin.uniqueViolationPersonnel, 1);
  assert.equal(resume.tudin.categoryViolations.tusiftDiajukan, 1);
  assert.equal(resume.tudin.categoryViolations.tusiftMengajukan, 0);
  assert.equal(resume.tudin.violationHighlights[0]?.nama, 'Nurul Fauziah');
  assert.equal(resume.tudin.violationHighlights[0]?.maxCount, 4);
  assert.equal(resume.absen.available, true);
  assert.equal(resume.absen.hkRoster, 42);
  assert.equal(resume.absen.hkRealisasi, 39);
  assert.equal(resume.absen.totalKetidakhadiran, 3);
  assert.equal(resume.absen.tidakHadirLogCount, 1);
  assert.equal(resume.absen.absenceSlices.length, 2);
  assert.equal(resume.ccm.available, true);
  assert.equal(resume.ccm.totalDocuments, 69);
  assert.equal(resume.ccm.konselingCount, 36);
  assert.equal(resume.ccm.verifikasiCount, 33);
  assert.equal(resume.ccm.belumVerifikasiCount, 5);
});
