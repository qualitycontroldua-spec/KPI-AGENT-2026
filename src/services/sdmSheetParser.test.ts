import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORMAT_CREATE_NIK_GID,
  buildSdmCsvExportUrl,
  parseFormatCreateNikCsv,
  parseTwoColumnLookupCsv,
} from './sdmSheetParser';

test('buildSdmCsvExportUrl targets Kelengkapan SDM spreadsheet and gid', () => {
  const url = buildSdmCsvExportUrl(FORMAT_CREATE_NIK_GID);
  assert.match(url, /1d1PMybZplnvWIfOFfmxlPyQlNavgiCQy/);
  assert.match(url, /gid=1862247167/);
});

test('parseTwoColumnLookupCsv parses id-label pairs', () => {
  const csv = [
    'id_bank,nama_bank,id_bank',
    '1,MANDIRI,1',
    '71,BCA,71',
    '76,BNI,76',
  ].join('\n');
  const map = parseTwoColumnLookupCsv(csv);
  assert.equal(map['71'], 'BCA');
  assert.equal(map['76'], 'BNI');
});

test('parseFormatCreateNikCsv parses complete and incomplete rows and decodes lookups', () => {
  const makeRow = (overrides: Record<number, string>) => {
    const arr = Array.from({ length: 73 }, () => '');
    for (const [k, v] of Object.entries(overrides)) {
      arr[Number(k)] = v;
    }
    return arr.map((v) => (v.includes(',') ? `"${v}"` : v)).join(',');
  };

  const headerRow = makeRow({
    0: 'No',
    1: 'NIK',
    2: 'Nama',
    3: 'Tanggal Lahir',
    4: 'Kota Lahir',
    5: 'ID Agama',
    6: 'ID Jenis Kelamin',
    7: 'Jalan',
    8: 'Kota',
    9: 'ID Suku',
    10: 'No KTP',
    11: 'Masa berlaku KTP',
    12: 'NO KK',
    13: 'NO NPWP',
    14: 'NO HP',
    15: 'Email',
    16: 'Nama Ibu Kandung',
    17: 'Golongan Darah',
    18: 'no_kartu_bpjs_kesehatan',
    20: 'No Jamsostek',
    22: 'kode_faskes',
    24: 'ID Status Nikah',
    47: 'ID Level Pendidikan',
    48: 'Tgl Lulus',
    49: 'Jurusan',
    50: 'Penyelenggara Pendidikan',
    51: 'No Rekening',
    52: 'id bank',
    59: 'Nama Posisi',
  });

  const completeRow = makeRow({
    0: '1',
    1: '',
    2: 'ROY SANDI ANDRIAN',
    3: '1990-10-28',
    4: 'CIANJUR',
    5: '1',
    6: '1',
    7: 'Kemang Kab Bogor',
    8: 'BOGOR',
    9: '2',
    10: '3203012810900006',
    11: 'SEUMUR HIDUP',
    12: '3203012203160012',
    13: '760373811406000',
    14: '087873756330',
    15: 'roysandi30@gmail.com',
    16: 'NURAENI NASUTION',
    17: '4',
    18: '0001465734339',
    20: '16029403082',
    22: '10041801',
    24: '1',
    47: '50',
    48: '2018',
    49: 'Akuntansi',
    50: '4929',
    51: '0573778374',
    52: '76',
    59: 'Supervisor',
  });

  const incompleteRow = makeRow({
    0: '2',
    1: '20260002',
    2: 'RISKA KOMALASARI',
    3: '2003-02-03',
    4: 'Tangerang',
    5: '1',
    6: '2',
    7: 'Kp. Ciapus',
    8: 'Kota Tangerang',
    9: '2',
    10: '3603014302030002',
    11: 'SEUMUR HIDUP',
    12: '3603012911070050',
    13: '-',
    14: '082311759007',
    15: 'riska@gmail.com',
    16: 'Usiah',
    17: '0',
    18: '0001371234',
    20: '-',
    22: '',
    24: '0',
    47: '50',
    48: '2024',
    49: 'Manajemen',
    50: '',
    51: '1234567890',
    52: '71',
    59: 'Agent',
  });

  const csv = [
    'CATATAN:,,Info',
    ',,',
    headerRow,
    completeRow,
    incompleteRow,
  ].join('\n');

  const dataset = parseFormatCreateNikCsv(csv, {
    penyelenggaraPendidikan: { '4929': 'Universitas Pakuan Bogor' },
  });

  assert.equal(dataset.totalPersonnel, 2);
  assert.equal(dataset.readyCount, 1);
  assert.equal(dataset.incompleteCount, 1);
  assert.equal(dataset.nikCreatedCount, 1);

  const first = dataset.records[0];
  assert.equal(first.status, 'lengkap');
  assert.equal(first.agama, 'Islam');
  assert.equal(first.jenisKelamin, 'Laki-Laki');
  assert.equal(first.levelPendidikan, 'S1');
  assert.equal(first.bankName, 'BNI');
  assert.equal(first.instansiPendidikan, 'Universitas Pakuan Bogor');

  const second = dataset.records[1];
  assert.equal(second.status, 'perlu-lengkapi');
  assert.equal(second.hasNik, true);
  assert.ok(second.missingFields.includes('noNpwp'));
  assert.ok(second.missingFields.includes('noJamsostek'));
  assert.ok(second.missingFields.includes('kodeFaskes'));
  assert.ok(second.missingFields.includes('instansiPendidikan'));
});

test('parseFormatCreateNikCsv rejects unrelated sheets missing No / Nama header', () => {
  const csv = 'ColA,ColB\n1,2\n3,4\n5,6';
  assert.throws(() => parseFormatCreateNikCsv(csv), /tidak dikenali/);
});
