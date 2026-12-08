import { useState, useCallback } from 'react';
import { generateColor } from '../utils/colorGenerator.js';

const SAMPLE_PROCESSES = [
  { id: 'A', tll: 0, servicio: 5, prioridad: 2 },
  { id: 'B', tll: 1, servicio: 3, prioridad: 1 },
  { id: 'C', tll: 2, servicio: 6, prioridad: 3 },
  { id: 'D', tll: 4, servicio: 2, prioridad: 1 },
  { id: 'E', tll: 5, servicio: 4, prioridad: 2 },
];

export function useProcessManager() {
  const [processes, setProcesses] = useState([]);

  const addProcess = useCallback((newProcess) => {
    const normalizedId = String(newProcess.id || '').trim().toUpperCase();
    if (!normalizedId) {
      return { ok: false, error: 'El ID del proceso es obligatorio.' };
    }

    if (processes.some((p) => p.id === normalizedId)) {
      return { ok: false, error: `El proceso con ID "${normalizedId}" ya existe.` };
    }

    setProcesses((prev) => {
      if (prev.some((p) => p.id === normalizedId)) {
        return prev;
      }
      return [
        ...prev,
        {
          ...newProcess,
          id: normalizedId,
          restante: newProcess.servicio,
          prioridad: newProcess.prioridad ?? 1,
          color: newProcess.color || generateColor(prev.length),
        },
      ];
    });

    return { ok: true, error: null };
  }, [processes]);

  const loadBulkProcesses = useCallback((loadedProcesses) => {
    setProcesses(loadedProcesses);
  }, []);

  const loadSampleProcesses = useCallback(() => {
    setProcesses(
      SAMPLE_PROCESSES.map((p, idx) => ({
        ...p,
        restante: p.servicio,
        color: generateColor(idx),
      }))
    );
  }, []);

  const removeProcess = useCallback((id) => {
    setProcesses((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearAllProcesses = useCallback(() => {
    setProcesses([]);
  }, []);

  return {
    processes,
    addProcess,
    loadBulkProcesses,
    loadSampleProcesses,
    removeProcess,
    clearAllProcesses,
  };
}
