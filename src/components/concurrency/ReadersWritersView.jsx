import { useState, useId } from 'react';
import { Database, BookOpen, Edit3, Clock } from 'lucide-react';

export const ReadersWritersView = ({
  simulationState,
  onRead,
  onWrite,
  onDurationChange,
}) => {
  const [customText, setCustomText] = useState('');
  const readDurId = useId();
  const writeDurId = useId();
  const customInputId = useId();

  if (!simulationState) return null;

  const {
    readCount = 0,
    databaseValue = '',
    waitingQueue = [],
    readDuration = 2.5,
    writeDuration = 3,
    readers = [],
    writers = [],
  } = simulationState;

  const isWriterActive = writers.some((w) => w.state === 'WRITING');

  return (
    <div className="space-y-5">
      {/* Telemetría y Tiempos */}
      <div className="os-card p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2 os-subtle px-3 py-1.5 rounded-xl">
            <Clock className="w-3.5 h-3.5 text-sky-500" />
            <label htmlFor={readDurId} className="font-semibold text-slate-700 dark:text-slate-300">
              Lectura:
            </label>
            <input
              id={readDurId}
              type="number"
              min="0.5"
              step="0.5"
              max="10"
              value={readDuration}
              onChange={(e) => onDurationChange?.(Number(e.target.value), writeDuration)}
              className="w-14 px-1.5 py-0.5 rounded-md text-center os-card font-mono font-bold tabular-nums"
            />
            <span className="text-slate-500">s</span>
          </div>

          <div className="flex items-center gap-2 os-subtle px-3 py-1.5 rounded-xl">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <label htmlFor={writeDurId} className="font-semibold text-slate-700 dark:text-slate-300">
              Escritura:
            </label>
            <input
              id={writeDurId}
              type="number"
              min="0.5"
              step="0.5"
              max="10"
              value={writeDuration}
              onChange={(e) => onDurationChange?.(readDuration, Number(e.target.value))}
              className="w-14 px-1.5 py-0.5 rounded-md text-center os-card font-mono font-bold tabular-nums"
            />
            <span className="text-slate-500">s</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono tabular-nums">
          <span className="bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 px-3 py-1.5 rounded-xl border border-sky-200 dark:border-sky-800/70 font-semibold">
            readCount: <strong>{readCount}</strong>
          </span>
          <span
            className={`px-3 py-1.5 rounded-xl border font-semibold ${
              isWriterActive
                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                : readCount > 0
                  ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-800'
                  : 'os-subtle text-slate-600 dark:text-slate-400'
            }`}
          >
            BD:{' '}
            <strong>
              {isWriterActive
                ? 'ESCRITURA EXCLUSIVA'
                : readCount > 0
                  ? `LECTURA (${readCount})`
                  : 'LIBRE'}
            </strong>
          </span>
        </div>
      </div>

      {/* Área Interactiva */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Lectores */}
        <div className="os-card p-5 flex flex-col justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2 text-sm">
              <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Hilos Lectores (Compartido)
            </h4>
            <div className="space-y-2">
              {readers.map((r) => (
                <div
                  key={r.id}
                  className="flex justify-between items-center p-3 rounded-xl os-subtle"
                >
                  <span className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">
                    {r.id}
                  </span>
                  <span
                    className={`text-[11px] px-2.5 py-1 rounded-lg font-mono font-semibold ${
                      r.state === 'READING'
                        ? 'bg-sky-600 text-white animate-pulse'
                        : r.state.startsWith('BLOCKED')
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {r.state}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            {readers.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onRead(r.id)}
                className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Leer ({r.id})
              </button>
            ))}
          </div>
        </div>

        {/* Base de Datos */}
        <div className="os-card p-5 flex flex-col items-center justify-center text-center gap-3">
          <div
            className={`p-4 rounded-2xl transition-colors ${
              isWriterActive
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                : readCount > 0
                  ? 'bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400'
                  : 'os-subtle text-slate-400'
            }`}
          >
            <Database className="w-10 h-10" />
          </div>
          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
            Recurso Compartido (BD)
          </h4>
          <div className="p-3.5 rounded-xl os-subtle w-full font-mono text-xs text-slate-800 dark:text-slate-200 break-words">
            {databaseValue}
          </div>
          {waitingQueue.length > 0 && (
            <div className="text-[11px] font-mono px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70">
              Cola dbMutex FIFO: {waitingQueue.join(' → ')}
            </div>
          )}
        </div>

        {/* Escritores */}
        <div className="os-card p-5 flex flex-col justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2 text-sm">
              <Edit3 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Hilos Escritores (Exclusivo)
            </h4>

            <div className="mb-3">
              <label
                htmlFor={customInputId}
                className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider"
              >
                Dato personalizado a escribir
              </label>
              <input
                id={customInputId}
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Ej. Transacción #42"
                className="w-full px-3 py-2 text-xs rounded-xl os-subtle text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="space-y-2">
              {writers.map((w) => (
                <div
                  key={w.id}
                  className="flex justify-between items-center p-2.5 rounded-xl os-subtle"
                >
                  <span className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">
                    {w.id}
                  </span>
                  <span
                    className={`text-[11px] px-2.5 py-1 rounded-lg font-mono font-semibold ${
                      w.state === 'WRITING'
                        ? 'bg-amber-600 text-white animate-pulse'
                        : w.state.startsWith('BLOCKED')
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {w.state}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            {writers.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => onWrite(w.id, customText)}
                className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Escribir ({w.id})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
