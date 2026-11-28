import { useId } from 'react';
import { Network, ShieldCheck, ShieldAlert } from 'lucide-react';
import { SCENARIOS } from '../../hooks/useConcurrency.js';

export const ConcurrencyHeader = ({
  selectedScenario,
  onScenarioChange,
  syncEnabled,
  onToggleSync,
}) => {
  const selectId = useId();

  return (
    <div className="os-card p-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
      <div className="flex items-center gap-3.5">
        <div className="p-2.5 rounded-xl bg-violet-600 text-white shadow-sm">
          <Network className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            Laboratorio de Concurrencia y Sincronización
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Exclusión mutua con Mutex FIFO, Semáforos de Dijkstra y condiciones de carrera.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
        <div className="flex-1 lg:flex-initial min-w-[260px]">
          <label htmlFor={selectId} className="sr-only">
            Problema clásico de concurrencia
          </label>
          <select
            id={selectId}
            value={selectedScenario}
            onChange={(e) => onScenarioChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium os-subtle text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-shadow cursor-pointer"
          >
            <option value={SCENARIOS.PRODUCER_CONSUMER}>
              1. Productor - Consumidor (Buffer Limitado)
            </option>
            <option value={SCENARIOS.READERS_WRITERS}>
              2. Lectores - Escritores (Base de Datos)
            </option>
            <option value={SCENARIOS.DINING_PHILOSOPHERS}>
              3. Filósofos Comensales (Deadlock)
            </option>
            <option value={SCENARIOS.SLEEPING_BARBER}>
              4. El Barbero Dormilón (Sala de Espera)
            </option>
            <option value={SCENARIOS.CIGARETTE_SMOKERS}>
              5. El Problema de los Fumadores (Agente)
            </option>
          </select>
        </div>

        <button
          type="button"
          onClick={onToggleSync}
          aria-pressed={syncEnabled}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all border cursor-pointer ${
            syncEnabled
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
              : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50'
          }`}
        >
          {syncEnabled ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          {syncEnabled ? 'Sincronización ON' : 'Sin Sincronización (Race)'}
        </button>
      </div>
    </div>
  );
};
