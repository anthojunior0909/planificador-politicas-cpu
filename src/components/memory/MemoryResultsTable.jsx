import { useId } from 'react';
import { Table, Clock, CheckCircle2, Layers, AlertTriangle } from 'lucide-react';

export const MemoryResultsTable = ({ results, averages }) => {
  const headingId = useId();

  if (!results || results.length === 0) return null;

  return (
    <section className="os-card p-5 space-y-5">
      <h3
        id={headingId}
        className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2"
      >
        <Table className="w-5 h-5 text-teal-600 dark:text-teal-400" />
        Resultados por Trabajo y Promedios Globales
      </h3>

      {/* KPIs Promedio */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 text-sm font-mono tabular-nums">
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-emerald-900 dark:text-emerald-200 flex items-center gap-3">
          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />
          </div>
          <div>
            <span className="text-xs font-sans text-emerald-700 dark:text-emerald-400 font-medium block">
              Retorno Medio (TR)
            </span>
            <strong className="text-xl font-bold">{averages.avgTurnaround} s</strong>
          </div>
        </div>

        <div className="p-4 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 rounded-xl text-sky-900 dark:text-sky-200 flex items-center gap-3">
          <div className="p-2 bg-sky-100 dark:bg-sky-900/50 rounded-lg">
            <Clock className="w-5 h-5 text-sky-600 dark:text-sky-300" />
          </div>
          <div>
            <span className="text-xs font-sans text-sky-700 dark:text-sky-400 font-medium block">
              Espera Media (TE)
            </span>
            <strong className="text-xl font-bold">{averages.avgWait} s</strong>
          </div>
        </div>

        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-xl text-rose-900 dark:text-rose-200 flex items-center gap-3">
          <div className="p-2 bg-rose-100 dark:bg-rose-900/50 rounded-lg">
            <Layers className="w-5 h-5 text-rose-600 dark:text-rose-300" />
          </div>
          <div>
            <span className="text-xs font-sans text-rose-700 dark:text-rose-400 font-medium block">
              F.I. Media
            </span>
            <strong className="text-xl font-bold">{averages.avgInternalFragPct}%</strong>
          </div>
        </div>

        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-amber-900 dark:text-amber-200 flex items-center gap-3">
          <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-300" />
          </div>
          <div>
            <span className="text-xs font-sans text-amber-700 dark:text-amber-400 font-medium block">
              F.E. Media
            </span>
            <strong className="text-xl font-bold">{averages.avgExternalFragPct}%</strong>
          </div>
        </div>
      </div>

      {/* Tabla de Resultados */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby={headingId}
        className="os-table-region rounded-xl border border-slate-200 dark:border-slate-700/70 os-scrollbar"
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-semibold">
            <tr>
              <th scope="col" className="p-3 text-center w-12 border-b border-slate-200 dark:border-slate-700">
                Color
              </th>
              <th scope="col" className="p-3 border-b border-slate-200 dark:border-slate-700">
                Trabajo
              </th>
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                Memoria
              </th>
              <th scope="col" className="p-3 border-b border-slate-200 dark:border-slate-700">
                Partición / Rango
              </th>
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                Llegada
              </th>
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                Inicio
              </th>
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                Fin
              </th>
              <th scope="col" className="p-3 text-center text-sky-700 dark:text-sky-300 border-b border-slate-200 dark:border-slate-700">
                TE
              </th>
              <th scope="col" className="p-3 text-center text-emerald-700 dark:text-emerald-300 border-b border-slate-200 dark:border-slate-700">
                TR
              </th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {results.map((r) => (
              <tr
                key={r.id}
                className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="p-3 text-center">
                  <span
                    className="w-3.5 h-3.5 rounded-full inline-block shadow-xs"
                    style={{ backgroundColor: r.color }}
                  />
                </td>
                <th scope="row" className="p-3 font-bold text-slate-900 dark:text-slate-100">
                  {r.id}
                </th>
                <td className="p-3 text-center text-slate-700 dark:text-slate-300">{r.memory}K</td>
                <td className="p-3">
                  {r.rejected ? (
                    <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                      Rechazado (No cabe)
                    </span>
                  ) : (
                    <span className="text-slate-700 dark:text-slate-300">{r.partitionLabel}</span>
                  )}
                </td>
                <td className="p-3 text-center text-slate-600 dark:text-slate-400">{r.arrival}s</td>
                <td className="p-3 text-center text-slate-600 dark:text-slate-400">
                  {r.startTime !== null ? `${r.startTime}s` : '—'}
                </td>
                <td className="p-3 text-center text-slate-600 dark:text-slate-400">
                  {r.endTime !== null ? `${r.endTime}s` : '—'}
                </td>
                <td className="p-3 text-center font-bold text-sky-600 dark:text-sky-400">
                  {r.waitTime !== null ? `${r.waitTime}s` : '—'}
                </td>
                <td className="p-3 text-center font-bold text-emerald-600 dark:text-emerald-400">
                  {r.turnaroundTime !== null ? `${r.turnaroundTime}s` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
