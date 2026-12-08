import { useId } from 'react';
import { Package, Clock, Lock, Unlock } from 'lucide-react';

export const ProducerConsumerView = ({
  simulationState,
  onProduce,
  onConsume,
  onDurationChange,
}) => {
  const prodId = useId();
  const consId = useId();

  if (!simulationState) return null;

  const {
    buffer = [],
    inPointer = 0,
    outPointer = 0,
    emptyValue = 0,
    fullValue = 0,
    isMutexLocked = false,
    mutexOwner = null,
    mutexQueue = [],
    produceDuration = 1,
    consumeDuration = 1,
    producedTotal = 0,
    consumedTotal = 0,
    producers = [],
    consumers = [],
  } = simulationState;

  return (
    <div className="space-y-5">
      {/* Telemetría de Semáforos, Mutex y Tiempos */}
      <div className="os-card p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2 os-subtle px-3 py-1.5 rounded-xl">
            <Clock className="w-3.5 h-3.5 text-emerald-500" />
            <label htmlFor={prodId} className="font-semibold text-slate-700 dark:text-slate-300">
              Producción:
            </label>
            <input
              id={prodId}
              type="number"
              min="0.5"
              step="0.5"
              max="10"
              value={produceDuration}
              onChange={(e) => onDurationChange?.(Number(e.target.value), consumeDuration)}
              className="w-14 px-1.5 py-0.5 rounded-md text-center os-card font-mono font-bold tabular-nums"
            />
            <span className="text-slate-500">s</span>
          </div>

          <div className="flex items-center gap-2 os-subtle px-3 py-1.5 rounded-xl">
            <Clock className="w-3.5 h-3.5 text-violet-500" />
            <label htmlFor={consId} className="font-semibold text-slate-700 dark:text-slate-300">
              Consumo:
            </label>
            <input
              id={consId}
              type="number"
              min="0.5"
              step="0.5"
              max="10"
              value={consumeDuration}
              onChange={(e) => onDurationChange?.(produceDuration, Number(e.target.value))}
              className="w-14 px-1.5 py-0.5 rounded-md text-center os-card font-mono font-bold tabular-nums"
            />
            <span className="text-slate-500">s</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono tabular-nums">
          <span className="bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 px-3 py-1.5 rounded-xl border border-sky-200 dark:border-sky-800/70 font-semibold">
            empty: <strong>{emptyValue}</strong>
          </span>
          <span className="bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 px-3 py-1.5 rounded-xl border border-violet-200 dark:border-violet-800/70 font-semibold">
            full: <strong>{fullValue}</strong>
          </span>
          <span
            className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center gap-1.5 ${
              isMutexLocked
                ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70'
            }`}
          >
            {isMutexLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            Mutex: <strong>{isMutexLocked ? `OCUPADO (${mutexOwner})` : 'LIBRE'}</strong>
          </span>
        </div>
      </div>

      {/* Área Interactiva */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Productores */}
        <div className="os-card p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
                <Package className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Hilos Productores
              </h4>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                Total: {producedTotal}
              </span>
            </div>
            <div className="space-y-2">
              {producers.map((p) => (
                <div
                  key={p.id}
                  className="flex justify-between items-center p-3 rounded-xl os-subtle"
                >
                  <span className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">
                    {p.id}
                  </span>
                  <span
                    className={`text-[11px] px-2.5 py-1 rounded-lg font-mono font-semibold ${
                      p.state === 'RUNNING'
                        ? 'bg-emerald-600 text-white animate-pulse'
                        : p.state.startsWith('BLOCKED')
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {p.state}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            {producers.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onProduce(p.id)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Producir ({p.id})
              </button>
            ))}
          </div>
        </div>

        {/* Buffer Circular */}
        <div className="os-card p-5 flex flex-col items-center justify-center text-center gap-4">
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
              Buffer Circular (N = {buffer.length})
            </h4>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              in = [{inPointer}] · out = [{outPointer}]
            </p>
          </div>

          <div className="flex gap-2.5 justify-center flex-wrap">
            {buffer.map((slot, idx) => {
              const isIn = idx === inPointer;
              const isOut = idx === outPointer;
              return (
                <div
                  key={idx}
                  className={`w-14 h-16 rounded-xl border-2 flex flex-col items-center justify-center transition-all relative ${
                    slot !== null
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold'
                      : 'os-subtle border-dashed text-slate-400'
                  }`}
                  title={slot ?? `Ranura ${idx} vacía`}
                >
                  <span className="text-[10px] font-mono opacity-75">[{idx}]</span>
                  {slot !== null ? (
                    <Package className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                  ) : (
                    <span className="text-xs">—</span>
                  )}
                  {(isIn || isOut) && (
                    <span className="text-[9px] font-mono font-bold text-violet-600 dark:text-violet-400">
                      {isIn && isOut ? 'I/O' : isIn ? 'IN' : 'OUT'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {mutexQueue.length > 0 && (
            <div className="text-[11px] font-mono px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70">
              Cola Mutex FIFO: {mutexQueue.join(' → ')}
            </div>
          )}
        </div>

        {/* Consumidores */}
        <div className="os-card p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm">
                <Package className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                Hilos Consumidores
              </h4>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                Total: {consumedTotal}
              </span>
            </div>
            <div className="space-y-2">
              {consumers.map((c) => (
                <div
                  key={c.id}
                  className="flex justify-between items-center p-3 rounded-xl os-subtle"
                >
                  <span className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">
                    {c.id}
                  </span>
                  <span
                    className={`text-[11px] px-2.5 py-1 rounded-lg font-mono font-semibold ${
                      c.state === 'RUNNING'
                        ? 'bg-violet-600 text-white animate-pulse'
                        : c.state.startsWith('BLOCKED')
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {c.state}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            {consumers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onConsume(c.id)}
                className="flex-1 bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Consumir ({c.id})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
