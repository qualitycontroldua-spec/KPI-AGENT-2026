import { MONTHS_ORDER } from '../types/kpi';

export const CCM_DRIVE_FOLDER_ID = '1ngjLU_YbcBndght2gbmoX7Zx_jVC9DAT';
export const CCM_DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/1ngjLU_YbcBndght2gbmoX7Zx_jVC9DAT?hl=ID';

export type CcmCategory = 'KONSELING' | 'VERIFIKASI';

export interface CcmRawMonthFolder {
  id: string;
  name: string;
}

export interface CcmRawDriveFile {
  monthFolderName: string;
  monthFolderId: string;
  category: CcmCategory;
  subFolderName: string;
  subFolderId: string;
  fileId: string;
  fileName: string;
}

export interface CcmDocumentRecord {
  id: string;
  fileId: string;
  fileName: string;
  month: string;
  monthLabel: string;
  monthOrder: number;
  category: CcmCategory;
  stage: string;
  stageNumber: number;
  agentName: string;
  agentKey: string;
  fileUrl: string;
  previewUrl: string;
  subFolderUrl: string;
  monthFolderUrl: string;
}

export type CcmPairingStatus =
  | 'lengkap'
  | 'belum-verifikasi'
  | 'tanpa-konseling';

export interface CcmCasePairing {
  id: string;
  month: string;
  monthLabel: string;
  monthOrder: number;
  agentName: string;
  agentKey: string;
  stage: string;
  stageNumber: number;
  konselingDoc: CcmDocumentRecord | null;
  verifikasiDoc: CcmDocumentRecord | null;
  status: CcmPairingStatus;
}

export interface CcmMonthSummary {
  month: string;
  label: string;
  shortLabel: string;
  monthOrder: number;
  folderId: string;
  folderUrl: string;
  hasSubfolders: boolean;
  konselingCount: number;
  verifikasiCount: number;
  totalDocuments: number;
  lengkapCount: number;
  belumVerifikasiCount: number;
  tanpaKonselingCount: number;
  verificationRatePct: number;
}

export interface CcmAgentSummary {
  agentKey: string;
  agentName: string;
  totalDocuments: number;
  konselingCount: number;
  verifikasiCount: number;
  lengkapCases: number;
  pendingCases: number;
  hasStage2OrHigher: boolean;
  monthsActive: string[];
  documents: CcmDocumentRecord[];
}

export interface CcmDataset {
  folderId: string;
  folderUrl: string;
  sourceMode: 'live-drive' | 'verified-snapshot';
  fetchedAt: string;
  months: CcmMonthSummary[];
  documents: CcmDocumentRecord[];
  cases: CcmCasePairing[];
  agents: CcmAgentSummary[];
  totals: {
    monthsWithFolder: number;
    monthsWithActivity: number;
    totalDocuments: number;
    konselingCount: number;
    verifikasiCount: number;
    uniqueAgents: number;
    lengkapCount: number;
    belumVerifikasiCount: number;
    tanpaKonselingCount: number;
    repeatAgentsCount: number;
    verificationRatePct: number;
  };
}

const MONTH_META: {
  key: string;
  label: string;
  shortLabel: string;
  order: number;
  aliases: string[];
}[] = [
  { key: 'JANUARI', label: 'Januari', shortLabel: 'Jan', order: 1, aliases: ['januari', 'jan'] },
  { key: 'FEBRUARI', label: 'Februari', shortLabel: 'Feb', order: 2, aliases: ['februari', 'feb'] },
  { key: 'MARET', label: 'Maret', shortLabel: 'Mar', order: 3, aliases: ['maret', 'mar'] },
  { key: 'APRIL', label: 'April', shortLabel: 'Apr', order: 4, aliases: ['april', 'apr'] },
  { key: 'MEI', label: 'Mei', shortLabel: 'Mei', order: 5, aliases: ['mei', 'may'] },
  { key: 'JUNI', label: 'Juni', shortLabel: 'Jun', order: 6, aliases: ['juni', 'jun'] },
  { key: 'JULI', label: 'Juli', shortLabel: 'Jul', order: 7, aliases: ['juli', 'jul'] },
  { key: 'AGUSTUS', label: 'Agustus', shortLabel: 'Agu', order: 8, aliases: ['agustus', 'agu', 'aug'] },
  { key: 'SEPTEMBER', label: 'September', shortLabel: 'Sep', order: 9, aliases: ['september', 'sep'] },
  { key: 'OKTOBER', label: 'Oktober', shortLabel: 'Okt', order: 10, aliases: ['oktober', 'okt', 'oct'] },
  { key: 'NOVEMBER', label: 'November', shortLabel: 'Nov', order: 11, aliases: ['november', 'nov'] },
  { key: 'DESEMBER', label: 'Desember', shortLabel: 'Des', order: 12, aliases: ['desember', 'des', 'dec'] },
];

export const CCM_VERIFIED_MONTH_FOLDERS: CcmRawMonthFolder[] = [
  { id: '1gVWESZ_AKnZFzuxWJEYjONyOTa3KQsJX', name: '1. Januari' },
  { id: '1UhQfzXcii_fwMQaFmgB0GIIik-97CY_R', name: '2. Februari' },
  { id: '1NSDjWwiMR7pYxk3dMT5Ti31NuLxsbe2P', name: '3. Maret' },
  { id: '17_U_IMeLIgscoAEU-k6Nfz6t0y8oo7l8', name: '4. April' },
  { id: '1EYipFiF1THiic5NyKpxTcKuq7zyu8Zjw', name: '5. Mei' },
  { id: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo', name: '6. Juni' },
  { id: '1lwu5k-hBJ5yHxTmqSxAZ2HmL3j84LgSB', name: '7. Juli' },
  { id: '1UoPeg87CaoIRU-y_1aSBHc9BqMO_AmEw', name: '8. Agustus' },
  { id: '18EVdvwhCe7eD5AYBpyL-FL2CbsFuQIbN', name: '9. September' },
  { id: '1OriUlL1yovqX3cfn7nOwtBebAcOIQqul', name: '10. Oktober' },
];

export const CCM_VERIFIED_FALLBACK_FILES: CcmRawDriveFile[] = [
  // 1. Januari
  {
    monthFolderName: '1. Januari',
    monthFolderId: '1gVWESZ_AKnZFzuxWJEYjONyOTa3KQsJX',
    category: 'KONSELING',
    subFolderName: 'KONSELING',
    subFolderId: '1707V8aQ_qScwCmYqa7RYLRc-xAjx51xm',
    fileId: '1ow3ql7npKAlF-1wIrNx9M90Zi4DuvQvr',
    fileName: 'Aprilia Maharani.pdf',
  },
  {
    monthFolderName: '1. Januari',
    monthFolderId: '1gVWESZ_AKnZFzuxWJEYjONyOTa3KQsJX',
    category: 'VERIFIKASI',
    subFolderName: 'VERIFIKASI',
    subFolderId: '1OQFlV9A_tKBgdzZjpXTCRhNOEyKpFpyW',
    fileId: '1FMG7yHLiufuP9MUlzHYowDqHctbrneaG',
    fileName: 'Salinan Aprilia Maharani.pdf',
  },
  // 2. Februari
  {
    monthFolderName: '2. Februari',
    monthFolderId: '1UhQfzXcii_fwMQaFmgB0GIIik-97CY_R',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1mY-U1cs7W9JaZoHb3mb8scyZxr8I6K-6',
    fileId: '1zUbsnsx5vBVU0OYgDCwl2WG7ZaP9g8iH',
    fileName: 'Aprilia Maharani.pdf',
  },
  // 3. Maret
  {
    monthFolderName: '3. Maret',
    monthFolderId: '1NSDjWwiMR7pYxk3dMT5Ti31NuLxsbe2P',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1Nv4LeGI2B_R7UWv_6gIUk5c0YkcXgvP7',
    fileId: '1igFKScx_JKMoztWCon5uuMzsKlhMI6xA',
    fileName: 'Adelia Havie Junicha.pdf',
  },
  {
    monthFolderName: '3. Maret',
    monthFolderId: '1NSDjWwiMR7pYxk3dMT5Ti31NuLxsbe2P',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1pTj2WI8bVp26zYFEj1IW0kDmdIXhUCvf',
    fileId: '19jrNA28-__QqnKBubQFVGI52NDJFY4zV',
    fileName: 'Adelia Havie Junicha.pdf',
  },
  // 5. Mei
  {
    monthFolderName: '5. Mei',
    monthFolderId: '1EYipFiF1THiic5NyKpxTcKuq7zyu8Zjw',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1fgD9WkA3KzjLNp3Q9iqrHYowcz0I8Xwl',
    fileId: '1uyVqu51uXCqXX9u9sUZAtEBSNmk-B3WF',
    fileName: 'Adelia Harvie Junicha.pdf',
  },
  {
    monthFolderName: '5. Mei',
    monthFolderId: '1EYipFiF1THiic5NyKpxTcKuq7zyu8Zjw',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1fgD9WkA3KzjLNp3Q9iqrHYowcz0I8Xwl',
    fileId: '11K92ndOD5OuaELueLvk1nha6aE6xSA6d',
    fileName: 'Konseling 1 - Farah Dianing Sekarsari.pdf',
  },
  {
    monthFolderName: '5. Mei',
    monthFolderId: '1EYipFiF1THiic5NyKpxTcKuq7zyu8Zjw',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1fgD9WkA3KzjLNp3Q9iqrHYowcz0I8Xwl',
    fileId: '1jdngRscLXhQKYjFmDp8LhuFuwe2dMR7u',
    fileName: 'M. Tirta negara.pdf',
  },
  {
    monthFolderName: '5. Mei',
    monthFolderId: '1EYipFiF1THiic5NyKpxTcKuq7zyu8Zjw',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1fgD9WkA3KzjLNp3Q9iqrHYowcz0I8Xwl',
    fileId: '1wcGjtTGa-E54RaVCzzK3syNgqGiQycWj',
    fileName: 'Thariq Ramadhan.pdf',
  },
  {
    monthFolderName: '5. Mei',
    monthFolderId: '1EYipFiF1THiic5NyKpxTcKuq7zyu8Zjw',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1GE0-G-hlHgVoM6NRXU2ApmrqcvTi_d64',
    fileId: '14zo-kEB4rALU3LSRjzDsJbxQIvt6Nk3K',
    fileName: 'Adelia Harvie Junicha.pdf',
  },
  {
    monthFolderName: '5. Mei',
    monthFolderId: '1EYipFiF1THiic5NyKpxTcKuq7zyu8Zjw',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1GE0-G-hlHgVoM6NRXU2ApmrqcvTi_d64',
    fileId: '1RicT_95_DvRiKD7ZMVBu8rVV7hfBEo_h',
    fileName: 'M. Tirta negara.pdf',
  },
  {
    monthFolderName: '5. Mei',
    monthFolderId: '1EYipFiF1THiic5NyKpxTcKuq7zyu8Zjw',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1GE0-G-hlHgVoM6NRXU2ApmrqcvTi_d64',
    fileId: '1KhxG9t4rljhVbK8ZgEYwfpM6bKyx2ksW',
    fileName: 'Thariq Ramadhan.pdf',
  },
  {
    monthFolderName: '5. Mei',
    monthFolderId: '1EYipFiF1THiic5NyKpxTcKuq7zyu8Zjw',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1GE0-G-hlHgVoM6NRXU2ApmrqcvTi_d64',
    fileId: '1A0He_OmrPfVz6YUKTiAuByzNgUg2LB7V',
    fileName: 'Verifikasi Konseling 1 - Farah Dianing.pdf',
  },
  // 6. Juni - Konseling
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '13oHqwYUydGRMka77KljDA4XpYaorj5pc',
    fileName: 'Konseling 1 - Aini Yulian Badri.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1Th6JBoR7lM_e4xQhcdV1hAJuv7Jn1RP2',
    fileName: 'Konseling 1 - Ammar Javien Hilmi Yasa.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1R_Q6AgZduC8uxkOSziOhPa48Fp5_YR-G',
    fileName: 'KONSELING 1 - APRILIA MAHARANI.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1qWPY1pdHEePG3ZM1rNt8VVR9N5XAiCQB',
    fileName: 'KONSELING 1 - DENDA KURNIAWAN.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1agbXgXkJXEY_n94-Mv4_ZIkoFdb0Olqx',
    fileName: 'Konseling 1 - Dery Fraja.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1Klk3Ql8Q0tjK8tL2A9vZTGGBjzuFVTWW',
    fileName: 'KONSELING 1 - DREENABELA AGRIEN.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '16CIaSSixV4WS_qWlxPLfs8jeakqSxDoE',
    fileName: 'Konseling 1 - Faesal Royan.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '11OWVk1u4590kDb7asBjM2jD95y0WUZtL',
    fileName: 'Konseling 1 - Isniawati Agristi.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1kydEumThfvnU6qfWUdNpWq2BA8QSTx3A',
    fileName: 'Konseling 1 - Mansyur.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1YRdIIQMH6B65e-T_OAMqnPd5ttLsJbjv',
    fileName: 'Konseling 1 - Moch Masyudi Kamal Alfarid.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1zWjKf39arWUMEbLh0dD-U-UUnnwcmgPm',
    fileName: 'Konseling 1 - Mohammad Tirta Negara.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1jE86KxsgG5yyl-9RFg32noP43ZUfUGCM',
    fileName: 'KONSELING 1 - MUHAMMAD ALIF GANI.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1Ymb_BtQUlFlLU2vN4MwuRnYR0adoAgk4',
    fileName: 'Konseling 1 - Muhammad Gusyon.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1CKYronbhSt_3x0RR-gVvHtF3300VyqYU',
    fileName: 'Konseling 1 - Nanda Maulana Ferdian.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1oSFv6BzrP757QKyyGAufahxXqSGY_i0l',
    fileName: 'Konseling 1 - Puri Ristiani.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1Wjy3erF25FMPDCxAwmYUzO4WSlAM8SXK',
    fileName: 'Konseling 1 - Rama Adzhari.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '10SGLK6XcPzWUFQwX2AYr4ZWXUYBb4Sgg',
    fileName: 'Konseling 1 - Rismawati.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '11YcmfeOMIEzVpWPY_z5Itn6HJGBUbOKZ',
    fileName: 'Konseling 1 - Rizky Rahma Amalia.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1rwF0bEedyQbwtc7qbbBMxxxUXFSX1hFG',
    fileName: 'Konseling 1- Raden Dang Rosa.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1K15IU2eXSyazc0-A_yBcHh53rb1fkjHL',
    fileId: '1xhVFi9Js4igB_V07qNpHApj-Mu32BMvS',
    fileName: 'KONSELING 2 - DERY FRAJA.pdf',
  },
  // 6. Juni - Verifikasi
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '17KKq-WBhiPdQ3uSQG0WIVykne5ZJBHLm',
    fileName: 'Konseling 1 - Aini Yulian Badri.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1FEUI3FbwAg5fXYDl3T8yPd_Xgv8h7GSr',
    fileName: 'Konseling 1 - Ammar Javien Hilmi Yasa.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1ClexVFxxlXz0fbll8ETLkHwG2hYkPvBr',
    fileName: 'KONSELING 1 - APRILIA MAHARANI.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1eRkQLRwrkcRYjrfb8LtkaviJasuoGihJ',
    fileName: 'KONSELING 1 - DENDA KURNIAWAN.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1nebHToCU7aNTbk2nOrn8L6oUaAFrpdxb',
    fileName: 'Konseling 1 - Dery Fraja.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1TKYHusb_hNAzQXsSSBBAD4pvDFVIp1Il',
    fileName: 'KONSELING 1 - DREENABELA AGRIEN.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1Doy1BJ0IFNGm-nFEQ1N8buHXK25U88ws',
    fileName: 'Konseling 1 - Faesal Royan.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1IWIqOAXb_NUvK27rHPusvPdSwQFXf0JE',
    fileName: 'Konseling 1 - Isniawati Agristi.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1w1n9-yJxvZlQy8U8X9ExflUVYvpDgTpR',
    fileName: 'Konseling 1 - Mansyur.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1SnjlJKP8UyTENSpMFuDqsm6IksC8K2nJ',
    fileName: 'Konseling 1 - Moch Masyudi Kamal Alfarid.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1aFienWx6y7vxvILZyS_s-h4oqqTfW1Zl',
    fileName: 'Konseling 1 - Mohammad Tirta Negara.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1xuhDPbmM1eH-DJG_nkGainoqfG2Aldii',
    fileName: 'KONSELING 1 - MUHAMMAD ALIF GANI.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '16YYCthUBDYn_tZYfpoaZipJHg8EezOaU',
    fileName: 'Konseling 1 - Muhammad Gusyon.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '14bTL6eCMd5mYK2pGkDmTHzMenKbww4Ke',
    fileName: 'Konseling 1 - Muhammad Subekti.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1OUk03r3j6xGSbxYI66xtDDPxh28sAOar',
    fileName: 'Konseling 1 - Nanda Maulana Ferdian.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1eR1R1Vmwm6IzfWP7JKs0JspTq-mTvzTs',
    fileName: 'Konseling 1 - Puri Ristiani.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1229sDamgV0b-9pwYPizugbRX3Hdkkhew',
    fileName: 'Konseling 1 - Rama Adzhari.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1yx0gVC1BTLmg6O_eiwueSIpjTAuEiD8w',
    fileName: 'Konseling 1 - Rismawati.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1z5qD2SpAHOjVSQhjSGSJzcbQ3c9zon91',
    fileName: 'Konseling 1 - Rizky Rahma Amalia.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '1GCA3cH6Mi6LVdmOVBVRTMDNv3VYwByKG',
    fileName: 'Konseling 1- Raden Dang Rosa.pdf',
  },
  {
    monthFolderName: '6. Juni',
    monthFolderId: '1SmLFUv27-MT2dRoRI5ngwCD-wa9YsgBo',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1PawyVfeB1WRUgjaFJke-frSJDLjjTq_C',
    fileId: '14ukT7rN5vZRfW1gWpJXp7nBAUiX_biEI',
    fileName: 'KONSELING 2 - DERY FRAJA.pdf',
  },
  // 8. Agustus
  {
    monthFolderName: '8. Agustus',
    monthFolderId: '1UoPeg87CaoIRU-y_1aSBHc9BqMO_AmEw',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1WYXNPykNwsjFL_DOR8Y5xr2MhpoCAEkg',
    fileId: '1_EURti9qnEUxix7CQRbfZG1lBEpKu5HZ',
    fileName: 'Konseling 1 - Rismawati.pdf',
  },
  {
    monthFolderName: '8. Agustus',
    monthFolderId: '1UoPeg87CaoIRU-y_1aSBHc9BqMO_AmEw',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1WYXNPykNwsjFL_DOR8Y5xr2MhpoCAEkg',
    fileId: '1aR3tnK3s3n8ZyLMi41VPCStM9i7J_V0O',
    fileName: 'Konseling 1 - Thariq Ramadhan.pdf',
  },
  {
    monthFolderName: '8. Agustus',
    monthFolderId: '1UoPeg87CaoIRU-y_1aSBHc9BqMO_AmEw',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1dG7lySvQFf_Pp-jH_cPxDo9ZmYn_xCN4',
    fileId: '1ozr9_-lDUdvi4id_5SE5tZpMgXcitfpg',
    fileName: 'Verifikasi Konseling 1 - Rismawati.pdf',
  },
  {
    monthFolderName: '8. Agustus',
    monthFolderId: '1UoPeg87CaoIRU-y_1aSBHc9BqMO_AmEw',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1dG7lySvQFf_Pp-jH_cPxDo9ZmYn_xCN4',
    fileId: '1MeyQJRMuMI5sFHJV6ZQzOoYSJpcWla32',
    fileName: 'Verifikasi Konseling 1 - Thariq Ramadhan.pdf',
  },
  // 9. September
  {
    monthFolderName: '9. September',
    monthFolderId: '18EVdvwhCe7eD5AYBpyL-FL2CbsFuQIbN',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1W8itD14m-eF8vEYuKel9T7QnuiFhEm5m',
    fileId: '1pwH4zcB27T6b6B5JlxJTV7WshagFUtte',
    fileName: 'Konseling 1 - M. Faisal Malik.pdf',
  },
  {
    monthFolderName: '9. September',
    monthFolderId: '18EVdvwhCe7eD5AYBpyL-FL2CbsFuQIbN',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1W8itD14m-eF8vEYuKel9T7QnuiFhEm5m',
    fileId: '1Tmi72wPcvGk_eK7o5HPXkKhvw4Q3sJab',
    fileName: 'Konseling 1 - Novan Satria.pdf',
  },
  {
    monthFolderName: '9. September',
    monthFolderId: '18EVdvwhCe7eD5AYBpyL-FL2CbsFuQIbN',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1W8itD14m-eF8vEYuKel9T7QnuiFhEm5m',
    fileId: '1X7nMmzyruHBIy5VHFZf-4rIVRS17tSHT',
    fileName: 'Konseling 1 - Ridwan Tri.pdf',
  },
  {
    monthFolderName: '9. September',
    monthFolderId: '18EVdvwhCe7eD5AYBpyL-FL2CbsFuQIbN',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1LhZ22WQn5gZ_GCz8ZoURxeV95wlSNnKQ',
    fileId: '1_hBOQV-74mvXYLCw3W66PO3RrmHsMuWU',
    fileName: 'Konseling 1 - M. Faisal Malik.pdf',
  },
  {
    monthFolderName: '9. September',
    monthFolderId: '18EVdvwhCe7eD5AYBpyL-FL2CbsFuQIbN',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1LhZ22WQn5gZ_GCz8ZoURxeV95wlSNnKQ',
    fileId: '1A9N-pKX4H1_GWCBtMkGnHsBSk9iG3zDa',
    fileName: 'Konseling 1 - Novan Satria.pdf',
  },
  {
    monthFolderName: '9. September',
    monthFolderId: '18EVdvwhCe7eD5AYBpyL-FL2CbsFuQIbN',
    category: 'VERIFIKASI',
    subFolderName: 'Verifikasi',
    subFolderId: '1LhZ22WQn5gZ_GCz8ZoURxeV95wlSNnKQ',
    fileId: '1vp3_IJKIJ1_jfmV9C_LPcr_9tFMkqdE3',
    fileName: 'Konseling 1 - Ridwan Tri.pdf',
  },
  // 10. Oktober
  {
    monthFolderName: '10. Oktober',
    monthFolderId: '1OriUlL1yovqX3cfn7nOwtBebAcOIQqul',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1S7xDI5sKcNERh0UZV5ezmiROL_8WaRBp',
    fileId: '1vh3J_Phmukg8PVKd2IlEDmW7cgK8Cau-',
    fileName: 'Konseling 1 - Erwin Syahrier.pdf',
  },
  {
    monthFolderName: '10. Oktober',
    monthFolderId: '1OriUlL1yovqX3cfn7nOwtBebAcOIQqul',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1S7xDI5sKcNERh0UZV5ezmiROL_8WaRBp',
    fileId: '1ZCKQ7I886ROfzvNOAmzrXiNcot1l1QjQ',
    fileName: 'Konseling 1 - Farah Dianing.pdf',
  },
  {
    monthFolderName: '10. Oktober',
    monthFolderId: '1OriUlL1yovqX3cfn7nOwtBebAcOIQqul',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1S7xDI5sKcNERh0UZV5ezmiROL_8WaRBp',
    fileId: '1F2__-J2Z-YABkSAIYGyGJO1mf1sL7kRW',
    fileName: 'Konseling 1 - Juanda.pdf',
  },
  {
    monthFolderName: '10. Oktober',
    monthFolderId: '1OriUlL1yovqX3cfn7nOwtBebAcOIQqul',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1S7xDI5sKcNERh0UZV5ezmiROL_8WaRBp',
    fileId: '1HF2Kx2ZdkBjmksgasRfGG19FIV854nMm',
    fileName: 'Konseling 1 - Muhammad Rian Prawira.pdf',
  },
  {
    monthFolderName: '10. Oktober',
    monthFolderId: '1OriUlL1yovqX3cfn7nOwtBebAcOIQqul',
    category: 'KONSELING',
    subFolderName: 'Konseling',
    subFolderId: '1S7xDI5sKcNERh0UZV5ezmiROL_8WaRBp',
    fileId: '1PYL9gjVPRnPSbONcm2RfDjjDgUlgpmFI',
    fileName: 'Konseling 1 - Sheila Nurmeila.pdf',
  },
];

function toTitleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (/^[A-Z]\.$/.test(word)) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export function normalizeCcmAgentKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\bharvie\b/g, 'havie')
    .replace(/\bm\.\s*/g, 'mohammad ')
    .replace(/\bmuhamad\b/g, 'muhammad')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveCcmMonthMeta(folderName: string): {
  key: string;
  label: string;
  shortLabel: string;
  order: number;
} {
  const clean = folderName.toLowerCase().trim();
  for (const m of MONTH_META) {
    if (m.aliases.some((alias) => clean.includes(alias))) {
      return {
        key: m.key,
        label: m.label,
        shortLabel: m.shortLabel,
        order: m.order,
      };
    }
  }
  const numMatch = clean.match(/^(\d{1,2})\b/);
  if (numMatch) {
    const idx = Number(numMatch[1]) - 1;
    if (idx >= 0 && idx < MONTH_META.length) {
      const m = MONTH_META[idx];
      return {
        key: m.key,
        label: m.label,
        shortLabel: m.shortLabel,
        order: m.order,
      };
    }
  }
  const fallbackKey = MONTHS_ORDER.find((m) => clean.includes(m.toLowerCase())) ?? clean.toUpperCase();
  return {
    key: fallbackKey,
    label: toTitleCase(folderName.replace(/^\d+\.\s*/, '')),
    shortLabel: folderName.replace(/^\d+\.\s*/, '').slice(0, 3),
    order: 99,
  };
}

export function parseCcmFileName(fileName: string): {
  agentName: string;
  agentKey: string;
  stage: string;
  stageNumber: number;
} {
  let base = fileName.replace(/\.pdf$/i, '').trim();
  base = base.replace(/^salinan\s+/i, '').trim();
  base = base.replace(/^verifikasi\s+/i, '').trim();

  let stage = 'Umum';
  let stageNumber = 1;

  const stageMatch = base.match(/^konseling\s*(\d+)\s*[-–:]?\s*(.+)$/i);
  if (stageMatch) {
    stageNumber = Number(stageMatch[1]) || 1;
    stage = `Konseling ${stageNumber}`;
    base = stageMatch[2].trim();
  } else {
    const prefixDashMatch = base.match(/^konseling\s*[-–:]\s*(.+)$/i);
    if (prefixDashMatch) {
      stage = 'Konseling 1';
      base = prefixDashMatch[1].trim();
    }
  }

  const cleanName = toTitleCase(base.replace(/^[-–:\s]+/, '').trim()) || 'Tidak Diketahui';
  return {
    agentName: cleanName,
    agentKey: normalizeCcmAgentKey(cleanName),
    stage,
    stageNumber,
  };
}

function areSameAgentInMonth(keyA: string, keyB: string): boolean {
  if (keyA === keyB) return true;
  if (!keyA || !keyB) return false;
  return keyA.startsWith(`${keyB} `) || keyB.startsWith(`${keyA} `);
}

export function buildCcmDataset(
  rawFiles: CcmRawDriveFile[],
  monthsDiscovered: CcmRawMonthFolder[] = CCM_VERIFIED_MONTH_FOLDERS,
  options?: {
    sourceMode?: 'live-drive' | 'verified-snapshot';
    fetchedAt?: string;
    folderId?: string;
  }
): CcmDataset {
  const folderId = options?.folderId ?? CCM_DRIVE_FOLDER_ID;
  const folderUrl = `https://drive.google.com/drive/folders/${folderId}?hl=ID`;

  const documents: CcmDocumentRecord[] = rawFiles.map((raw) => {
    const monthMeta = resolveCcmMonthMeta(raw.monthFolderName);
    const parsedName = parseCcmFileName(raw.fileName);

    return {
      id: `${raw.category}-${raw.fileId}`,
      fileId: raw.fileId,
      fileName: raw.fileName,
      month: monthMeta.key,
      monthLabel: monthMeta.label,
      monthOrder: monthMeta.order,
      category: raw.category,
      stage: parsedName.stage,
      stageNumber: parsedName.stageNumber,
      agentName: parsedName.agentName,
      agentKey: parsedName.agentKey,
      fileUrl: `https://drive.google.com/file/d/${raw.fileId}/view`,
      previewUrl: `https://drive.google.com/file/d/${raw.fileId}/preview`,
      subFolderUrl: `https://drive.google.com/drive/folders/${raw.subFolderId}`,
      monthFolderUrl: `https://drive.google.com/drive/folders/${raw.monthFolderId}`,
    };
  });

  documents.sort(
    (a, b) =>
      a.monthOrder - b.monthOrder ||
      a.category.localeCompare(b.category) ||
      a.agentName.localeCompare(b.agentName)
  );

  // Pair Konseling & Verifikasi documents within each month + stageNumber
  const cases: CcmCasePairing[] = [];
  const monthBuckets = new Map<string, CcmDocumentRecord[]>();
  for (const doc of documents) {
    const list = monthBuckets.get(doc.month) ?? [];
    list.push(doc);
    monthBuckets.set(doc.month, list);
  }

  for (const [month, docs] of monthBuckets.entries()) {
    const konselingDocs = docs.filter((d) => d.category === 'KONSELING');
    const verifikasiDocs = docs.filter((d) => d.category === 'VERIFIKASI');
    const usedVerif = new Set<string>();

    for (const kDoc of konselingDocs) {
      let matchIdx = verifikasiDocs.findIndex(
        (v) =>
          !usedVerif.has(v.id) &&
          v.stageNumber === kDoc.stageNumber &&
          v.agentKey === kDoc.agentKey
      );
      if (matchIdx === -1) {
        matchIdx = verifikasiDocs.findIndex(
          (v) =>
            !usedVerif.has(v.id) &&
            v.stageNumber === kDoc.stageNumber &&
            areSameAgentInMonth(v.agentKey, kDoc.agentKey)
        );
      }

      const vDoc = matchIdx >= 0 ? verifikasiDocs[matchIdx] : null;
      if (vDoc) usedVerif.add(vDoc.id);

      cases.push({
        id: `${month}-${kDoc.agentKey}-${kDoc.stageNumber}-${kDoc.fileId}`,
        month,
        monthLabel: kDoc.monthLabel,
        monthOrder: kDoc.monthOrder,
        agentName: kDoc.agentName,
        agentKey: kDoc.agentKey,
        stage: kDoc.stage,
        stageNumber: kDoc.stageNumber,
        konselingDoc: kDoc,
        verifikasiDoc: vDoc,
        status: vDoc ? 'lengkap' : 'belum-verifikasi',
      });
    }

    for (const vDoc of verifikasiDocs) {
      if (usedVerif.has(vDoc.id)) continue;
      cases.push({
        id: `${month}-${vDoc.agentKey}-${vDoc.stageNumber}-${vDoc.fileId}`,
        month,
        monthLabel: vDoc.monthLabel,
        monthOrder: vDoc.monthOrder,
        agentName: vDoc.agentName,
        agentKey: vDoc.agentKey,
        stage: vDoc.stage,
        stageNumber: vDoc.stageNumber,
        konselingDoc: null,
        verifikasiDoc: vDoc,
        status: 'tanpa-konseling',
      });
    }
  }

  cases.sort(
    (a, b) =>
      a.monthOrder - b.monthOrder ||
      a.stageNumber - b.stageNumber ||
      a.agentName.localeCompare(b.agentName)
  );

  // Month summaries across discovered folders
  const monthsMap = new Map<string, CcmMonthSummary>();
  for (const mf of monthsDiscovered) {
    const meta = resolveCcmMonthMeta(mf.name);
    monthsMap.set(meta.key, {
      month: meta.key,
      label: meta.label,
      shortLabel: meta.shortLabel,
      monthOrder: meta.order,
      folderId: mf.id,
      folderUrl: `https://drive.google.com/drive/folders/${mf.id}`,
      hasSubfolders: meta.key !== 'JULI',
      konselingCount: 0,
      verifikasiCount: 0,
      totalDocuments: 0,
      lengkapCount: 0,
      belumVerifikasiCount: 0,
      tanpaKonselingCount: 0,
      verificationRatePct: 0,
    });
  }

  for (const doc of documents) {
    const existing = monthsMap.get(doc.month) ?? {
      month: doc.month,
      label: doc.monthLabel,
      shortLabel: doc.monthLabel.slice(0, 3),
      monthOrder: doc.monthOrder,
      folderId: '',
      folderUrl,
      hasSubfolders: true,
      konselingCount: 0,
      verifikasiCount: 0,
      totalDocuments: 0,
      lengkapCount: 0,
      belumVerifikasiCount: 0,
      tanpaKonselingCount: 0,
      verificationRatePct: 0,
    };
    if (doc.category === 'KONSELING') existing.konselingCount++;
    else existing.verifikasiCount++;
    existing.totalDocuments++;
    existing.hasSubfolders = true;
    monthsMap.set(doc.month, existing);
  }

  for (const c of cases) {
    const m = monthsMap.get(c.month);
    if (!m) continue;
    if (c.status === 'lengkap') m.lengkapCount++;
    else if (c.status === 'belum-verifikasi') m.belumVerifikasiCount++;
    else m.tanpaKonselingCount++;
  }

  const months = Array.from(monthsMap.values())
    .map((m) => {
      const expected = m.lengkapCount + m.belumVerifikasiCount;
      return {
        ...m,
        verificationRatePct:
          expected > 0
            ? Math.round((m.lengkapCount / expected) * 1000) / 10
            : m.verifikasiCount > 0
              ? 100
              : 0,
      };
    })
    .sort((a, b) => a.monthOrder - b.monthOrder);

  // Consolidate agent history across months
  const agentAcc = new Map<
    string,
    {
      agentName: string;
      konselingCount: number;
      verifikasiCount: number;
      lengkapCases: number;
      pendingCases: number;
      hasStage2OrHigher: boolean;
      monthsSet: Set<string>;
      documents: CcmDocumentRecord[];
    }
  >();

  const findOrCreateAgentBucket = (agentKey: string, agentName: string) => {
    let key = agentKey;
    if (!agentAcc.has(key)) {
      for (const existingKey of agentAcc.keys()) {
        if (areSameAgentInMonth(existingKey, key)) {
          key = existingKey.length >= key.length ? existingKey : key;
          break;
        }
      }
    }
    if (!agentAcc.has(key)) {
      agentAcc.set(key, {
        agentName,
        konselingCount: 0,
        verifikasiCount: 0,
        lengkapCases: 0,
        pendingCases: 0,
        hasStage2OrHigher: false,
        monthsSet: new Set<string>(),
        documents: [],
      });
    }
    return { key, bucket: agentAcc.get(key)! };
  };

  for (const doc of documents) {
    const { bucket } = findOrCreateAgentBucket(doc.agentKey, doc.agentName);
    if (doc.agentName.length > bucket.agentName.length) {
      bucket.agentName = doc.agentName;
    }
    if (doc.category === 'KONSELING') bucket.konselingCount++;
    else bucket.verifikasiCount++;
    if (doc.stageNumber >= 2) bucket.hasStage2OrHigher = true;
    bucket.monthsSet.add(doc.monthLabel);
    bucket.documents.push(doc);
  }

  for (const c of cases) {
    const { bucket } = findOrCreateAgentBucket(c.agentKey, c.agentName);
    if (c.status === 'lengkap') bucket.lengkapCases++;
    else bucket.pendingCases++;
  }

  const agents: CcmAgentSummary[] = Array.from(agentAcc.entries())
    .map(([agentKey, v]) => ({
      agentKey,
      agentName: v.agentName,
      totalDocuments: v.documents.length,
      konselingCount: v.konselingCount,
      verifikasiCount: v.verifikasiCount,
      lengkapCases: v.lengkapCases,
      pendingCases: v.pendingCases,
      hasStage2OrHigher: v.hasStage2OrHigher,
      monthsActive: Array.from(v.monthsSet),
      documents: v.documents,
    }))
    .sort(
      (a, b) =>
        b.totalDocuments - a.totalDocuments ||
        b.pendingCases - a.pendingCases ||
        a.agentName.localeCompare(b.agentName)
    );

  const konselingCount = documents.filter((d) => d.category === 'KONSELING').length;
  const verifikasiCount = documents.filter((d) => d.category === 'VERIFIKASI').length;
  const lengkapCount = cases.filter((c) => c.status === 'lengkap').length;
  const belumVerifikasiCount = cases.filter(
    (c) => c.status === 'belum-verifikasi'
  ).length;
  const tanpaKonselingCount = cases.filter(
    (c) => c.status === 'tanpa-konseling'
  ).length;
  const expectedVerif = lengkapCount + belumVerifikasiCount;

  return {
    folderId,
    folderUrl,
    sourceMode: options?.sourceMode ?? 'verified-snapshot',
    fetchedAt: options?.fetchedAt ?? new Date().toISOString(),
    months,
    documents,
    cases,
    agents,
    totals: {
      monthsWithFolder: months.length,
      monthsWithActivity: months.filter((m) => m.totalDocuments > 0).length,
      totalDocuments: documents.length,
      konselingCount,
      verifikasiCount,
      uniqueAgents: agents.length,
      lengkapCount,
      belumVerifikasiCount,
      tanpaKonselingCount,
      repeatAgentsCount: agents.filter(
        (a) => a.monthsActive.length >= 2 || a.hasStage2OrHigher
      ).length,
      verificationRatePct:
        expectedVerif > 0
          ? Math.round((lengkapCount / expectedVerif) * 1000) / 10
          : 0,
    },
  };
}

export async function fetchCcmDriveDataset(
  forceRefresh = false
): Promise<{ dataset: CcmDataset }> {
  try {
    const query = forceRefresh ? '?refresh=1' : '';
    const response = await fetch(`/api/ccm-drive${query}`);
    if (response.ok) {
      const payload = (await response.json()) as {
        rootFolderId?: string;
        fetchedAt?: string;
        monthsDiscovered?: CcmRawMonthFolder[];
        entries?: CcmRawDriveFile[];
      };
      if (Array.isArray(payload.entries) && payload.entries.length > 0) {
        return {
          dataset: buildCcmDataset(
            payload.entries,
            payload.monthsDiscovered ?? CCM_VERIFIED_MONTH_FOLDERS,
            {
              sourceMode: 'live-drive',
              fetchedAt: payload.fetchedAt,
              folderId: payload.rootFolderId ?? CCM_DRIVE_FOLDER_ID,
            }
          ),
        };
      }
    }
  } catch {
    // Fall back gracefully to verified public Drive snapshot when backend proxy isn't reachable
  }

  return {
    dataset: buildCcmDataset(CCM_VERIFIED_FALLBACK_FILES, CCM_VERIFIED_MONTH_FOLDERS, {
      sourceMode: 'verified-snapshot',
      fetchedAt: new Date().toISOString(),
      folderId: CCM_DRIVE_FOLDER_ID,
    }),
  };
}
