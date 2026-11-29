import { DashboardTextConfig } from '../data/dashboardTextConfig';
import { MonthlyPivotRow } from '../types/kpi';
import { EditableText } from './EditableText';

interface MonthlyMatrixTableProps {
  monthlyPivot: MonthlyPivotRow[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  texts: DashboardTextConfig;
  isEditMode: boolean;
  onUpdateText: <K extends keyof DashboardTextConfig>(
    key: K,
    value: DashboardTextConfig[K]
  ) => void;
  onUpdateParameterLabel: (parameterKey: string, label: string) => void;
}

export function MonthlyMatrixTable({
  monthlyPivot,
  selectedMonth,
  onSelectMonth,
  texts,
  isEditMode,
  onUpdateText,
  onUpdateParameterLabel,
}: MonthlyMatrixTableProps) {
  return (
    <section className="bg-white/75 dark:bg-slate-900/72 backdrop-blur-md border border-white/75 dark:border-slate-700/60 rounded-xl shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="space-y-1 min-w-0 flex-1">
          <div>
            <EditableText
              as="h2"
              value={texts.kpiMatrixTitle}
              onChange={(v) => onUpdateText('kpiMatrixTitle', v)}
              isEditing={isEditMode}
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
              ariaLabel="Edit judul matriks pencapaian bulanan"
            />
          </div>
          <div>
            <EditableText
              as="p"
              multiline
              value={texts.kpiMatrixSubtitle}
              onChange={(v) => onUpdateText('kpiMatrixSubtitle', v)}
              isEditing={isEditMode}
              className="text-xs text-slate-500 dark:text-slate-400"
              ariaLabel="Edit subjudul matriks pencapaian bulanan"
            />
          </div>
        </div>
        {selectedMonth !== 'ALL' && (
          <button
            type="button"
            onClick={() => onSelectMonth('ALL')}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Tampilkan semua bulan
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-800/70 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <th className="py-2.5 px-4 whitespace-nowrap">
                <EditableText
                  value={texts.kpiMatrixMonthHeader}
                  onChange={(v) => onUpdateText('kpiMatrixMonthHeader', v)}
                  isEditing={isEditMode}
                  ariaLabel="Edit header kolom Bulan"
                />
              </th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">
                <EditableText
                  value={texts.parameterLabels['KEHADIRAN'] ?? 'Kehadiran'}
                  onChange={(v) => onUpdateParameterLabel('KEHADIRAN', v)}
                  isEditing={isEditMode}
                  ariaLabel="Edit header kolom Kehadiran"
                />
              </th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">
                <EditableText
                  value={texts.parameterLabels['KETERLAMBATAN'] ?? 'Keterlambatan'}
                  onChange={(v) => onUpdateParameterLabel('KETERLAMBATAN', v)}
                  isEditing={isEditMode}
                  ariaLabel="Edit header kolom Keterlambatan"
                />
              </th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">
                <EditableText
                  value={texts.parameterLabels['CONSUME ORDER'] ?? 'Consume Order'}
                  onChange={(v) => onUpdateParameterLabel('CONSUME ORDER', v)}
                  isEditing={isEditMode}
                  ariaLabel="Edit header kolom Consume Order"
                />
              </th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">
                <EditableText
                  value={texts.parameterLabels['QM SCORE'] ?? 'QM Score'}
                  onChange={(v) => onUpdateParameterLabel('QM SCORE', v)}
                  isEditing={isEditMode}
                  ariaLabel="Edit header kolom QM Score"
                />
              </th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">
                <EditableText
                  value={texts.parameterLabels['PNP'] ?? 'PNP'}
                  onChange={(v) => onUpdateParameterLabel('PNP', v)}
                  isEditing={isEditMode}
                  ariaLabel="Edit header kolom PNP"
                />
              </th>
              <th className="py-2.5 px-4 whitespace-nowrap">
                <EditableText
                  value={texts.kpiMatrixStatusHeader}
                  onChange={(v) => onUpdateText('kpiMatrixStatusHeader', v)}
                  isEditing={isEditMode}
                  ariaLabel="Edit header kolom Status"
                />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {monthlyPivot.map((row) => {
              const isSelected = selectedMonth === row.bulan;
              const keh = row.metrics['KEHADIRAN'];
              const ket = row.metrics['KETERLAMBATAN'];
              const con = row.metrics['CONSUME ORDER'];
              const qm = row.metrics['QM SCORE'];
              const pnp = row.metrics['PNP'];

              const renderCell = (metric?: typeof keh) => {
                if (!metric || metric.status === 'pending') {
                  return <span className="text-slate-400 dark:text-slate-500 font-mono text-xs">—</span>;
                }
                return (
                  <span
                    className={`font-mono tabular-nums ${
                      metric.status === 'missed'
                        ? 'text-red-700 dark:text-red-400 font-semibold'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {metric.actualDisplay}
                  </span>
                );
              };

              return (
                <tr
                  key={row.bulan}
                  className={`h-10 transition-colors ${
                    isSelected ? 'bg-blue-50/70 dark:bg-blue-500/15' : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <td className="py-2 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectMonth(isSelected ? 'ALL' : row.bulan)
                      }
                      className={`text-sm font-medium text-left hover:text-blue-700 dark:hover:text-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isSelected ? 'text-blue-700 dark:text-blue-400 font-semibold' : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {row.bulan}
                    </button>
                  </td>
                  <td className="py-2 px-4 text-right whitespace-nowrap">{renderCell(keh)}</td>
                  <td className="py-2 px-4 text-right whitespace-nowrap">{renderCell(ket)}</td>
                  <td className="py-2 px-4 text-right whitespace-nowrap">{renderCell(con)}</td>
                  <td className="py-2 px-4 text-right whitespace-nowrap">{renderCell(qm)}</td>
                  <td className="py-2 px-4 text-right whitespace-nowrap">{renderCell(pnp)}</td>
                  <td className="py-2 px-4 whitespace-nowrap text-xs">
                    {row.status === 'complete' ? (
                      row.missedCount === 0 ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          {row.metCount}/{row.filledCount} Tercapai
                        </span>
                      ) : (
                        <span className="text-red-700 dark:text-red-400 font-medium">
                          {row.metCount}/{row.filledCount} Tercapai
                        </span>
                      )
                    ) : row.status === 'partial' ? (
                      <span className="text-amber-700 dark:text-amber-400 font-medium">
                        Sebagian ({row.filledCount}/{row.filledCount + row.pendingCount})
                      </span>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-400 font-medium">Belum Diisi</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
