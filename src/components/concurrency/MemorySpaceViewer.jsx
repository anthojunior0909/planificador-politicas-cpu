import { useState } from 'react';
import { HardDrive, Cpu, ChevronDown, ChevronUp } from 'lucide-react';

const ACTIVE_STATES = new Set(['RUNNING', 'EATING', 'READING', 'WRITING', 'SMOKING']);

export const MemorySpaceViewer = ({ threads = [] }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="os-card overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
      >
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          Mapa del Espacio de Memoria y TCB ({threads.length} hilos)
        </span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        )}
      </button>

      {isOpen && (
        <div className="p-5 pt-0 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200/70 dark:border-slate-700/60 mt-1 pt-4">
          <div className="md:col-span-1 p-4 rounded-xl bg-violet-50/60 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900/60 space-y-2.5">
            <span className="text-[11px] font-bold text-violet-700 dark:text-violet-300 block uppercase tracking-wider">
              Memoria Compartida del Proceso
            </span>
            <div className="space-y-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg os-card text-slate-700 dark:text-slate-300">
                <strong>.text:</strong> Instrucciones compartidas
              </div>
              <div className="p-2.5 rounded-lg os-card text-slate-700 dark:text-slate-300">
                <strong>.data:</strong> Mutex, Semáforos y Buffers
              </div>
              <div className="p-2.5 rounded-lg os-card text-slate-700 dark:text-slate-300">
                <strong>Heap:</strong> Recursos dinámicos
              </div>
            </div>
          </div>

          <div className="md:col-span-2 p-4 rounded-xl os-subtle space-y-2.5">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block uppercase tracking-wider">
              Contexto Privado por Hilo (Stack &amp; TCB)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {threads.map((t, idx) => {
                const isActive = ACTIVE_STATES.has(t.state);
                const isBlocked = t.state?.startsWith('BLOCKED');
                return (
                  <div
                    key={t.id}
                    className="p-3 rounded-lg os-card text-xs font-mono space-y-1.5"
                  >
                    <div className="flex justify-between items-center font-bold text-slate-800 dark:text-slate-200 gap-2">
                      <span className="flex items-center gap-1.5 truncate">
                        <Cpu className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                        <span className="truncate">{t.id}</span>
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-md font-semibold shrink-0 ${
                          isActive
                            ? 'bg-emerald-500 text-white'
                            : isBlocked
                              ? 'bg-rose-500 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {t.state}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                      Stack: 0x7FFF{(0x1000 + idx * 0x100).toString(16).toUpperCase()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
