import { Layers } from 'lucide-react';

const FI_PATTERN =
  'repeating-linear-gradient(135deg, rgba(244,63,94,0.24), rgba(244,63,94,0.24) 6px, rgba(244,63,94,0.10) 6px, rgba(244,63,94,0.10) 12px)';
const FE_PATTERN =
  'repeating-linear-gradient(135deg, rgba(245,158,11,0.30), rgba(245,158,11,0.30) 6px, rgba(245,158,11,0.12) 6px, rgba(245,158,11,0.12) 12px)';

export const MemoryBlockInspector = ({ step, totalMemory }) => {
  if (!step || !totalMemory || totalMemory <= 0) return null;

  return (
    <section
      aria-label={`Memoria principal en t = ${step.timeLabel}s`}
      className="os-card p-4 flex flex-col gap-3 h-full"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          Memoria Principal
        </h3>
        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md os-subtle text-teal-700 dark:text-teal-300 tabular-nums">
          t = {step.timeLabel}s
        </span>
      </div>

      <div className="flex-1 flex flex-col rounded-xl overflow-hidden border border-slate-300 dark:border-slate-600 min-h-[300px] font-mono">
        {step.blocks.map((block, idx) => {
          const pct = (block.size / totalMemory) * 100;
          const rangeText = `${block.start}K–${block.start + block.size}K`;

          if (block.type === 'OS') {
            return (
              <div
                key={`insp-${idx}`}
                style={{ flexBasis: `${pct}%`, minHeight: '28px' }}
                className="bg-indigo-200/85 dark:bg-indigo-900/65 border-b border-indigo-400/70 dark:border-indigo-700 px-2.5 py-1 flex items-center justify-between text-[11px] font-bold text-indigo-950 dark:text-indigo-100"
                title={`Sistema Operativo (${rangeText})`}
              >
                <span>S.O. ({block.size}K)</span>
                <span className="text-[10px] opacity-75">{rangeText}</span>
              </div>
            );
          }

          if (block.type === 'PROCESS') {
            return (
              <div
                key={`insp-${idx}`}
                style={{ flexBasis: `${pct}%`, minHeight: '28px', backgroundColor: block.color }}
                className="border-b border-black/15 px-2.5 py-1 flex items-center justify-between text-[11px] font-bold text-white"
                title={`Proceso ${block.processId}: ${block.size}K (${rangeText})`}
              >
                <span>
                  {block.processId} ({block.size}K)
                </span>
                <span className="text-[10px] opacity-90">{rangeText}</span>
              </div>
            );
          }

          if (block.type === 'INTERNAL_FRAG') {
            return (
              <div
                key={`insp-${idx}`}
                style={{ flexBasis: `${pct}%`, minHeight: '22px', backgroundImage: FI_PATTERN }}
                className="border-b border-rose-300/80 dark:border-rose-800/70 px-2.5 py-0.5 flex items-center justify-between text-[10px] font-semibold text-rose-900 dark:text-rose-200"
                title={`Fragmentación Interna: ${block.size}K (${rangeText})`}
              >
                <span>F.I. ({block.size}K)</span>
                <span className="opacity-75">{rangeText}</span>
              </div>
            );
          }

          if (block.type === 'EXTERNAL_FRAG') {
            return (
              <div
                key={`insp-${idx}`}
                style={{ flexBasis: `${pct}%`, minHeight: '24px', backgroundImage: FE_PATTERN }}
                className="border-b border-amber-400/80 dark:border-amber-700 px-2.5 py-0.5 flex items-center justify-between text-[10px] font-semibold text-amber-950 dark:text-amber-200"
                title={`Fragmentación Externa: ${block.size}K (${rangeText})`}
              >
                <span>F.E. ({block.size}K)</span>
                <span className="opacity-75">{rangeText}</span>
              </div>
            );
          }

          return (
            <div
              key={`insp-${idx}`}
              style={{ flexBasis: `${pct}%`, minHeight: '24px' }}
              className="bg-white/85 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 px-2.5 py-0.5 flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400"
              title={`Espacio Libre: ${block.size}K (${rangeText})`}
            >
              <span>Libre ({block.size}K)</span>
              <span className="opacity-75">{rangeText}</span>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
        <span>0K</span>
        <span>Total: {totalMemory}K</span>
      </div>
    </section>
  );
};
