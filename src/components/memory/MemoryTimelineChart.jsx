import { useState, useEffect, useId } from 'react';
import { BarChart3, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';
import { MEMORY_MODES } from '../../memory/memoryEngine.js';

const FI_PATTERN =
  'repeating-linear-gradient(135deg, rgba(244,63,94,0.22), rgba(244,63,94,0.22) 6px, rgba(244,63,94,0.10) 6px, rgba(244,63,94,0.10) 12px)';
const FE_PATTERN =
  'repeating-linear-gradient(135deg, rgba(245,158,11,0.28), rgba(245,158,11,0.28) 6px, rgba(245,158,11,0.12) 6px, rgba(245,158,11,0.12) 12px)';

export const MemoryTimelineChart = ({
  timeline,
  totalMemory,
  osSize,
  partitions,
  mode,
  selectedIndex,
  onSelectStep,
}) => {
  const [colWidth, setColWidth] = useState(44);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const zoomId = useId();

  useEffect(() => {
    document.body.style.overflow = isFullscreen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  if (!timeline || timeline.length === 0 || totalMemory <= 0) return null;

  const chartHeight = Math.max(300, Math.min(460, totalMemory * 9));
  const pxPerK = chartHeight / totalMemory;

  // Etiquetas del eje Y (izquierda)
  const yAxisBands = [];
  if (osSize > 0) {
    yAxisBands.push({ label: `S.O. ${osSize}K`, size: osSize, isOs: true });
  }
  if (mode === MEMORY_MODES.FIXED && partitions.length > 0) {
    partitions.forEach((size, idx) => {
      yAxisBands.push({ label: `${size}K`, sub: `P-${idx + 1}`, size, isOs: false });
    });
  } else {
    yAxisBands.push({
      label: `${totalMemory - osSize}K`,
      sub: 'Dinámica',
      size: totalMemory - osSize,
      isOs: false,
    });
  }

  const containerClass = isFullscreen
    ? 'fixed inset-0 z-50 p-6 overflow-auto flex flex-col'
    : 'os-card p-5 space-y-4';

  return (
    <section
      className={containerClass}
      style={isFullscreen ? { backgroundColor: 'var(--surface-canvas)' } : undefined}
    >
      {/* Cabecera + Leyenda + Zoom */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            Mapa Espaciotemporal de Memoria (Tiempo × Direcciones)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Haz clic en cualquier instante de tiempo para inspeccionar sus indicadores exactos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Leyenda */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-indigo-400/70 border border-indigo-500" />
              S.O.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-xs border border-rose-400"
                style={{ backgroundImage: FI_PATTERN }}
              />
              F.I.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-xs border border-amber-500"
                style={{ backgroundImage: FE_PATTERN }}
              />
              F.E.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs os-subtle border border-slate-300 dark:border-slate-600" />
              Libre
            </span>
          </div>

          <div className="flex items-center gap-2.5 os-subtle px-3 py-1.5 rounded-xl">
            <ZoomOut className="w-3.5 h-3.5 text-slate-500" />
            <label htmlFor={zoomId} className="sr-only">
              Zoom horizontal del mapa de memoria
            </label>
            <input
              id={zoomId}
              type="range"
              min="28"
              max="76"
              value={colWidth}
              onChange={(e) => setColWidth(Number(e.target.value))}
              className="w-20 cursor-pointer accent-teal-600"
            />
            <ZoomIn className="w-3.5 h-3.5 text-slate-500" />

            <div className="w-px h-4 bg-slate-300 dark:bg-slate-600" />

            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 font-semibold text-xs flex items-center gap-1 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {isFullscreen ? 'Salir' : 'Ampliar'}
            </button>
          </div>
        </div>
      </div>

      {/* Gráfica 2D */}
      <div className="overflow-auto os-scrollbar os-subtle rounded-xl p-4">
        <div className="inline-flex min-w-max">
          {/* Eje Y (Particiones / Direcciones) */}
          <div
            className="flex flex-col sticky left-0 z-20 os-card rounded-none border-r-2 border-slate-400 dark:border-slate-500 shrink-0"
            style={{ width: '76px', height: `${chartHeight}px` }}
          >
            {yAxisBands.map((band, idx) => (
              <div
                key={`yaxis-${idx}`}
                style={{ height: `${band.size * pxPerK}px` }}
                className={`flex flex-col items-center justify-center border-b border-slate-300 dark:border-slate-600 px-1 text-center font-mono ${
                  band.isOs
                    ? 'bg-indigo-100/80 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-200 font-bold text-[10px]'
                    : 'text-slate-700 dark:text-slate-300 font-bold text-xs'
                }`}
              >
                <span>{band.label}</span>
                {band.sub && <span className="text-[9px] font-normal opacity-75">{band.sub}</span>}
              </div>
            ))}
          </div>

          {/* Columnas por Instante de Tiempo */}
          <div className="flex flex-col">
            <div
              className="flex border-t border-r border-slate-300 dark:border-slate-600 relative"
              style={{ height: `${chartHeight}px` }}
            >
              {timeline.map((step, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={`mem-col-${step.tick}`}
                    type="button"
                    onClick={() => onSelectStep(idx)}
                    aria-label={`Inspeccionar instante ${step.timeLabel}s`}
                    style={{ width: `${colWidth}px`, height: `${chartHeight}px` }}
                    className={`relative border-r border-slate-200/80 dark:border-slate-700/70 shrink-0 p-0 text-left transition-shadow cursor-pointer focus:outline-none ${
                      isSelected ? 'ring-2 ring-inset ring-teal-500 z-10' : 'hover:brightness-95'
                    }`}
                  >
                    {step.blocks.map((block, bIdx) => {
                      const top = block.start * pxPerK;
                      const height = block.size * pxPerK;

                      if (block.type === 'OS') {
                        return (
                          <div
                            key={`b-${bIdx}`}
                            style={{ top: `${top}px`, height: `${height}px` }}
                            className="absolute inset-x-0 bg-indigo-200/80 dark:bg-indigo-900/60 border-b border-indigo-400/70 dark:border-indigo-700 flex items-center justify-center text-[9px] font-mono font-bold text-indigo-900 dark:text-indigo-200 overflow-hidden"
                            title={`Sistema Operativo: ${block.size}K`}
                          >
                            {idx === Math.floor(timeline.length / 2) ? `S.O. ${block.size}K` : ''}
                          </div>
                        );
                      }

                      if (block.type === 'PROCESS') {
                        return (
                          <div
                            key={`b-${bIdx}`}
                            style={{
                              top: `${top}px`,
                              height: `${height}px`,
                              backgroundColor: block.color,
                            }}
                            className="absolute inset-x-0 border-b border-black/15 flex flex-col items-center justify-center text-white font-mono font-bold text-[10px] leading-tight overflow-hidden px-0.5"
                            title={`${block.processId}: ${block.size}K [${block.start}K–${block.start + block.size}K]`}
                          >
                            {height >= 16 && <span>{block.processId}</span>}
                            {height >= 30 && colWidth >= 40 && (
                              <span className="text-[9px] opacity-90">{block.size}K</span>
                            )}
                          </div>
                        );
                      }

                      if (block.type === 'INTERNAL_FRAG') {
                        return (
                          <div
                            key={`b-${bIdx}`}
                            style={{
                              top: `${top}px`,
                              height: `${height}px`,
                              backgroundImage: FI_PATTERN,
                            }}
                            className="absolute inset-x-0 border-b border-rose-300/80 dark:border-rose-800/70 flex flex-col items-center justify-center text-[9px] font-mono font-semibold text-rose-800 dark:text-rose-200 overflow-hidden"
                            title={`Fragmentación Interna: ${block.size}K`}
                          >
                            {height >= 18 && <span>{block.size}K</span>}
                            {height >= 30 && <span className="text-[8px]">F.I.</span>}
                          </div>
                        );
                      }

                      if (block.type === 'EXTERNAL_FRAG') {
                        return (
                          <div
                            key={`b-${bIdx}`}
                            style={{
                              top: `${top}px`,
                              height: `${height}px`,
                              backgroundImage: FE_PATTERN,
                            }}
                            className="absolute inset-x-0 border-b border-amber-400/80 dark:border-amber-700 flex flex-col items-center justify-center text-[9px] font-mono font-semibold text-amber-900 dark:text-amber-200 overflow-hidden"
                            title={`Fragmentación Externa: ${block.size}K`}
                          >
                            {height >= 18 && <span>{block.size}K</span>}
                            {height >= 30 && <span className="text-[8px]">F.E.</span>}
                          </div>
                        );
                      }

                      return (
                        <div
                          key={`b-${bIdx}`}
                          style={{ top: `${top}px`, height: `${height}px` }}
                          className="absolute inset-x-0 bg-white/80 dark:bg-slate-900/50 border-b border-slate-200/90 dark:border-slate-700/70"
                          title={`Espacio Libre: ${block.size}K`}
                        />
                      );
                    })}
                  </button>
                );
              })}
            </div>

            {/* Eje X (Instantes de tiempo) */}
            <div className="flex border-t-2 border-slate-400 dark:border-slate-500 pt-1">
              {timeline.map((step, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={`xlabel-${step.tick}`}
                    type="button"
                    onClick={() => onSelectStep(idx)}
                    style={{ width: `${colWidth}px` }}
                    className={`shrink-0 text-center font-mono text-[10px] py-0.5 rounded-md tabular-nums cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-teal-600 text-white font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400'
                    }`}
                  >
                    {step.timeLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
