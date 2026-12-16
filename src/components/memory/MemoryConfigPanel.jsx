import { useState, useId } from 'react';
import { HardDrive, Plus, X, Sparkles } from 'lucide-react';
import { ALLOCATION_POLICIES, ALLOCATION_POLICY_LABELS } from '../../memory/allocationPolicies.js';
import { MEMORY_MODES, FIXED_QUEUE_MODES, SCHEDULING_POLICIES } from '../../memory/memoryEngine.js';
import {
  TALLER_PDF_PRESET,
  FIXED_MULTIPROG_PRESET,
  DYNAMIC_EXT_FRAG_PRESET,
} from '../../memory/presets.js';

export const MemoryConfigPanel = ({ config, onConfigChange, onApplyPreset }) => {
  const [newPartition, setNewPartition] = useState('8');

  const modeId = useId();
  const queueModeId = useId();
  const allocId = useId();
  const schedId = useId();
  const osId = useId();
  const userMemId = useId();
  const stepId = useId();
  const quantumId = useId();
  const addPartId = useId();

  const totalUserK =
    config.mode === MEMORY_MODES.FIXED
      ? config.partitions.reduce((acc, p) => acc + p, 0)
      : config.userMemory;
  const totalRamK = config.osSize + totalUserK;

  const update = (patch) => {
    onConfigChange({ ...config, ...patch });
  };

  const handleAddPartition = (e) => {
    e.preventDefault();
    const val = Number(newPartition);
    if (!Number.isFinite(val) || val <= 0) return;
    update({ partitions: [...config.partitions, val] });
    setNewPartition('');
  };

  const handleRemovePartition = (idx) => {
    if (config.partitions.length <= 1) return;
    update({ partitions: config.partitions.filter((_, i) => i !== idx) });
  };

  return (
    <section className="os-card p-4 space-y-4">
      {/* Cabecera compacta */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-teal-600 text-white shadow-xs">
            <HardDrive className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
              Simulador de Gestión de Espacio Libre y Memoria
            </h2>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              RAM Total: <strong>{totalRamK}K</strong> (S.O. {config.osSize}K + Usuario {totalUserK}K)
            </p>
          </div>
        </div>
      </div>

      {/* Presets rápidos */}
      <div className="flex flex-wrap gap-1.5">
        {[TALLER_PDF_PRESET, FIXED_MULTIPROG_PRESET, DYNAMIC_EXT_FRAG_PRESET].map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => onApplyPreset(preset)}
            className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 dark:hover:bg-teal-900/60 px-2.5 py-1 rounded-lg border border-teal-200 dark:border-teal-800/70 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3 h-3 shrink-0" />
            {preset.name}
          </button>
        ))}
      </div>

      {/* Selectores de Políticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
        <div>
          <label
            htmlFor={modeId}
            className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider"
          >
            Esquema de Memoria
          </label>
          <select
            id={modeId}
            value={config.mode}
            onChange={(e) => update({ mode: e.target.value })}
            className="w-full px-3 py-2 os-subtle rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
          >
            <option value={MEMORY_MODES.FIXED}>Particiones Fijas</option>
            <option value={MEMORY_MODES.DYNAMIC}>Particiones Dinámicas</option>
          </select>
        </div>

        <div>
          <label
            htmlFor={allocId}
            className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider"
          >
            Política de Memoria
          </label>
          <select
            id={allocId}
            value={config.allocationPolicy}
            onChange={(e) => update({ allocationPolicy: e.target.value })}
            className="w-full px-3 py-2 os-subtle rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
          >
            {Object.values(ALLOCATION_POLICIES).map((policy) => (
              <option key={policy} value={policy}>
                {ALLOCATION_POLICY_LABELS[policy]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={schedId}
            className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider"
          >
            Planificador de Procesos
          </label>
          <select
            id={schedId}
            value={config.schedulingPolicy}
            onChange={(e) => update({ schedulingPolicy: e.target.value })}
            className="w-full px-3 py-2 os-subtle rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
          >
            <option value={SCHEDULING_POLICIES.FCFS}>FCFS (Orden de llegada)</option>
            <option value={SCHEDULING_POLICIES.SPN}>SJF / SPN (Menor estancia)</option>
            <option value={SCHEDULING_POLICIES.PRIORIDAD_NP}>Prioridades (No expulsivo)</option>
            <option value={SCHEDULING_POLICIES.SRT}>SRTF / SRT (Menor restante)</option>
            <option value={SCHEDULING_POLICIES.RR}>Round Robin (Quantum)</option>
          </select>
        </div>

        {config.mode === MEMORY_MODES.FIXED ? (
          <div>
            <label
              htmlFor={queueModeId}
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider"
            >
              Cola en Particiones Fijas
            </label>
            <select
              id={queueModeId}
              value={config.fixedQueueMode}
              onChange={(e) => update({ fixedQueueMode: e.target.value })}
              className="w-full px-3 py-2 os-subtle rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
            >
              <option value={FIXED_QUEUE_MODES.PER_PARTITION}>Una cola por partición (Taller)</option>
              <option value={FIXED_QUEUE_MODES.GLOBAL}>Cola global (Multiprogramación)</option>
            </select>
          </div>
        ) : (
          <div>
            <label
              htmlFor={userMemId}
              className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wider"
            >
              Memoria Libre Usuario (K)
            </label>
            <input
              id={userMemId}
              type="number"
              min="1"
              value={config.userMemory}
              onChange={(e) => update({ userMemory: Math.max(1, Number(e.target.value) || 1) })}
              className="w-full px-3 py-2 os-subtle rounded-xl text-xs font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        )}
      </div>

      {/* Parámetros compactos S.O., Unidad y Quantum */}
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="p-2.5 rounded-xl os-subtle flex items-center justify-between gap-2">
          <label htmlFor={osId} className="font-semibold text-slate-600 dark:text-slate-300">
            S.O. (K)
          </label>
          <input
            id={osId}
            type="number"
            min="0"
            value={config.osSize}
            onChange={(e) => update({ osSize: Math.max(0, Number(e.target.value) || 0) })}
            className="w-14 px-1.5 py-0.5 rounded-md os-card font-mono font-bold text-center tabular-nums"
          />
        </div>

        <div className="p-2.5 rounded-xl os-subtle flex items-center justify-between gap-2">
          <label htmlFor={stepId} className="font-semibold text-slate-600 dark:text-slate-300">
            Δt
          </label>
          <select
            id={stepId}
            value={config.timeStep}
            onChange={(e) => update({ timeStep: Number(e.target.value) })}
            className="px-2 py-0.5 rounded-md os-card font-mono font-bold cursor-pointer"
          >
            <option value={0.1}>0.1 s</option>
            <option value={0.5}>0.5 s</option>
            <option value={1}>1 s</option>
          </select>
        </div>

        {config.schedulingPolicy === SCHEDULING_POLICIES.RR && (
          <div className="col-span-2 p-2.5 rounded-xl os-subtle flex items-center justify-between gap-2">
            <label htmlFor={quantumId} className="font-semibold text-slate-600 dark:text-slate-300">
              Quantum (ticks)
            </label>
            <input
              id={quantumId}
              type="number"
              min="1"
              value={config.quantum}
              onChange={(e) => update({ quantum: Math.max(1, parseInt(e.target.value, 10) || 1) })}
              className="w-16 px-1.5 py-0.5 rounded-md os-card font-mono font-bold text-center tabular-nums"
            />
          </div>
        )}
      </div>

      {/* Particiones Fijas */}
      {config.mode === MEMORY_MODES.FIXED && (
        <div className="space-y-2 pt-1 border-t border-slate-200/70 dark:border-slate-700/60">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
            Particiones Fijas
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            {config.partitions.map((size, idx) => (
              <span
                key={`part-${idx}-${size}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800/70 text-[11px] font-mono font-bold tabular-nums"
              >
                P-{idx + 1}: {size}K
                {config.partitions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePartition(idx)}
                    aria-label={`Eliminar partición P-${idx + 1} de ${size}K`}
                    className="text-teal-600 dark:text-teal-400 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>

          <form onSubmit={handleAddPartition} className="flex items-center gap-1.5">
            <label htmlFor={addPartId} className="sr-only">
              Tamaño de nueva partición en K
            </label>
            <input
              id={addPartId}
              type="number"
              min="1"
              placeholder="Ej. 8K"
              value={newPartition}
              onChange={(e) => setNewPartition(e.target.value)}
              className="flex-1 px-2.5 py-1.5 rounded-lg os-subtle text-xs font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Añadir
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
