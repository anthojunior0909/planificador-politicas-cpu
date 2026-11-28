import { useId } from 'react';
import { Play, Pause, SkipForward, RotateCcw, Gauge } from 'lucide-react';

export const ConcurrencyControls = ({
  isPlaying,
  onPlayPause,
  onStep,
  onReset,
  speed,
  onSpeedChange,
}) => {
  const speedId = useId();

  return (
    <div className="os-card p-4 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onPlayPause}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm text-white transition-colors cursor-pointer shadow-xs ${
            isPlaying
              ? 'bg-amber-600 hover:bg-amber-700'
              : 'bg-violet-600 hover:bg-violet-700'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isPlaying ? 'Pausar Auto' : 'Iniciar Auto'}
        </button>

        <button
          type="button"
          onClick={onStep}
          disabled={isPlaying}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold os-subtle text-slate-800 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <SkipForward className="w-4 h-4" /> Paso a Paso
        </button>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
          title="Reiniciar simulación y limpiar temporizadores"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      <div className="flex items-center gap-3 os-subtle px-3.5 py-2 rounded-xl">
        <Gauge className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        <label htmlFor={speedId} className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Ritmo Auto:
        </label>
        <input
          id={speedId}
          type="range"
          min="400"
          max="2500"
          step="100"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="w-28 cursor-pointer accent-violet-600"
        />
        <span className="text-xs font-mono text-slate-600 dark:text-slate-300 w-14 text-right tabular-nums">
          {speed}ms
        </span>
      </div>
    </div>
  );
};
