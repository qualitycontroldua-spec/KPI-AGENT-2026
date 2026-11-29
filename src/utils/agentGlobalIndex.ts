import { AgentRecord, AgentSheetDataset } from '../services/agentSheetParser';
import {
  CcmAgentSummary,
  CcmCasePairing,
  CcmDataset,
} from '../services/ccmDriveParser';
import { DetailCutiRecord, RekapCutiDataset } from '../services/cutiSheetParser';
import {
  DivisionKpiDataset,
  DivisionKpiRecord,
  DivisionKpiType,
} from '../services/divisionKpiParser';
import { PnpRecord, PnpSheetDataset } from '../services/pnpSheetParser';
import {
  RekapAbsenDataset,
  RekapAbsenDayHeader,
  RekapAbsenPersonSummary,
  RekapTidakHadirRecord,
} from '../services/rekapAbsenParser';
import { SdmEmployeeRecord, SdmSheetDataset } from '../services/sdmSheetParser';
import {
  TudinTusifDataset,
  TudinTusifDetailRecord,
  TudinTusifPersonSummary,
} from '../services/tudinTusifParser';

export interface AgentRealMonthSchedule {
  month: string;
  dayHeaders: RekapAbsenDayHeader[];
  dailyCodes: string[];
}

export interface UnifiedAgentProfile {
  id: string;
  nama: string;
  perner: string;
  nik: string;
  tl: string;
  posisi: string;
  divisiLabel: string;
  tenure: string;
  layanan: string;
  sourcesConnected: number;
  agentKpi: AgentRecord | null;
  divisionKpi: {
    type: DivisionKpiType;
    label: string;
    record: DivisionKpiRecord;
  } | null;
  pnp: PnpRecord | null;
  cuti: DetailCutiRecord | null;
  sdm: SdmEmployeeRecord | null;
  tudin: {
    summary: TudinTusifPersonSummary;
    recentDetails: TudinTusifDetailRecord[];
  } | null;
  absen: {
    summary: RekapAbsenPersonSummary;
    latestRealMonth: string | null;
    realByMonth: Record<string, AgentRealMonthSchedule>;
    tidakHadirLogs: RekapTidakHadirRecord[];
  } | null;
  ccm: {
    summary: CcmAgentSummary;
    cases: CcmCasePairing[];
  } | null;
  hasTudinViolation: boolean;
  hasCcmDocs: boolean;
  hasCcmPendingVerif: boolean;
  hasLowCuti: boolean;
  hasIncompleteSdm: boolean;
}

export interface AgentGlobalIndexInput {
  agentDataset: AgentSheetDataset | null;
  teamLeaderKpiDataset: DivisionKpiDataset | null;
  supervisorKpiDataset: DivisionKpiDataset | null;
  supportKpiDataset: DivisionKpiDataset | null;
  qadKpiDataset: DivisionKpiDataset | null;
  pnpDataset: PnpSheetDataset | null;
  cutiDataset: RekapCutiDataset | null;
  sdmDataset: SdmSheetDataset | null;
  tudinDataset: TudinTusifDataset | null;
  rekapAbsenDataset: RekapAbsenDataset | null;
  ccmDataset: CcmDataset | null;
}

export type AgentQuickFilter =
  | 'all'
  | 'tudin-violation'
  | 'has-ccm'
  | 'low-cuti'
  | 'incomplete-sdm';

export function normalizeSearchPerner(raw: string | undefined | null): string {
  if (!raw) return '';
  let cleaned = raw.trim().replace(/^[‘’'`]+/, '');
  if (!cleaned || cleaned === '-' || cleaned === '—') return '';
  if (/^\d+\.0+$/.test(cleaned)) {
    cleaned = cleaned.replace(/\.0+$/, '');
  }
  const alnum = cleaned.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return alnum.length >= 3 ? alnum : '';
}

export function normalizeSearchName(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw
    .toLowerCase()
    .replace(/[.,/\\()[\]{}'"`_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isPlaceholder(val: string | undefined | null): boolean {
  if (!val) return true;
  const v = val.trim();
  return !v || v === '-' || v === '—' || v.toUpperCase() === 'N/A';
}

function pickPreferredText(current: string, candidate: string | undefined | null): string {
  if (!isPlaceholder(current)) return current;
  if (!isPlaceholder(candidate)) return candidate!.trim();
  return '';
}

function inferDivisionLabel(posisi: string, existing: string): string {
  if (!isPlaceholder(existing)) return existing;
  const upper = posisi.toUpperCase();
  if (upper.includes('SUPERVISOR') || upper.includes('SPV')) return 'Supervisor';
  if (upper.includes('TEAM LEADER') || upper === 'TL') return 'Team Leader';
  if (upper.includes('QAD') || upper.includes('QUALITY')) return 'QAD';
  if (upper.includes('SUPPORT') || upper.includes('ADMIN') || upper.includes('TRAINER') || upper.includes('DESK')) {
    return 'Support';
  }
  if (upper.includes('AGENT')) return 'Agent QC2';
  return 'Personel QC2';
}

const DIVISION_KPI_LABELS: Record<DivisionKpiType, string> = {
  supervisor: 'Supervisor',
  'team-leader': 'Team Leader',
  support: 'Support',
  qad: 'QAD',
};

export function buildUnifiedAgentIndex(
  input: AgentGlobalIndexInput
): UnifiedAgentProfile[] {
  const profiles: UnifiedAgentProfile[] = [];
  const byPerner = new Map<string, UnifiedAgentProfile>();
  const byName = new Map<string, UnifiedAgentProfile>();

  const ensureProfile = (
    namaRaw: string,
    pernerRaw?: string,
    nikRaw?: string
  ): UnifiedAgentProfile | null => {
    const cleanName = namaRaw.trim();
    const normName = normalizeSearchName(cleanName);
    const normPerner = normalizeSearchPerner(pernerRaw);
    const normNik = normalizeSearchPerner(nikRaw);

    if (!normName && !normPerner && !normNik) return null;

    let profile: UnifiedAgentProfile | undefined;
    if (normPerner) profile = byPerner.get(normPerner);
    if (!profile && normNik) profile = byPerner.get(normNik);
    if (!profile && normName) profile = byName.get(normName);

    if (!profile) {
      profile = {
        id: normName ? `name:${normName}` : `perner:${normPerner || normNik}`,
        nama: cleanName || pernerRaw?.trim() || 'Tanpa Nama',
        perner: normPerner || '',
        nik: normNik || '',
        tl: '',
        posisi: '',
        divisiLabel: '',
        tenure: '',
        layanan: '',
        sourcesConnected: 0,
        agentKpi: null,
        divisionKpi: null,
        pnp: null,
        cuti: null,
        sdm: null,
        tudin: null,
        absen: null,
        ccm: null,
        hasTudinViolation: false,
        hasCcmDocs: false,
        hasCcmPendingVerif: false,
        hasLowCuti: false,
        hasIncompleteSdm: false,
      };
      profiles.push(profile);
    }

    if (cleanName && (isPlaceholder(profile.nama) || cleanName.length > profile.nama.length)) {
      // Keep Title-Cased/Mixed Case display if current is ALL CAPS
      if (profile.nama === profile.nama.toUpperCase() && cleanName !== cleanName.toUpperCase()) {
        profile.nama = cleanName;
      } else if (isPlaceholder(profile.nama)) {
        profile.nama = cleanName;
      }
    }

    if (normPerner && !profile.perner) profile.perner = normPerner;
    if (normNik && !profile.nik) profile.nik = normNik;

    if (normPerner) byPerner.set(normPerner, profile);
    if (normNik) byPerner.set(normNik, profile);
    if (normName) byName.set(normName, profile);

    return profile;
  };

  // 1. KPI Agent Detail
  if (input.agentDataset) {
    for (const rec of input.agentDataset.agents) {
      const p = ensureProfile(rec.nama);
      if (!p) continue;
      p.agentKpi = rec;
      p.tl = pickPreferredText(p.tl, rec.tl);
      p.tenure = pickPreferredText(p.tenure, rec.tenure);
      p.posisi = pickPreferredText(p.posisi, 'Agent QC2');
      p.divisiLabel = pickPreferredText(p.divisiLabel, 'Agent QC2');
    }
  }

  // 2. Division KPIs (Team Leader, Support, QAD, Supervisor)
  const divisionDatasets: (DivisionKpiDataset | null)[] = [
    input.teamLeaderKpiDataset,
    input.supportKpiDataset,
    input.qadKpiDataset,
    input.supervisorKpiDataset,
  ];
  for (const ds of divisionDatasets) {
    if (!ds) continue;
    const divLabel = DIVISION_KPI_LABELS[ds.type];
    for (const rec of ds.records) {
      const p = ensureProfile(rec.nama, rec.perner);
      if (!p) continue;
      p.divisionKpi = {
        type: ds.type,
        label: divLabel,
        record: rec,
      };
      p.tl = pickPreferredText(p.tl, rec.atasan);
      p.posisi = pickPreferredText(p.posisi, rec.posisi || divLabel);
      p.divisiLabel = divLabel;
    }
  }

  // 3. PNP
  if (input.pnpDataset) {
    for (const rec of input.pnpDataset.records) {
      const p = ensureProfile(rec.nama);
      if (!p) continue;
      p.pnp = rec;
      p.tl = pickPreferredText(p.tl, rec.atasan);
      p.posisi = pickPreferredText(p.posisi, rec.posisi);
    }
  }

  // 4. Rekap Sisa Cuti
  if (input.cutiDataset) {
    for (const rec of input.cutiDataset.records) {
      const p = ensureProfile(rec.nama, rec.perner);
      if (!p) continue;
      p.cuti = rec;
      p.tl = pickPreferredText(p.tl, rec.tl);
      p.posisi = pickPreferredText(p.posisi, rec.jabatan);
      p.layanan = pickPreferredText(p.layanan, rec.layanan);
      p.tenure = pickPreferredText(p.tenure, rec.awalJoin ? `Join ${rec.awalJoin}` : '');
    }
  }

  // 5. Kelengkapan SDM (FORMAT CREATE NIK)
  if (input.sdmDataset) {
    for (const rec of input.sdmDataset.records) {
      const p = ensureProfile(rec.nama, undefined, rec.nik);
      if (!p) continue;
      p.sdm = rec;
      p.posisi = pickPreferredText(p.posisi, rec.namaPosisi);
    }
  }

  // 6. Tudin & Tusift
  if (input.tudinDataset) {
    const detailsByName = new Map<string, TudinTusifDetailRecord[]>();
    const detailsByPerner = new Map<string, TudinTusifDetailRecord[]>();
    for (const d of input.tudinDataset.detailRecords) {
      const nk = normalizeSearchName(d.nama);
      if (nk) {
        const arr = detailsByName.get(nk) ?? [];
        arr.push(d);
        detailsByName.set(nk, arr);
      }
      const pk = normalizeSearchPerner(d.perner);
      if (pk) {
        const arr = detailsByPerner.get(pk) ?? [];
        arr.push(d);
        detailsByPerner.set(pk, arr);
      }
    }

    for (const summary of input.tudinDataset.personSummaries) {
      const p = ensureProfile(summary.nama, summary.perner);
      if (!p) continue;
      const nk = normalizeSearchName(summary.nama);
      const pk = normalizeSearchPerner(summary.perner);
      const recentDetails =
        (pk ? detailsByPerner.get(pk) : undefined) ??
        (nk ? detailsByName.get(nk) : undefined) ??
        [];

      p.tudin = {
        summary,
        recentDetails: recentDetails.slice(0, 15),
      };
      p.tl = pickPreferredText(p.tl, summary.tl);
      p.posisi = pickPreferredText(p.posisi, summary.posisi);
    }
  }

  // 7. Rekap Absen QC2 (REKAP + REAL + Tidak Hadir)
  if (input.rekapAbsenDataset) {
    const logsByName = new Map<string, RekapTidakHadirRecord[]>();
    const logsByPerner = new Map<string, RekapTidakHadirRecord[]>();
    for (const log of input.rekapAbsenDataset.tidakHadirRecords) {
      const nk = normalizeSearchName(log.nama);
      if (nk) {
        const arr = logsByName.get(nk) ?? [];
        arr.push(log);
        logsByName.set(nk, arr);
      }
      const pk = normalizeSearchPerner(log.perner);
      if (pk) {
        const arr = logsByPerner.get(pk) ?? [];
        arr.push(log);
        logsByPerner.set(pk, arr);
      }
    }

    // Build lookup for REAL rows per month
    const realIndexByMonth = new Map<
      string,
      {
        dayHeaders: RekapAbsenDayHeader[];
        byName: Map<string, string[]>;
        byPerner: Map<string, string[]>;
      }
    >();
    for (const [month, realMonth] of Object.entries(input.rekapAbsenDataset.realByMonth)) {
      const byNameReal = new Map<string, string[]>();
      const byPernerReal = new Map<string, string[]>();
      for (const r of realMonth.rows) {
        const nk = normalizeSearchName(r.nama);
        if (nk) byNameReal.set(nk, r.dailyCodes);
        const pk = normalizeSearchPerner(r.perner);
        if (pk) byPernerReal.set(pk, r.dailyCodes);
      }
      realIndexByMonth.set(month, {
        dayHeaders: realMonth.dayHeaders,
        byName: byNameReal,
        byPerner: byPernerReal,
      });
    }

    for (const summary of input.rekapAbsenDataset.personSummaries) {
      const p = ensureProfile(summary.nama, summary.perner);
      if (!p) continue;

      const nk = normalizeSearchName(summary.nama);
      const pk = normalizeSearchPerner(summary.perner);
      const logs =
        (pk ? logsByPerner.get(pk) : undefined) ??
        (nk ? logsByName.get(nk) : undefined) ??
        [];

      const realByMonth: Record<string, AgentRealMonthSchedule> = {};
      let latestRealMonth: string | null = null;
      for (const month of input.rekapAbsenDataset.availableMonths) {
        const monthReal = realIndexByMonth.get(month);
        if (!monthReal) continue;
        const dailyCodes =
          (pk ? monthReal.byPerner.get(pk) : undefined) ??
          (nk ? monthReal.byName.get(nk) : undefined);
        if (dailyCodes && dailyCodes.length > 0) {
          realByMonth[month] = {
            month,
            dayHeaders: monthReal.dayHeaders,
            dailyCodes,
          };
          latestRealMonth = month;
        }
      }

      p.absen = {
        summary,
        latestRealMonth,
        realByMonth,
        tidakHadirLogs: logs,
      };
      p.tl = pickPreferredText(p.tl, summary.tl);
      p.posisi = pickPreferredText(p.posisi, summary.posisi);
    }
  }

  // 8. CCM Drive PDFs
  if (input.ccmDataset) {
    const casesByName = new Map<string, CcmCasePairing[]>();
    for (const c of input.ccmDataset.cases) {
      const nk = normalizeSearchName(c.agentName);
      if (!nk) continue;
      const arr = casesByName.get(nk) ?? [];
      arr.push(c);
      casesByName.set(nk, arr);
    }

    for (const agent of input.ccmDataset.agents) {
      const p = ensureProfile(agent.agentName);
      if (!p) continue;
      const nk = normalizeSearchName(agent.agentName);
      const cases = (nk ? casesByName.get(nk) : undefined) ?? [];
      p.ccm = {
        summary: agent,
        cases,
      };
      p.posisi = pickPreferredText(p.posisi, 'Agent QC2');
    }
  }

  // Finalize metadata counts & flags
  for (const p of profiles) {
    let count = 0;
    if (p.agentKpi || p.divisionKpi) count++;
    if (p.pnp) count++;
    if (p.cuti) count++;
    if (p.sdm) count++;
    if (p.tudin) count++;
    if (p.absen) count++;
    if (p.ccm) count++;
    p.sourcesConnected = count;
    p.divisiLabel = inferDivisionLabel(p.posisi, p.divisiLabel);
    if (!p.posisi) p.posisi = p.divisiLabel;

    p.hasTudinViolation = Boolean(p.tudin?.summary.hasMonthlyViolation);
    p.hasCcmDocs = Boolean(p.ccm && p.ccm.summary.totalDocuments > 0);
    p.hasCcmPendingVerif = Boolean(p.ccm && p.ccm.summary.pendingCases > 0);
    p.hasLowCuti = Boolean(
      p.cuti && (p.cuti.status === 'habis' || p.cuti.status === 'menipis')
    );
    p.hasIncompleteSdm = Boolean(p.sdm && p.sdm.status === 'perlu-lengkapi');
  }

  return profiles.sort(
    (a, b) =>
      b.sourcesConnected - a.sourcesConnected ||
      a.nama.localeCompare(b.nama, 'id')
  );
}

export function searchUnifiedAgents(
  profiles: UnifiedAgentProfile[],
  query: string,
  quickFilter: AgentQuickFilter = 'all'
): UnifiedAgentProfile[] {
  let pool = profiles;

  if (quickFilter === 'tudin-violation') {
    pool = pool.filter((p) => p.hasTudinViolation);
  } else if (quickFilter === 'has-ccm') {
    pool = pool.filter((p) => p.hasCcmDocs);
  } else if (quickFilter === 'low-cuti') {
    pool = pool.filter((p) => p.hasLowCuti);
  } else if (quickFilter === 'incomplete-sdm') {
    pool = pool.filter((p) => p.hasIncompleteSdm);
  }

  const trimmed = query.trim();
  if (!trimmed) {
    return pool;
  }

  const qLower = trimmed.toLowerCase();
  const qAlnum = trimmed.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const qName = normalizeSearchName(trimmed);
  const tokens = qName.split(' ').filter(Boolean);

  const scored: { profile: UnifiedAgentProfile; score: number }[] = [];

  for (const profile of pool) {
    const namaLower = profile.nama.toLowerCase();
    const namaNorm = normalizeSearchName(profile.nama);
    const tlLower = profile.tl.toLowerCase();
    const posisiLower = profile.posisi.toLowerCase();
    const divisiLower = profile.divisiLabel.toLowerCase();
    const perner = profile.perner;
    const nik = profile.nik;

    let score = 0;

    if (qAlnum && (perner === qAlnum || nik === qAlnum)) {
      score = 1000;
    } else if (qAlnum && (perner.startsWith(qAlnum) || nik.startsWith(qAlnum))) {
      score = 900;
    } else if (qAlnum && (perner.includes(qAlnum) || nik.includes(qAlnum))) {
      score = 800;
    } else if (namaNorm === qName || namaLower === qLower) {
      score = 950;
    } else if (namaNorm.startsWith(qName) || namaLower.startsWith(qLower)) {
      score = 850;
    } else if (tokens.length > 0 && tokens.every((t) => namaNorm.includes(t))) {
      score = 750;
    } else if (
      namaLower.includes(qLower) ||
      tlLower.includes(qLower) ||
      posisiLower.includes(qLower) ||
      divisiLower.includes(qLower)
    ) {
      score = 500;
    }

    if (score > 0) {
      scored.push({
        profile,
        score: score + profile.sourcesConnected,
      });
    }
  }

  scored.sort(
    (a, b) =>
      b.score - a.score || a.profile.nama.localeCompare(b.profile.nama, 'id')
  );

  return scored.map((item) => item.profile);
}

export interface AgentRosterScheduleRow {
  personKey: string;
  nama: string;
  perner: string;
  tl: string;
  posisi: string;
  dailyCodes: string[];
}

export interface PublicShiftScheduleMonth {
  month: string;
  daysInMonth: number;
  dayHeaders: RekapAbsenDayHeader[];
  rows: AgentRosterScheduleRow[];
  shiftCodes: string[];
}

export interface PublicShiftScheduleDirectory {
  availableMonths: string[];
  tlOptions: string[];
  posisiOptions: string[];
  byMonth: Record<string, PublicShiftScheduleMonth>;
}

export function findAgentProfileByIdentity(
  profiles: UnifiedAgentProfile[],
  identity: { perner?: string; nik?: string; nama?: string }
): UnifiedAgentProfile | null {
  const normPerner = normalizeSearchPerner(identity.perner);
  const normNik = normalizeSearchPerner(identity.nik);
  const normName = normalizeSearchName(identity.nama);

  if (normPerner) {
    const byPerner = profiles.find(
      (p) => p.perner === normPerner || p.nik === normPerner
    );
    if (byPerner) return byPerner;
  }

  if (normNik) {
    const byNik = profiles.find(
      (p) => p.nik === normNik || p.perner === normNik
    );
    if (byNik) return byNik;
  }

  if (normName) {
    const byName = profiles.find((p) => normalizeSearchName(p.nama) === normName);
    if (byName) return byName;
  }

  return null;
}

export function extractPublicShiftSchedules(
  rekapAbsenDataset: RekapAbsenDataset | null
): PublicShiftScheduleDirectory {
  if (!rekapAbsenDataset) {
    return {
      availableMonths: [],
      tlOptions: [],
      posisiOptions: [],
      byMonth: {},
    };
  }

  const tlByName = new Map<string, string>();
  const tlByPerner = new Map<string, string>();
  for (const person of rekapAbsenDataset.personSummaries) {
    const nk = normalizeSearchName(person.nama);
    const pk = normalizeSearchPerner(person.perner);
    if (nk && person.tl) tlByName.set(nk, person.tl);
    if (pk && person.tl) tlByPerner.set(pk, person.tl);
  }

  const tlSet = new Set<string>(rekapAbsenDataset.tlOptions);
  const posisiSet = new Set<string>(rekapAbsenDataset.posisiOptions);
  const byMonth: Record<string, PublicShiftScheduleMonth> = {};

  for (const month of rekapAbsenDataset.availableMonths) {
    const realMonth = rekapAbsenDataset.realByMonth[month];
    if (!realMonth) continue;

    const codeSet = new Set<string>();
    const rows: AgentRosterScheduleRow[] = realMonth.rows.map((r) => {
      const nk = normalizeSearchName(r.nama);
      const pk = normalizeSearchPerner(r.perner);
      const tl =
        (pk ? tlByPerner.get(pk) : undefined) ??
        (nk ? tlByName.get(nk) : undefined) ??
        '';
      if (tl) tlSet.add(tl);
      if (r.posisi) posisiSet.add(r.posisi);

      const cleanCodes = r.dailyCodes.map((code) => {
        const c = code.trim().toUpperCase();
        if (c && c !== '-' && c !== '—') codeSet.add(c);
        return code.trim();
      });

      return {
        personKey: r.personKey,
        nama: r.nama,
        perner: pk || r.perner.trim(),
        tl,
        posisi: r.posisi,
        dailyCodes: cleanCodes,
      };
    });

    byMonth[month] = {
      month,
      daysInMonth: realMonth.daysInMonth,
      dayHeaders: realMonth.dayHeaders,
      rows,
      shiftCodes: Array.from(codeSet).sort((a, b) => a.localeCompare(b)),
    };
  }

  return {
    availableMonths: rekapAbsenDataset.availableMonths.filter((m) => Boolean(byMonth[m])),
    tlOptions: Array.from(tlSet).filter(Boolean).sort((a, b) => a.localeCompare(b)),
    posisiOptions: Array.from(posisiSet)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),
    byMonth,
  };
}

