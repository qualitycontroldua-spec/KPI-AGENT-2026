import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  Download,
  Lock,
  RefreshCw,
  Search,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { DashboardTextConfig } from '../data/dashboardTextConfig';
import {
  AgentRecord,
  AgentSheetDataset,
} from '../services/agentSheetParser';
import { MONTHS_ORDER } from '../types/kpi';
import { getShortMonth } from '../utils/kpiParser';
import { EditableText } from './EditableText';

interface AgentDashboardViewProps {
  dataset: AgentSheetDataset | null;
  loading: boolean;
  error: string | null;
  selectedPeriod: string;
  contextEyebrow: string;
  backLabel: string;
  onBack: () => void;
  onOpenKpiAgent: () => void;
  showDivisionKpis: boolean;
  onOpenKpiSupport: () => void;
  onOpenKpiQad: () => void;
  onRefresh: () => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  lastSyncedAt: string | null;
  isOwnerVerified: boolean;
  onRequireOwner: (reason: string, action: () => void) => void;
}

type AgentSortKey = 'rank' | 'consume' | 'hasil' | 'name';

export function AgentDashboardView({
  dataset,
  loading,
  error,
  selectedPeriod,
  contextEyebrow,
  backLabel,
  onBack,
  onOpenKpiAgent,
  showDivisionKpis,
  onOpenKpiSupport,
  onOpenKpiQad,
  onRefresh,
  texts,
  isEditMode,
  onUpdateText,
  lastSyncedAt,
  isOwnerVerified,
  onRequireOwner,
}: AgentDashboardViewProps) {
  const [selectedTl, setSelectedTl] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<AgentSortKey>('rank');
  const [selectedAgentNo, setSelectedAgentNo] = useState<number | null>(null);

  const isSingleMonth = useMemo(() => {
    return (
      selectedPeriod !== 'ALL' &&
      !['Q1', 'Q2', 'Q3', 'Q4'].includes(selectedPeriod) &&
      (MONTHS_ORDER as readonly string[]).includes(selectedPeriod)
    );
  }, [selectedPeriod]);

  const filteredAgents = useMemo(() => {
    if (!dataset) return [];
    const q = search.trim().toLowerCase();

    const list = dataset.agents.filter((agent) => {
      if (selectedTl !== 'ALL' && agent.tl !== selectedTl) return false;
      if (!q) return true;
      return (
        agent.nama.toLowerCase().includes(q) ||
        agent.tl.toLowerCase().includes(q) ||
        String(agent.rank ?? '').includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.nama.localeCompare(b.nama);
      if (sortBy === 'consume') {
        const av = isSingleMonth
          ? a.months[selectedPeriod]?.avgConsumeVal ?? -1
          : a.avgConsumeYtdVal ?? -1;
        const bv = isSingleMonth
          ? b.months[selectedPeriod]?.avgConsumeVal ?? -1
          : b.avgConsumeYtdVal ?? -1;
        return bv - av;
      }
      if (sortBy === 'hasil') {
        const av = isSingleMonth
          ? a.months[selectedPeriod]?.totalVal ?? -1
          : a.hasilYtdVal ?? -1;
        const bv = isSingleMonth
          ? b.months[selectedPeriod]?.totalVal ?? -1
          : b.hasilYtdVal ?? -1;
        return bv - av;
      }
      // Default: rank ascending
      return (a.rank ?? 9999) - (b.rank ?? 9999);
    });
  }, [dataset, selectedTl, search, sortBy, isSingleMonth, selectedPeriod]);

  const summaryMetrics = useMemo(() => {
    if (filteredAgents.length === 0) {
      return {
        avgScore: null as number | null,
        avgConsume: null as number | null,
        topAgent: null as AgentRecord | null,
      };
    }

    const scoreVals = filteredAgents
      .map((a) =>
        isSingleMonth
          ? a.months[selectedPeriod]?.totalVal ?? null
          : a.hasilYtdVal
      )
      .filter((v): v is number => v !== null);

    const consumeVals = filteredAgents
      .map((a) =>
        isSingleMonth
          ? a.months[selectedPeriod]?.avgConsumeVal ?? null
          : a.avgConsumeYtdVal
      )
      .filter((v): v is number => v !== null);

    const topAgent = [...filteredAgents]
      .sort((a, b) => {
        const av = isSingleMonth
          ? a.months[selectedPeriod]?.totalVal ?? -1
          : a.hasilYtdVal ?? -1;
        const bv = isSingleMonth
          ? b.months[selectedPeriod]?.totalVal ?? -1
          : b.hasilYtdVal ?? -1;
        return bv - av;
      })[0] ?? null;

    return {
      avgScore:
        scoreVals.length > 0
          ? scoreVals.reduce((acc, v) => acc + v, 0) / scoreVals.length
          : null,
      avgConsume:
        consumeVals.length > 0
          ? consumeVals.reduce((acc, v) => acc + v, 0) / consumeVals.length
          : null,
      topAgent,
    };
  }, [filteredAgents, isSingleMonth, selectedPeriod]);

  const topTenAgents = useMemo(() => {
    if (!dataset) return [];
    const base =
      selectedTl === 'ALL'
        ? dataset.agents
        : dataset.agents.filter((a) => a.tl === selectedTl);
    return [...base]
      .filter((a) => a.hasilYtdVal !== null)
      .sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999))
      .slice(0, 10);
  }, [dataset, selectedTl]);

  const selectedAgent = useMemo(() => {
    if (!dataset || selectedAgentNo === null) return null;
    return dataset.agents.find((a) => a.no === selectedAgentNo) ?? null;
  }, [dataset, selectedAgentNo]);

  const handleExportCsv = () => {
    if (filteredAgents.length === 0) return;
    onRequireOwner(
      'Export CSV hanya dapat dilakukan oleh admin / pemilik email dashboard.',
      () => {
        const escapeCell = (val: string) =>
          val.includes(',') || val.includes('"') || val.includes('\n')
            ? `"${val.replace(/"/g, '""')}"`
            : val;

        const headers = isSingleMonth
          ? [
              'NO',
              'NAMA_AGENT',
              'TEAM_LEADER',
              'BULAN',
              'KEHADIRAN',
              'KETERLAMBATAN',
              'AVG_CONSUME',
              'QMS_TOTAL',
              'PNP',
              'TOTAL_BULAN',
              'RANK_YTD',
            ]
          : [
              'RANK',
              'NAMA_AGENT',
              'TEAM_LEADER',
              'AVG_CONSUME_YTD',
              'KPI_INDIKATOR',
              'COMPETENCE',
              'HASIL_YTD',
              'TENUR',
              'KONSISTENSI',
            ];

        const rows = filteredAgents.map((a) => {
          if (isSingleMonth) {
            const m = a.months[selectedPeriod];
            return [
              String(a.no),
              a.nama,
              a.tl,
              selectedPeriod,
              m?.kehadiranRaw ?? '',
              m?.keterlambatanRaw ?? '',
              m?.avgConsumeRaw ?? '',
              m?.qmsRaw ?? '',
              m?.pnpRaw ?? '',
              m?.totalRaw ?? '',
              a.rank !== null ? String(a.rank) : '',
            ];
          }
          return [
            a.rank !== null ? String(a.rank) : '',
            a.nama,
            a.tl,
            a.avgConsumeYtdRaw,
            a.kpiIndicatorRaw,
            a.competenceRaw,
            a.hasilYtdRaw,
            a.tenure,
            `${a.consistencyHitCount}/${a.consistencyTotalCount}`,
          ];
        });

        const csv = [
          headers.map(escapeCell).join(','),
          ...rows.map((r) => r.map(escapeCell).join(',')),
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = isSingleMonth
          ? `agent-kpi-${selectedPeriod.toLowerCase()}-2026.csv`
          : 'agent-kpi-ytd-2026.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">{contextEyebrow}</p>
          <div>
            <EditableText
              as="h2"
              value={texts.agentSectionTitle}
              onChange={(v) => onUpdateText('agentSectionTitle', v)}
              isEditing={isEditMode}
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              ariaLabel="Edit judul halaman KPI Agent Detail"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.agentSectionSubtitle}
              onChange={(v) => onUpdateText('agentSectionSubtitle', v)}
              isEditing={isEditMode}
              className="text-xs text-slate-500 dark:text-slate-400"
              ariaLabel="Edit subjudul halaman KPI Agent Detail"
            />
          </div>
          {dataset && (
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums pt-0.5">
              {dataset.agents.length} agent aktif · {dataset.teamLeaders.length}{' '}
              Team Leader · {dataset.availableMonths.length} bulan terisi
              {lastSyncedAt ? ` · Live Google Sheets (${lastSyncedAt})` : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenKpiAgent}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0f295c] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#173a7d] dark:hover:bg-blue-500 whitespace-nowrap"
          >
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{texts.kpiBreadcrumbName}</span>
          </button>

          {showDivisionKpis && (
            <>
              <button
                type="button"
                onClick={onOpenKpiSupport}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <span>{texts.kpiSupportBreadcrumbName}</span>
              </button>
              <button
                type="button"
                onClick={onOpenKpiQad}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <span>{texts.kpiQadBreadcrumbName}</span>
              </button>
            </>
          )}
        </div>
      </section>

      {error && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-red-200 dark:border-red-500/40 rounded-xl shadow-2xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-red-700 dark:text-red-400">
              Gagal memuat sheet &ldquo;KPI_AGENT_DETAIL&rdquo;
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>
        </div>
      )}

      {loading && !dataset && (
        <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Memuat data individual AGENT dari Google Spreadsheet...
        </div>
      )}

      {dataset && (
        <>
          {/* 4 Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Jumlah Agent</span>
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {filteredAgents.length}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {selectedTl === 'ALL'
                  ? `${dataset.teamLeaders.length} Team Leader aktif`
                  : `TL: ${selectedTl}`}
              </p>
            </div>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {isSingleMonth
                    ? `Rata-rata Total ${selectedPeriod}`
                    : 'Rata-rata Hasil YTD'}
                </span>
                <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summaryMetrics.avgScore !== null
                  ? `${summaryMetrics.avgScore.toFixed(2)}%`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isSingleMonth
                  ? 'Skor pencapaian bulan terpilih'
                  : 'Gabungan Indikator A + B'}
              </p>
            </div>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {isSingleMonth
                    ? `Avg. Consume (${getShortMonth(selectedPeriod)})`
                    : 'Rata-rata Consume YTD'}
                </span>
                <BarChart3 className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {summaryMetrics.avgConsume !== null
                  ? `${summaryMetrics.avgConsume.toFixed(1)} / Day`
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Produktivitas rata-rata agent
              </p>
            </div>

            <div className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Top Performer</span>
                <Award className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              </div>
              <p className="mt-2 text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {summaryMetrics.topAgent?.nama ?? '—'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                {summaryMetrics.topAgent
                  ? isSingleMonth
                    ? `${summaryMetrics.topAgent.months[selectedPeriod]?.totalRaw || '—'} · ${summaryMetrics.topAgent.tl}`
                    : `Rank #${summaryMetrics.topAgent.rank ?? '—'} · ${summaryMetrics.topAgent.hasilYtdRaw}`
                  : 'Tidak ada data'}
              </p>
            </div>
          </div>

          {/* 2-Column Charts: TL Comparison & Top 10 Agent Ranking */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Performa Rata-rata per Team Leader (YTD)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Klik baris Team Leader untuk memfilter daftar agent di bawah.
                  </p>
                </div>
                {selectedTl !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTl('ALL')}
                    className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
                  >
                    Tampilkan Semua
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {dataset.teamLeaderStats.map((stat) => {
                  const maxVal = Math.max(
                    1,
                    ...dataset.teamLeaderStats.map((s) => s.avgHasilYtd ?? 0)
                  );
                  const pct =
                    stat.avgHasilYtd !== null
                      ? Math.round((stat.avgHasilYtd / maxVal) * 100)
                      : 0;
                  const isActive = selectedTl === stat.tl;

                  return (
                    <button
                      key={stat.tl}
                      type="button"
                      onClick={() =>
                        setSelectedTl((prev) =>
                          prev === stat.tl ? 'ALL' : stat.tl
                        )
                      }
                      className={`w-full text-left space-y-1 p-2 rounded-lg transition-colors ${
                        isActive ? 'bg-blue-50/80 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span
                          className={`font-medium truncate ${
                            isActive ? 'text-blue-700 dark:text-blue-300 font-semibold' : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {stat.tl}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                          {stat.avgHasilYtd !== null
                            ? `${stat.avgHasilYtd.toFixed(2)}%`
                            : '—'}{' '}
                          · {stat.agentCount} agent
                        </span>
                      </div>
                      <div className="h-2 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded ${
                            isActive ? 'bg-blue-600 dark:bg-blue-400' : 'bg-[#0f295c] dark:bg-blue-500'
                          }`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs p-5 space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Top 10 Ranking Agent YTD
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Klik nama agent untuk melihat rincian bulanan Januari – Desember.
                </p>
              </div>

              <div className="space-y-2">
                {topTenAgents.map((agent) => {
                  const maxVal = Math.max(
                    1,
                    ...topTenAgents.map((a) => a.hasilYtdVal ?? 0)
                  );
                  const pct =
                    agent.hasilYtdVal !== null
                      ? Math.round((agent.hasilYtdVal / maxVal) * 100)
                      : 0;
                  return (
                    <button
                      key={agent.no}
                      type="button"
                      onClick={() => setSelectedAgentNo(agent.no)}
                      className="w-full text-left space-y-1 p-1.5 rounded-lg hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400 mr-1.5">
                            #{agent.rank}
                          </span>
                          {agent.nama}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                          {agent.hasilYtdRaw}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 dark:bg-blue-400 rounded"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Selected Agent Monthly Breakdown Drawer (on click) */}
          {selectedAgent && (
            <section className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-blue-200 dark:border-blue-500/40 rounded-xl shadow-2xs p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    Detail Performa Bulanan Agent · {selectedAgent.tl}
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedAgent.nama}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Rank #{selectedAgent.rank ?? '—'} · Hasil YTD{' '}
                    {selectedAgent.hasilYtdRaw || '—'} · Avg. Consume YTD{' '}
                    {selectedAgent.avgConsumeYtdRaw || '—'} · Tenur{' '}
                    {selectedAgent.tenure || '—'} · Konsistensi{' '}
                    {selectedAgent.consistencyHitCount}/
                    {selectedAgent.consistencyTotalCount} bulan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAgentNo(null)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 self-start sm:self-auto"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tutup Detail</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-slate-700/70 bg-slate-50/80 dark:bg-slate-800/70 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-2 px-3 whitespace-nowrap">Bulan</th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">Kehadiran</th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">Keterlambatan</th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">Avg. Consume</th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">QMS Total</th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">PNP</th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-300">
                    {MONTHS_ORDER.map((bulan) => {
                      const m = selectedAgent.months[bulan];
                      return (
                        <tr key={bulan} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                          <td className="py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {bulan}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.kehadiranRaw || '—'}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.keterlambatanRaw ? `${m.keterlambatanRaw} Mnt` : '—'}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.avgConsumeRaw || '—'}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.qmsRaw || '—'}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.pnpRaw || '—'}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {m?.totalRaw || '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Full Agent Leaderboard & Filterable Table */}
          <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {isSingleMonth
                    ? `Pencapaian Agent Bulan ${selectedPeriod} 2026`
                    : 'Daftar & Ranking Seluruh AGENT 2026'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Menampilkan {filteredAgents.length} dari {dataset.agents.length}{' '}
                  agent. Klik baris agent untuk melihat tren 12 bulan.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search
                    className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama agent atau TL..."
                    aria-label="Cari nama agent atau Team Leader"
                    className="h-8 pl-8 pr-3 text-xs border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 dark:focus:border-blue-400"
                  />
                </div>

                <select
                  value={selectedTl}
                  onChange={(e) => setSelectedTl(e.target.value)}
                  aria-label="Filter Team Leader"
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
                >
                  <option value="ALL">Semua Team Leader</option>
                  {dataset.teamLeaders.map((tl) => (
                    <option key={tl} value={tl}>
                      {tl}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as AgentSortKey)}
                  aria-label="Urutkan agent"
                  className="h-8 px-2.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
                >
                  <option value="rank">Urut: Ranking YTD</option>
                  <option value="hasil">Urut: Nilai Tertinggi</option>
                  <option value="consume">Urut: Avg. Consume</option>
                  <option value="name">Urut: Nama A–Z</option>
                </select>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-800/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
                >
                  {!isOwnerVerified && (
                    <Lock className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                  )}
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[540px]">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
                  {isSingleMonth ? (
                    <tr className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-2.5 px-4 whitespace-nowrap">Rank</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Nama Agent</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Team Leader</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Kehadiran</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Telat</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Avg. Consume</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">QMS Total</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">PNP</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Total {getShortMonth(selectedPeriod)}</th>
                    </tr>
                  ) : (
                    <tr className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-2.5 px-4 whitespace-nowrap">Rank</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Nama Agent</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Team Leader</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Avg. Consume</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Indikator A</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Kompetensi B</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Hasil YTD</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Tenur</th>
                      <th className="py-2.5 px-4 text-right whitespace-nowrap">Konsistensi</th>
                    </tr>
                  )}
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs text-slate-700 dark:text-slate-300">
                  {filteredAgents.map((agent) => {
                    const isSelected = selectedAgentNo === agent.no;
                    if (isSingleMonth) {
                      const m = agent.months[selectedPeriod];
                      return (
                        <tr
                          key={agent.no}
                          onClick={() => setSelectedAgentNo(agent.no)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-blue-50/70 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            #{agent.rank ?? agent.no}
                          </td>
                          <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {agent.nama}
                          </td>
                          <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {agent.tl}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.kehadiranRaw || '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.keterlambatanRaw ? `${m.keterlambatanRaw} Mnt` : '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.avgConsumeRaw || '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.qmsRaw || '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                            {m?.pnpRaw || '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                            {m?.totalRaw || '—'}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr
                        key={agent.no}
                        onClick={() => setSelectedAgentNo(agent.no)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/70 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          #{agent.rank ?? agent.no}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {agent.nama}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {agent.tl}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          {agent.avgConsumeYtdRaw || '—'}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          {agent.kpiIndicatorRaw || '—'}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          {agent.competenceRaw || '—'}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                          {agent.hasilYtdRaw || '—'}
                        </td>
                        <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {agent.tenure || '—'}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          {agent.consistencyHitCount}/{agent.consistencyTotalCount} bln
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
