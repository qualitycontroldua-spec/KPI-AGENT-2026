import {
  AttainmentStatus,
  ComparisonMode,
  DashboardSummary,
  EvaluatedKpiRow,
  MONTHS_ORDER,
  MonthlyPivotRow,
  PARAMETERS_ORDER,
  ParameterStats,
  RawKpiRow,
} from '../types/kpi';

const SHORT_MONTHS: Record<string, string> = {
  JANUARI: 'Jan',
  FEBRUARI: 'Feb',
  MARET: 'Mar',
  APRIL: 'Apr',
  MEI: 'Mei',
  JUNI: 'Jun',
  JULI: 'Jul',
  AGUSTUS: 'Agu',
  SEPTEMBER: 'Sep',
  OKTOBER: 'Okt',
  NOVEMBER: 'Nov',
  DESEMBER: 'Des',
};

interface ParameterMeta {
  label: string;
  unit: '%' | 'Mnt' | '/ Day' | 'Pts';
  comparisonMode: ComparisonMode;
  defaultTarget: number;
  decimals: number;
}

const PARAMETER_META_MAP: Record<string, ParameterMeta> = {
  KEHADIRAN: {
    label: 'Kehadiran',
    unit: '%',
    comparisonMode: 'min',
    defaultTarget: 95,
    decimals: 2,
  },
  KETERLAMBATAN: {
    label: 'Keterlambatan',
    unit: 'Mnt',
    comparisonMode: 'max',
    defaultTarget: 60,
    decimals: 0,
  },
  'CONSUME ORDER': {
    label: 'Consume Order',
    unit: '/ Day',
    comparisonMode: 'min',
    defaultTarget: 100,
    decimals: 0,
  },
  'QM SCORE': {
    label: 'QM Score',
    unit: 'Pts',
    comparisonMode: 'min',
    defaultTarget: 95,
    decimals: 2,
  },
  PNP: {
    label: 'PNP',
    unit: 'Pts',
    comparisonMode: 'min',
    defaultTarget: 95,
    decimals: 2,
  },
};

export function getParameterMeta(parameter: string): ParameterMeta {
  const key = parameter.trim().toUpperCase();
  return (
    PARAMETER_META_MAP[key] ?? {
      label: parameter.trim(),
      unit: 'Pts',
      comparisonMode: 'min',
      defaultTarget: 100,
      decimals: 2,
    }
  );
}

export function getMonthIndex(bulan: string): number {
  const normalized = bulan.trim().toUpperCase();
  const idx = (MONTHS_ORDER as readonly string[]).indexOf(normalized);
  return idx === -1 ? 99 : idx;
}

export function getShortMonth(bulan: string): string {
  const normalized = bulan.trim().toUpperCase();
  return SHORT_MONTHS[normalized] ?? bulan.slice(0, 3);
}

/**
 * Splits a single CSV line respecting double-quoted fields and escaped quotes ("").
 */
export function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }

  fields.push(current.trim());
  return fields;
}

export function parseKpiCsv(csvText: string): { rows: RawKpiRow[]; error?: string } {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return { rows: [], error: 'File CSV kosong atau tidak memiliki baris data.' };
  }

  const headerFields = parseCsvLine(lines[0]).map((h) => h.toUpperCase());
  const bulanIdx = headerFields.indexOf('BULAN');
  const paramIdx = headerFields.indexOf('PARAMETER');
  const targetIdx = headerFields.indexOf('TARGET');
  const pencapaianIdx = headerFields.indexOf('PENCAPAIAN');

  if (bulanIdx === -1 || paramIdx === -1 || targetIdx === -1 || pencapaianIdx === -1) {
    return {
      rows: [],
      error: 'Format header CSV harus memiliki kolom: BULAN, PARAMETER, TARGET, PENCAPAIAN.',
    };
  }

  const rows: RawKpiRow[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    const bulan = (cols[bulanIdx] ?? '').toUpperCase().trim();
    const parameter = (cols[paramIdx] ?? '').toUpperCase().trim();
    const targetRaw = (cols[targetIdx] ?? '').trim();
    const pencapaianRaw = (cols[pencapaianIdx] ?? '').trim();

    if (!bulan || !parameter) {
      continue;
    }

    rows.push({
      id: `${bulan}__${parameter}__${i}`,
      bulan,
      parameter,
      targetRaw,
      pencapaianRaw,
    });
  }

  if (rows.length === 0) {
    return { rows: [], error: 'Tidak ada baris KPI valid yang ditemukan dalam CSV.' };
  }

  return { rows };
}

/**
 * Parses numeric value from raw Indonesian/mixed spreadsheet strings:
 * - "0,95" (for KEHADIRAN ratio) -> 95
 * - "99.41%" or "99,41%" -> 99.41
 * - "Max 60 Mnt" -> 60
 * - "100 / Day" -> 100
 * - "" or "-" -> null
 */
export function parseNumericValue(
  raw: string,
  parameter: string,
  isTarget = false
): number | null {
  const cleaned = raw.trim();
  if (!cleaned || cleaned === '-' || cleaned === '—') {
    return null;
  }

  const hasPercent = cleaned.includes('%');
  // Replace comma decimal separator with dot, strip everything except digits, dot, minus
  const normalized = cleaned.replace(/,/g, '.');
  const match = normalized.match(/-?\d+(\.\d+)?/);
  if (!match) {
    return null;
  }

  const num = Number.parseFloat(match[0]);
  if (!Number.isFinite(num)) {
    return null;
  }

  const paramKey = parameter.trim().toUpperCase();
  // In KEHADIRAN, targets like "0,95" or actuals like "0.9941" without '%' represent decimal ratios
  if (paramKey === 'KEHADIRAN' && !hasPercent && num > 0 && num <= 1.5) {
    return Number((num * 100).toFixed(4));
  }

  // Fallback: if target for KEHADIRAN was written as 0
  if (isTarget && paramKey === 'KEHADIRAN' && num === 0) {
    return 95;
  }

  return num;
}

export function formatMetricValue(
  value: number | null,
  unit: '%' | 'Mnt' | '/ Day' | 'Pts',
  decimals = 2
): string {
  if (value === null || !Number.isFinite(value)) {
    return 'Belum diisi';
  }

  if (unit === '%') {
    return `${value.toFixed(decimals)}%`;
  }
  if (unit === 'Mnt') {
    return `${Number.isInteger(value) ? value : value.toFixed(1)} Mnt`;
  }
  if (unit === '/ Day') {
    return `${Number.isInteger(value) ? value : value.toFixed(1)} / Day`;
  }
  return value.toFixed(decimals);
}

export function evaluateKpiRow(row: RawKpiRow): EvaluatedKpiRow {
  const meta = getParameterMeta(row.parameter);
  const targetParsed = parseNumericValue(row.targetRaw, row.parameter, true);
  const targetValue = targetParsed ?? meta.defaultTarget;
  const actualValue = parseNumericValue(row.pencapaianRaw, row.parameter, false);

  const targetDisplay = formatMetricValue(targetValue, meta.unit, meta.unit === '%' ? 0 : meta.decimals === 0 ? 0 : 0);
  const actualDisplay = formatMetricValue(actualValue, meta.unit, meta.decimals);

  let status: AttainmentStatus = 'pending';
  let deltaValue: number | null = null;
  let deltaDisplay = 'Menunggu input';
  let attainmentRatio: number | null = null;

  if (actualValue !== null && targetValue !== null) {
    if (meta.comparisonMode === 'min') {
      status = actualValue >= targetValue ? 'met' : 'missed';
      deltaValue = Number((actualValue - targetValue).toFixed(2));
      const sign = deltaValue >= 0 ? '+' : '';
      deltaDisplay =
        meta.unit === '%'
          ? `${sign}${deltaValue.toFixed(2)}%`
          : meta.unit === '/ Day'
            ? `${sign}${Number.isInteger(deltaValue) ? deltaValue : deltaValue.toFixed(1)} / Day`
            : `${sign}${deltaValue.toFixed(2)}`;
      attainmentRatio = targetValue > 0 ? Number(((actualValue / targetValue) * 100).toFixed(2)) : null;
    } else {
      status = actualValue <= targetValue ? 'met' : 'missed';
      deltaValue = Number((targetValue - actualValue).toFixed(2));
      if (actualValue === 0) {
        deltaDisplay = '0 Mnt (Nihil)';
      } else if (actualValue <= targetValue) {
        deltaDisplay = `-${Number((targetValue - actualValue).toFixed(1))} Mnt dr batas`;
      } else {
        deltaDisplay = `+${Number((actualValue - targetValue).toFixed(1))} Mnt lewat`;
      }
      attainmentRatio =
        actualValue <= targetValue
          ? 100
          : Number(Math.max(0, 100 - ((actualValue - targetValue) / targetValue) * 100).toFixed(2));
    }
  }

  return {
    ...row,
    monthIndex: getMonthIndex(row.bulan),
    targetValue,
    targetDisplay:
      meta.comparisonMode === 'max'
        ? `Maks ${targetValue} Mnt`
        : meta.unit === '%'
          ? `${targetValue}%`
          : meta.unit === '/ Day'
            ? `${targetValue} / Day`
            : `${targetValue}`,
    actualValue,
    actualDisplay,
    unit: meta.unit,
    comparisonMode: meta.comparisonMode,
    status,
    deltaValue,
    deltaDisplay,
    attainmentRatio,
  };
}

export function buildDashboardSummary(rawRows: RawKpiRow[]): DashboardSummary {
  const evaluated = rawRows.map(evaluateKpiRow);

  // Discover all parameters preserving standard order first
  const paramSet = new Set<string>(PARAMETERS_ORDER);
  for (const r of evaluated) {
    paramSet.add(r.parameter);
  }
  const parameters = Array.from(paramSet);

  // Discover months preserving standard order
  const monthSet = new Set<string>(MONTHS_ORDER);
  for (const r of evaluated) {
    monthSet.add(r.bulan);
  }
  const months = Array.from(monthSet).sort((a, b) => getMonthIndex(a) - getMonthIndex(b));

  const parameterStats: ParameterStats[] = parameters.map((parameter) => {
    const meta = getParameterMeta(parameter);
    const paramRows = evaluated.filter((r) => r.parameter === parameter);
    const filled = paramRows.filter((r) => r.actualValue !== null);
    const metCount = filled.filter((r) => r.status === 'met').length;
    const missedCount = filled.filter((r) => r.status === 'missed').length;
    const pendingCount = paramRows.length - filled.length;

    const latestTarget =
      paramRows.find((r) => r.targetValue !== null)?.targetValue ?? meta.defaultTarget;

    let average: number | null = null;
    let min: number | null = null;
    let max: number | null = null;
    let bestMonth: string | null = null;
    let lowestMonth: string | null = null;

    if (filled.length > 0) {
      const vals = filled.map((r) => r.actualValue as number);
      const sum = vals.reduce((acc, v) => acc + v, 0);
      average = Number((sum / filled.length).toFixed(2));
      min = Math.min(...vals);
      max = Math.max(...vals);

      const sortedByPerf = [...filled].sort((a, b) => {
        const va = a.actualValue as number;
        const vb = b.actualValue as number;
        return meta.comparisonMode === 'min' ? vb - va : va - vb;
      });
      bestMonth = sortedByPerf[0]?.bulan ?? null;
      lowestMonth = sortedByPerf[sortedByPerf.length - 1]?.bulan ?? null;
    }

    const avgDecimals = meta.unit === '/ Day' ? 1 : meta.unit === 'Mnt' ? 1 : 2;

    return {
      parameter,
      label: meta.label,
      unit: meta.unit,
      comparisonMode: meta.comparisonMode,
      targetValue: latestTarget,
      targetDisplay:
        meta.comparisonMode === 'max'
          ? `Maks ${latestTarget} Mnt`
          : meta.unit === '%'
            ? `${latestTarget}%`
            : meta.unit === '/ Day'
              ? `${latestTarget} / Day`
              : `${latestTarget}`,
      filledCount: filled.length,
      totalCount: paramRows.length,
      metCount,
      missedCount,
      pendingCount,
      average,
      averageDisplay: formatMetricValue(average, meta.unit, avgDecimals),
      min,
      max,
      bestMonth,
      lowestMonth,
      complianceRate:
        filled.length > 0 ? Number(((metCount / filled.length) * 100).toFixed(1)) : null,
    };
  });

  const monthlyPivot: MonthlyPivotRow[] = months.map((bulan) => {
    const monthRows = evaluated.filter((r) => r.bulan === bulan);
    const metrics: Record<string, EvaluatedKpiRow | undefined> = {};
    for (const r of monthRows) {
      metrics[r.parameter] = r;
    }
    const filledCount = monthRows.filter((r) => r.status !== 'pending').length;
    const metCount = monthRows.filter((r) => r.status === 'met').length;
    const missedCount = monthRows.filter((r) => r.status === 'missed').length;
    const pendingCount = monthRows.length - filledCount;

    const status: 'complete' | 'partial' | 'pending' =
      monthRows.length > 0 && filledCount === monthRows.length
        ? 'complete'
        : filledCount > 0
          ? 'partial'
          : 'pending';

    return {
      bulan,
      monthIndex: getMonthIndex(bulan),
      shortLabel: getShortMonth(bulan),
      filledCount,
      metCount,
      missedCount,
      pendingCount,
      status,
      metrics,
    };
  });

  const filledRows = evaluated.filter((r) => r.status !== 'pending').length;
  const metRows = evaluated.filter((r) => r.status === 'met').length;
  const missedRows = evaluated.filter((r) => r.status === 'missed').length;
  const pendingRows = evaluated.length - filledRows;
  const completedMonths = monthlyPivot.filter((m) => m.status === 'complete').length;

  return {
    totalRows: evaluated.length,
    filledRows,
    metRows,
    missedRows,
    pendingRows,
    completedMonths,
    totalMonths: monthlyPivot.length,
    overallComplianceRate:
      filledRows > 0 ? Number(((metRows / filledRows) * 100).toFixed(1)) : null,
    parameterStats,
    monthlyPivot,
  };
}

function escapeCsvCell(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function serializeRawCsv(rows: RawKpiRow[]): string {
  const header = 'BULAN,PARAMETER,TARGET,PENCAPAIAN';
  const body = rows.map((r) =>
    [r.bulan, r.parameter, r.targetRaw, r.pencapaianRaw].map(escapeCsvCell).join(',')
  );
  return [header, ...body].join('\n');
}

export function serializeGlidePivotCsv(summary: DashboardSummary): string {
  const header = [
    'BULAN',
    'URUTAN_BULAN',
    'STATUS_DATA',
    'KEHADIRAN_PCT',
    'KETERLAMBATAN_MNT',
    'CONSUME_ORDER_DAY',
    'QM_SCORE',
    'PNP',
    'KPI_TERCAPAI',
    'TOTAL_PARAMETER',
  ].join(',');

  const body = summary.monthlyPivot.map((m) => {
    const keh = m.metrics['KEHADIRAN']?.actualValue;
    const ket = m.metrics['KETERLAMBATAN']?.actualValue;
    const con = m.metrics['CONSUME ORDER']?.actualValue;
    const qm = m.metrics['QM SCORE']?.actualValue;
    const pnp = m.metrics['PNP']?.actualValue;
    const statusLabel =
      m.status === 'complete' ? 'Lengkap' : m.status === 'partial' ? 'Sebagian' : 'Belum Diisi';

    return [
      m.bulan,
      String(m.monthIndex + 1),
      statusLabel,
      keh !== null && keh !== undefined ? keh.toFixed(2) : '',
      ket !== null && ket !== undefined ? String(ket) : '',
      con !== null && con !== undefined ? String(con) : '',
      qm !== null && qm !== undefined ? qm.toFixed(2) : '',
      pnp !== null && pnp !== undefined ? pnp.toFixed(2) : '',
      String(m.metCount),
      String(m.filledCount + m.pendingCount),
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [header, ...body].join('\n');
}
