import { MonthlyPivotRow } from '../types/kpi';

interface MonthlyMatrixTableProps {
  monthlyPivot: MonthlyPivotRow[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
}

export function MonthlyMatrixTable({
  monthlyPivot,
  selectedMonth,
  onSelectMonth,
}: MonthlyMatrixTableProps) {
  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Matriks Pencapaian Bulanan 2026
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Klik baris bulan untuk memfilter kartu KPI di atas. Pembaruan angka dilakukan di Google Spreadsheet asli.
          </p>
        </div>
        {selectedMonth !== 'ALL' && (
          <button
            type="button"
            onClick={() => onSelectMonth('ALL')}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Tampilkan semua bulan
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
              <th className="py-2.5 px-4 whitespace-nowrap">Bulan</th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">Kehadiran</th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">Keterlambatan</th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">Consume Order</th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">QM Score</th>
              <th className="py-2.5 px-4 text-right whitespace-nowrap">PNP</th>
              <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {monthlyPivot.map((row) => {
              const isSelected = selectedMonth === row.bulan;
              const keh = row.metrics['KEHADIRAN'];
              const ket = row.metrics['KETERLAMBATAN'];
              const con = row.metrics['CONSUME ORDER'];
              const qm = row.metrics['QM SCORE'];
              const pnp = row.metrics['PNP'];

              const renderCell = (metric?: typeof keh) => {
                if (!metric || metric.status === 'pending') {
                  return <span className="text-slate-400 font-mono text-xs">—</span>;
                }
                return (
                  <span
                    className={`font-mono tabular-nums ${
                      metric.status === 'missed'
                        ? 'text-red-700 font-semibold'
                        : 'text-slate-900'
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
                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-2 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectMonth(isSelected ? 'ALL' : row.bulan)
                      }
                      className={`text-sm font-medium text-left hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isSelected ? 'text-blue-700 font-semibold' : 'text-slate-900'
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
                        <span className="text-emerald-700 font-medium">
                          {row.metCount}/{row.filledCount} Tercapai
                        </span>
                      ) : (
                        <span className="text-red-700 font-medium">
                          {row.metCount}/{row.filledCount} Tercapai
                        </span>
                      )
                    ) : row.status === 'partial' ? (
                      <span className="text-amber-700 font-medium">
                        Sebagian ({row.filledCount}/{row.filledCount + row.pendingCount})
                      </span>
                    ) : (
                      <span className="text-amber-700 font-medium">Belum Diisi</span>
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
