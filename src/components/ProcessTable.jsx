import { useId } from 'react';
import { Trash2, List } from 'lucide-react';

export const ProcessTable = ({ processes, onDeleteProcess, onClearAll }) => {
  const captionId = useId();

  if (processes.length === 0) return null;

  return (
    <section className="os-card p-5 space-y-4">
      <div className="flex justify-between items-center gap-3">
        <h3
          id={captionId}
          className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2"
        >
          <List className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Lista de Procesos ({processes.length})
        </h3>
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Limpiar Todo
        </button>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        className="os-table-region max-h-56 rounded-xl border border-slate-200 dark:border-slate-700/70 os-scrollbar"
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-semibold">
            <tr>
              <th scope="col" className="p-3 w-12 text-center border-b border-slate-200 dark:border-slate-700">
                Color
              </th>
              <th scope="col" className="p-3 border-b border-slate-200 dark:border-slate-700">
                Proceso
              </th>
              <th scope="col" className="p-3 border-b border-slate-200 dark:border-slate-700">
                TLL (Llegada)
              </th>
              <th scope="col" className="p-3 border-b border-slate-200 dark:border-slate-700">
                Servicio
              </th>
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                Prioridad
              </th>
              <th scope="col" className="p-3 text-center border-b border-slate-200 dark:border-slate-700">
                Acción
              </th>
            </tr>
          </thead>
          <tbody className="font-mono tabular-nums">
            {processes.map((p) => (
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
                <td className="p-3 text-slate-600 dark:text-slate-400">{p.tll}</td>
                <td className="p-3 text-slate-600 dark:text-slate-400">{p.servicio}</td>
                <td className="p-3 text-center font-semibold text-violet-600 dark:text-violet-400">
                  {p.prioridad ?? 1}
                </td>
                <td className="p-3 text-center">
                  <button
                    type="button"
                    onClick={() => onDeleteProcess(p.id)}
                    className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    aria-label={`Eliminar proceso ${p.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
