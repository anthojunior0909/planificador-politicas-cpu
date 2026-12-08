import { useId } from 'react';
import { Table, Cpu, Users, Clock, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export const ResultsTable = ({ results, averages, isPreemptive, isPriority }) => {
  const headingId = useId();

  if (!results || results.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="os-card p-5 space-y-5"
    >
      <h3
        id={headingId}
        className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2"
      >
        <Table className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        Resultados Finales y Métricas Globales
      </h3>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 text-sm font-mono tabular-nums">
        <div className="p-4 bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/60 rounded-xl text-violet-900 dark:text-violet-200 flex items-center gap-3">
          <div className="p-2.5 bg-violet-100 dark:bg-violet-900/50 rounded-lg">
            <Users className="w-5 h-5 text-violet-600 dark:text-violet-300" />
          </div>
          <div>
            <span className="text-xs font-sans text-violet-700 dark:text-violet-400 font-medium block">
              Total Procesos
            </span>
            <strong className="text-xl font-bold">{averages.totalProcesses || results.length}</strong>
          </div>
        </div>

        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-emerald-900 dark:text-emerald-200 flex items-center gap-3">
          <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg">
            <Cpu className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />
          </div>
          <div>
            <span className="text-xs font-sans text-emerald-700 dark:text-emerald-400 font-medium block">
              Uso de CPU
            </span>
            <strong className="text-xl font-bold">{averages.cpuUtilization}%</strong>
          </div>
        </div>

        <div className="p-4 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 rounded-xl text-sky-900 dark:text-sky-200 flex items-center gap-3">
          <div className="p-2.5 bg-sky-100 dark:bg-sky-900/50 rounded-lg">
            <Clock className="w-5 h-5 text-sky-600 dark:text-sky-300" />
          </div>
          <div>
            <span className="text-xs font-sans text-sky-700 dark:text-sky-400 font-medium block">
              TE Medio
            </span>
            <strong className="text-xl font-bold">{averages.avgTE} u</strong>
          </div>
        </div>

        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-amber-900 dark:text-amber-200 flex items-center gap-3">
          <div className="p-2.5 bg-amber-100 dark:bg-amber-900/50 rounded-lg">
            <CheckCircle2 className="w-5 h-5 text-amber-600 dark:text-amber-300" />
          </div>
          <div>
            <span className="text-xs font-sans text-amber-700 dark:text-amber-400 font-medium block">
              TR Medio
            </span>
            <strong className="text-xl font-bold">{averages.avgTR} u</strong>
          </div>
        </div>
      </div>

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
                Proceso
              </th>
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                TLL
              </th>
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                Servicio
              </th>
              {isPriority && (
                <th scope="col" className="p-3 text-center text-violet-700 dark:text-violet-300 border-b border-slate-200 dark:border-slate-700">
                  Prioridad
                </th>
              )}
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                TI
              </th>
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                TF
              </th>
              {isPreemptive && (
                <th scope="col" className="p-3 text-center text-amber-700 dark:text-amber-300 border-b border-slate-200 dark:border-slate-700">
                  te (Exp.)
                </th>
              )}
              <th scope="col" className="p-3 text-center font-bold text-sky-700 dark:text-sky-300 border-b border-slate-200 dark:border-slate-700">
                TE (Espera)
              </th>
              <th scope="col" className="p-3 text-center font-bold text-emerald-700 dark:text-emerald-300 border-b border-slate-200 dark:border-slate-700">
                TR (Retorno)
              </th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {results.map((p) => (
              <tr
                key={p.id}
                className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="p-3 text-center">
                  <span
                    className="w-3.5 h-3.5 rounded-full inline-block shadow-xs"
                    style={{ backgroundColor: p.color }}
                  />
                </td>
                <th scope="row" className="p-3 font-bold text-slate-900 dark:text-slate-100">
                  {p.id}
                </th>
                <td className="p-3 text-center text-slate-600 dark:text-slate-400">{p.tll}</td>
                <td className="p-3 text-center text-slate-600 dark:text-slate-400">{p.servicio}</td>
                {isPriority && (
                  <td className="p-3 text-center font-semibold text-violet-600 dark:text-violet-400">
                    {p.prioridad}
                  </td>
                )}
                <td className="p-3 text-center text-slate-600 dark:text-slate-400">{p.ti}</td>
                <td className="p-3 text-center text-slate-600 dark:text-slate-400">{p.tf}</td>
                {isPreemptive && (
                  <td className="p-3 text-center text-amber-600 dark:text-amber-400">{p.te}</td>
                )}
                <td className="p-3 text-center font-bold text-sky-600 dark:text-sky-400">
                  {p.waitTime}
                </td>
                <td className="p-3 text-center font-bold text-emerald-600 dark:text-emerald-400">
                  {p.turnaroundTime}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.section>
  );
};
