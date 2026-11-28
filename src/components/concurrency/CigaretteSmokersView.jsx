import { useId } from 'react';
import { Flame, Sparkles, Play, Clock } from 'lucide-react';
import { motion } from 'motion/react';

export const CigaretteSmokersView = ({
  simulationState,
  onAgentAction,
  onSmokerAction,
  onDurationChange,
}) => {
  const smokeDurId = useId();

  if (!simulationState) return null;

  const {
    tableIngredients = [],
    agentState = 'READY',
    agentSemValue = 1,
    smokeDuration = 2.5,
    roundsCompleted = 0,
    smokers = [],
  } = simulationState;

  return (
    <div className="space-y-5">
      {/* Barra de tiempo, semáforo del Agente y acción */}
      <div className="os-card p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2 os-subtle px-3 py-1.5 rounded-xl">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <label htmlFor={smokeDurId} className="font-semibold text-slate-700 dark:text-slate-300">
              Tiempo Fumando:
            </label>
            <input
              id={smokeDurId}
              type="number"
              min="0.5"
              step="0.5"
              max="10"
              value={smokeDuration}
              onChange={(e) => onDurationChange?.(Number(e.target.value))}
              className="w-14 px-1.5 py-0.5 rounded-md text-center os-card font-mono font-bold tabular-nums"
            />
            <span className="text-slate-500">s</span>
          </div>

          <span className="font-mono px-3 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800/70 tabular-nums">
            agentSem: <strong>{agentSemValue}</strong>
          </span>
          <span className="font-mono px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 tabular-nums">
            Rondas: <strong>{roundsCompleted}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={onAgentAction}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" /> Poner Ingredientes (Agente)
        </button>
      </div>

      {/* Mesa del Agente y los 3 Fumadores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="os-card p-6 flex flex-col items-center justify-center min-h-[250px] text-center gap-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Mesa del Agente
          </span>

          <div className="w-48 h-28 rounded-2xl border-2 border-dashed border-violet-300 dark:border-violet-800 bg-violet-50/40 dark:bg-violet-950/20 flex items-center justify-center p-3">
            {tableIngredients.length > 0 ? (
              <div className="flex flex-wrap gap-2 justify-center">
                {tableIngredients.map((item) => (
                  <motion.span
                    key={item}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="px-3 py-1.5 bg-violet-600 text-white rounded-lg text-xs font-bold shadow-xs"
                  >
                    {item}
                  </motion.span>
                ))}
              </div>
            ) : (
              <span className="text-xs text-slate-400 italic">Mesa Vacía</span>
            )}
          </div>

          <span className="text-xs font-mono text-violet-700 dark:text-violet-300 font-semibold">
            Agente: {agentState}
          </span>
        </div>

        <div className="lg:col-span-2 os-card p-6">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2 text-sm">
            <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            Hilos Fumadores
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {smokers.map((s, idx) => (
              <div
                key={s.id}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                  s.state === 'SMOKING'
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 shadow-sm'
                    : 'os-subtle'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-100">
                      {s.id.replace('_', ' ')}
                    </span>
                    {s.state === 'SMOKING' && (
                      <Flame className="w-4 h-4 text-amber-500 animate-bounce" />
                    )}
                  </div>

                  <div className="text-[11px] space-y-1 mb-3 text-slate-600 dark:text-slate-400">
                    <div>
                      Tiene: <strong className="text-violet-600 dark:text-violet-400">{s.has}</strong>
                    </div>
                    <div>
                      Necesita:{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {s.needs.join(' + ')}
                      </strong>
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                      Completados: {s.smokedCount ?? 0}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 dark:border-slate-700/70">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-md font-mono font-bold ${
                      s.state === 'SMOKING'
                        ? 'bg-amber-600 text-white animate-pulse'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {s.state}
                  </span>

                  <button
                    type="button"
                    onClick={() => onSmokerAction(idx)}
                    className="p-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors cursor-pointer"
                    aria-label={`Intentar fumar con ${s.id.replace('_', ' ')}`}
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
  );
};
