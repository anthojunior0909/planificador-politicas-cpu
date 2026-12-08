import { useId } from 'react';
import { Play, Pause, SkipForward, RotateCcw, FastForward, ChevronsRight } from 'lucide-react';

export const SimulationControls = ({
  isPlaying,
  onPlayPause,
  onStep,
  onSkipToEnd,
  onReset,
  speed,
  onSpeedChange,
}) => {
  const speedSelectId = useId();

  return (
    <div className="os-card p-4 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onPlayPause}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm text-white transition-colors cursor-pointer ${
            isPlaying ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isPlaying ? 'Pausar' : 'Iniciar'}
        </button>

        <button
          type="button"
          onClick={onStep}
          disabled={isPlaying}
          className="flex items-center gap-2 px-3.5 py-2 os-subtle hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-800 dark:text-slate-200 rounded-xl text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <SkipForward className="w-4 h-4" /> Paso a Paso
        </button>

        <button
          type="button"
          onClick={onSkipToEnd}
          className="flex items-center gap-2 px-3.5 py-2 bg-violet-50 dark:bg-violet-950/40 hover:bg-violet-100 dark:hover:bg-violet-950/70 text-violet-700 dark:text-violet-300 rounded-xl text-sm font-semibold border border-violet-200 dark:border-violet-800/70 transition-colors cursor-pointer"
        >
          <ChevronsRight className="w-4 h-4" /> Ir al Final
        </button>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1.5 px-3.5 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl text-sm font-semibold border border-rose-200 dark:border-rose-900/60 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Reiniciar
        </button>
      </div>

      <div className="flex items-center gap-2 os-subtle px-3.5 py-2 rounded-xl">
        <FastForward className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        <label htmlFor={speedSelectId} className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Velocidad:
        </label>
        <select
          id={speedSelectId}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="bg-transparent text-xs font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer"
        >
          <option value={1000}>1.0x (1s)</option>
          <option value={500}>2.0x (0.5s)</option>
          <option value={200}>5.0x (0.2s)</option>
          <option value={50}>10.0x (Rápido)</option>
        </select>
      </div>
    </div>
  );
};
