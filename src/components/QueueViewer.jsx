import { useEffect, useRef } from 'react';
import { Layers, Cpu } from 'lucide-react';
import { motion } from 'motion/react';

export const QueueViewer = ({ historySlice, colorMap }) => {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [historySlice?.length]);

  if (!historySlice || historySlice.length === 0) return null;

  const currentStepState = historySlice[historySlice.length - 1];
  const currentTime = currentStepState.time;
  const currentCpu = currentStepState.cpu;

  return (
    <section className="os-card p-5 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Pila Vertical de Cola (t = {currentTime})
        </h3>
        <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800/70 text-xs font-mono">
          <Cpu className="w-4 h-4" />
          <span>
            CPU: <strong className="font-bold">{currentCpu || 'LIBRE'}</strong>
          </span>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-1.5 overflow-x-auto p-4 os-subtle rounded-xl min-h-[140px] scroll-smooth os-scrollbar items-start"
      >
        {historySlice.map((step, t) => {
          const activeAndQueue = [];
          if (step.cpu) activeAndQueue.push({ id: step.cpu, isCpu: true });
          if (step.queue) step.queue.forEach((qId) => activeAndQueue.push({ id: qId, isCpu: false }));

          const isLast = t === historySlice.length - 1;

          return (
            <div key={`stack-col-${t}`} className="flex flex-col items-center gap-1.5 shrink-0 w-10">
              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mb-1 border-b border-slate-300 dark:border-slate-600 w-full text-center pb-1 tabular-nums">
                t={step.time}
              </div>

              {activeAndQueue.map((item, idx) => (
                <motion.div
                  key={`queue-item-${t}-${item.id}-${idx}`}
                  initial={isLast ? { opacity: 0, y: -12, scale: 0.85 } : false}
                  animate={isLast ? { opacity: 1, y: 0, scale: 1 } : false}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className={`text-[10px] font-mono font-bold flex items-center justify-center w-7 h-7 rounded-full border-2 shadow-xs ${
                    item.isCpu
                      ? 'border-transparent text-white'
                      : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 os-card'
                  }`}
                  style={{
                    backgroundColor: item.isCpu ? colorMap[item.id] : undefined,
                  }}
                  title={item.isCpu ? `Ejecutando ${item.id}` : `Esperando ${item.id}`}
                >
                  {item.id}
                </motion.div>
              ))}

              {activeAndQueue.length === 0 && (
                <div className="text-[10px] text-slate-400 italic mt-1">—</div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
