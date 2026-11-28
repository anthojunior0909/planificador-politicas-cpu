import { useState, useId } from 'react';
import { PlusCircle, AlertCircle } from 'lucide-react';

export const ProcessForm = ({ onAddProcess }) => {
  const [id, setId] = useState('');
  const [tll, setTll] = useState('');
  const [servicio, setServicio] = useState('');
  const [prioridad, setPrioridad] = useState('');
  const [error, setError] = useState(null);

  const idInputId = useId();
  const tllInputId = useId();
  const durInputId = useId();
  const prioInputId = useId();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    const parsedTll = parseInt(tll, 10);
    const parsedServicio = parseInt(servicio, 10);
    const parsedPrioridad = prioridad !== '' ? parseInt(prioridad, 10) : 1;

    if (!id.trim() || Number.isNaN(parsedTll) || Number.isNaN(parsedServicio) || parsedServicio < 1) {
      setError('Completa ID, llegada (>= 0) y duración (>= 1).');
      return;
    }

    const result = onAddProcess({
      id: id.trim().toUpperCase(),
      tll: parsedTll,
      servicio: parsedServicio,
      prioridad: Number.isNaN(parsedPrioridad) ? 1 : Math.max(1, parsedPrioridad),
    });

    if (result && result.ok === false) {
      setError(result.error);
      return;
    }

    setId('');
    setTll('');
    setServicio('');
    setPrioridad('');
  };

  return (
    <form onSubmit={handleSubmit} className="os-card p-5 flex flex-col justify-between gap-4">
      <div>
        <h3 className="text-base font-semibold mb-4 text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Agregar Proceso Manual
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label
              htmlFor={idInputId}
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              ID
            </label>
            <input
              id={idInputId}
              type="text"
              placeholder="Ej. P1"
              value={id}
              onChange={(e) => {
                setId(e.target.value);
                if (error) setError(null);
              }}
              className="w-full px-3 py-2 os-subtle rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              required
            />
          </div>

          <div>
            <label
              htmlFor={tllInputId}
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Llegada (TLL)
            </label>
            <input
              id={tllInputId}
              type="number"
              min="0"
              placeholder="0"
              value={tll}
              onChange={(e) => setTll(e.target.value)}
              className="w-full px-3 py-2 os-subtle rounded-xl text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              required
            />
          </div>

          <div>
            <label
              htmlFor={durInputId}
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Servicio
            </label>
            <input
              id={durInputId}
              type="number"
              min="1"
              placeholder="5"
              value={servicio}
              onChange={(e) => setServicio(e.target.value)}
              className="w-full px-3 py-2 os-subtle rounded-xl text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              required
            />
          </div>

          <div>
            <label
              htmlFor={prioInputId}
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Prioridad
            </label>
            <input
              id={prioInputId}
              type="number"
              min="1"
              placeholder="1"
              value={prioridad}
              onChange={(e) => setPrioridad(e.target.value)}
              title="Menor número = mayor prioridad"
              className="w-full px-3 py-2 os-subtle rounded-xl text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 p-2.5 rounded-xl border border-rose-200 dark:border-rose-800/60"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors flex justify-center items-center gap-2 cursor-pointer"
      >
        <PlusCircle className="w-4 h-4" /> Agregar a la Lista
      </button>
    </form>
  );
};
