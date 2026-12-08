import { useId } from 'react';
import { Scissors, UserPlus, Clock, Armchair, Moon } from 'lucide-react';

export const SleepingBarberView = ({
  simulationState,
  onCustomerArrive,
  onDurationChange,
}) => {
  const cutDurId = useId();

  if (!simulationState) return null;

  const {
    barberState = 'SLEEPING',
    currentCustomer = null,
    waitingRoom = [],
    numChairs = 3,
    cutDuration = 3,
    customersSemValue = 0,
    servedCount = 0,
    rejectedCount = 0,
  } = simulationState;

  return (
    <div className="space-y-5">
      {/* Barra de tiempo, semáforos y acción */}
      <div className="os-card p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2 os-subtle px-3 py-1.5 rounded-xl">
            <Clock className="w-3.5 h-3.5 text-violet-500" />
            <label htmlFor={cutDurId} className="font-semibold text-slate-700 dark:text-slate-300">
              Tiempo de Corte:
            </label>
            <input
              id={cutDurId}
              type="number"
              min="0.5"
              step="0.5"
              max="15"
              value={cutDuration}
              onChange={(e) => onDurationChange?.(Number(e.target.value))}
              className="w-14 px-1.5 py-0.5 rounded-md text-center os-card font-mono font-bold tabular-nums"
            />
            <span className="text-slate-500">s</span>
          </div>

          <span className="font-mono px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/70 tabular-nums">
            sem(customers): <strong>{customersSemValue}</strong>
          </span>
          <span className="font-mono px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 tabular-nums">
            Atendidos: <strong>{servedCount}</strong>
          </span>
          <span className="font-mono px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 tabular-nums">
            Rechazados: <strong>{rejectedCount}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={onCustomerArrive}
          className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> Llegada de Cliente
        </button>
      </div>

      {/* Silla del Barbero y Sala de Espera */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="os-card p-6 flex flex-col items-center justify-center text-center min-h-[250px]">
          <h4 className="font-bold text-xs uppercase tracking-widest text-slate-400 mb-5">
            Silla del Barbero
          </h4>

          <div
            className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 transition-all duration-300 shadow-sm ${
              barberState === 'CUTTING'
                ? 'bg-amber-100 dark:bg-amber-950/60 border-4 border-amber-400 text-amber-600 dark:text-amber-400'
                : 'bg-indigo-50 dark:bg-indigo-950/50 border-4 border-indigo-300 dark:border-indigo-700 text-indigo-500 dark:text-indigo-400'
            }`}
          >
            {barberState === 'CUTTING' ? (
              <Scissors className="w-10 h-10 animate-pulse" />
            ) : (
              <Moon className="w-10 h-10" />
            )}
          </div>

          <div className="font-mono text-sm font-bold">
            {barberState === 'CUTTING' ? (
              <span className="text-amber-600 dark:text-amber-400">
                Atendiendo a: <strong>{currentCustomer?.id}</strong>
              </span>
            ) : (
              <span className="text-indigo-600 dark:text-indigo-400">
                Barbero Durmiendo (Esperando clientes)
              </span>
            )}
          </div>
        </div>

        <div className="os-card p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
                <Armchair className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                Sala de Espera
              </h4>
              <span className="font-mono text-xs px-2.5 py-1 rounded-lg os-subtle font-bold tabular-nums">
                {waitingRoom.length} / {numChairs}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: numChairs }).map((_, idx) => {
                const customerInChair = waitingRoom[idx];
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                      customerInChair
                        ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-400 text-sky-700 dark:text-sky-300'
                        : 'os-subtle border-dashed text-slate-400'
                    }`}
                  >
                    <span className="text-[10px] font-mono font-bold uppercase mb-1">
                      Silla #{idx + 1}
                    </span>
                    {customerInChair ? (
                      <span className="font-bold text-xs">{customerInChair.id}</span>
                    ) : (
                      <span className="text-xs italic">Vacía</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
            Si las {numChairs} sillas están ocupadas, los clientes nuevos se retiran sin esperar.
          </p>
        </div>
      </div>
    </div>
  );
};
