import { useId } from 'react';
import { Utensils, AlertTriangle, Play, Clock, RotateCcw } from 'lucide-react';

export const PhilosophersView = ({
  simulationState,
  onEat,
  onForceDeadlock,
  onReset,
  onDurationChange,
}) => {
  const eatDurId = useId();

  if (!simulationState) return null;

  const {
    chopsticks = [],
    chopstickOwners = [],
    philosophers = [],
    isDeadlocked = false,
    eatDuration = 3,
  } = simulationState;

  const getPhilosopherStyle = (index) => {
    const angle = (index * 72 - 90) * (Math.PI / 180);
    const radius = 38;
    const x = 50 + radius * Math.cos(angle);
    const y = 50 + radius * Math.sin(angle);
    return { left: `${x}%`, top: `${y}%` };
  };

  const getChopstickStyle = (index) => {
    const angle = (index * 72 - 54) * (Math.PI / 180);
    const radius = 25;
    const x = 50 + radius * Math.cos(angle);
    const y = 50 + radius * Math.sin(angle);
    return {
      left: `${x}%`,
      top: `${y}%`,
      transform: `translate(-50%, -50%) rotate(${index * 72}deg)`,
    };
  };

  return (
    <div className="space-y-5">
      {/* Barra de tiempo y Deadlock */}
      <div className="os-card p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-2 os-subtle px-3 py-1.5 rounded-xl text-xs">
          <Clock className="w-3.5 h-3.5 text-violet-500" />
          <label htmlFor={eatDurId} className="font-semibold text-slate-700 dark:text-slate-300">
            Tiempo de Comida:
          </label>
          <input
            id={eatDurId}
            type="number"
            min="0.5"
            step="0.5"
            max="15"
            value={eatDuration}
            onChange={(e) => onDurationChange?.(Number(e.target.value))}
            className="w-14 px-1.5 py-0.5 rounded-md text-center os-card font-mono font-bold tabular-nums"
          />
          <span className="text-slate-500">s</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isDeadlocked && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Romper Deadlock (Reiniciar)
            </button>
          )}
          <button
            type="button"
            onClick={onForceDeadlock}
            className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" /> Provocar Deadlock
          </button>
        </div>
      </div>

      {isDeadlocked && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-3"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <span>
            <strong>Interbloqueo Circular Detectado:</strong> cada filósofo retiene 1 cubierto y
            espera indefinidamente el adyacente. Pulsa <em>Romper Deadlock</em> para recuperar la
            mesa.
          </span>
        </div>
      )}

      {/* Mesa Circular y Panel de Filósofos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 os-card p-6 flex flex-col items-center justify-center min-h-[360px] relative overflow-hidden">
          <div className="w-72 h-72 rounded-full border-8 border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/15 relative flex items-center justify-center">
            <span className="text-[11px] font-bold text-amber-800/50 dark:text-amber-200/40 uppercase tracking-widest pointer-events-none">
              Mesa Circular
            </span>

            {chopsticks.map((isUsed, idx) => (
              <div
                key={`chopstick-${idx}`}
                style={getChopstickStyle(idx)}
                className={`absolute w-3 h-9 rounded-full transition-all duration-300 shadow-xs ${
                  isUsed ? 'bg-rose-500 scale-110' : 'bg-amber-500'
                }`}
                title={`Cubierto ${idx}: ${isUsed ? `En uso por ${chopstickOwners[idx]}` : 'Libre'}`}
              />
            ))}

            {philosophers.map((p) => (
              <button
                key={`philosopher-${p.id}`}
                type="button"
                onClick={() => onEat(p.id)}
                style={getPhilosopherStyle(p.id)}
                title={`${p.name} (${p.state})`}
                className={`absolute w-14 h-14 -ml-7 -mt-7 rounded-full flex flex-col items-center justify-center font-bold text-xs text-white shadow-md transition-all duration-300 cursor-pointer ${
                  p.state === 'EATING'
                    ? 'bg-emerald-500 ring-4 ring-emerald-300 dark:ring-emerald-800 scale-110'
                    : p.state === 'BLOCKED'
                      ? 'bg-rose-600 ring-4 ring-rose-300 dark:ring-rose-900 animate-pulse'
                      : 'bg-slate-500 dark:bg-slate-600 hover:bg-violet-600'
                }`}
              >
                <Utensils className="w-4 h-4 mb-0.5" />
                <span className="text-[10px] font-mono">F{p.id}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="os-card p-5 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2 text-sm">
              <Utensils className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              Estado de Filósofos
            </h4>

            <div className="space-y-2.5">
              {philosophers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl os-subtle"
                >
                  <div>
                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 block">
                      {p.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 tabular-nums">
                      Comidas: {p.meals ?? 0}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] px-2.5 py-1 rounded-lg font-mono font-bold uppercase ${
                        p.state === 'EATING'
                          ? 'bg-emerald-600 text-white'
                          : p.state === 'BLOCKED'
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {p.state}
                    </span>

                    <button
                      type="button"
                      onClick={() => onEat(p.id)}
                      className="p-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors cursor-pointer"
                      aria-label={`Alternar acción de ${p.name}`}
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
