import { useState, useEffect, useMemo, useId } from 'react';
import { BarChart3, Maximize2, Minimize2, ZoomIn, ZoomOut, Zap } from 'lucide-react';

export const GanttChart = ({ history, processes }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cellSize, setCellSize] = useState(40);
  const zoomId = useId();

  useEffect(() => {
    document.body.style.overflow = isFullscreen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  const executionBlocks = useMemo(() => {
    if (!history) return [];
    const blocks = [];
    let currentBlock = null;

    history.forEach((step, t) => {
      if (currentBlock && currentBlock.id === step.cpu) {
        currentBlock.duration += 1;
      } else {
        if (currentBlock) blocks.push(currentBlock);
        currentBlock = step.cpu ? { id: step.cpu, start: t, duration: 1 } : null;
      }
    });
    if (currentBlock) blocks.push(currentBlock);
    return blocks;
  }, [history]);

  if (!history || history.length === 0 || processes.length === 0) return null;

  const colorMap = processes.reduce((acc, p) => {
    acc[p.id] = p.color;
    return acc;
  }, {});

  const processIds = [...processes]
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
    .map((p) => p.id);

  const containerClass = isFullscreen
    ? 'fixed inset-0 z-50 p-6 overflow-auto flex flex-col'
    : 'os-card p-5 overflow-hidden relative';

  const fontSizeClass = cellSize < 25 ? 'text-[8px]' : cellSize < 35 ? 'text-[10px]' : 'text-xs';
  const isHeavyLoad = history.length > 200 || processes.length > 50;

  const gridStyle = {
    backgroundImage: `repeating-linear-gradient(to right, transparent, transparent ${cellSize - 1}px, var(--grid-line) ${cellSize - 1}px, var(--grid-line) ${cellSize}px)`,
    backgroundSize: `${cellSize}px 100%`,
    width: `${history.length * cellSize}px`,
  };

  return (
    <section
      className={containerClass}
      style={isFullscreen ? { backgroundColor: 'var(--surface-canvas)' } : undefined}
    >
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Diagrama de Gantt
          </h3>
          {isHeavyLoad && (
            <span className="text-xs bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-lg flex items-center gap-1 font-medium">
              <Zap className="w-3 h-3" /> Alto Rendimiento
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 os-subtle px-3 py-1.5 rounded-xl">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <ZoomOut className="w-4 h-4" />
            <label htmlFor={zoomId} className="sr-only">
              Zoom del diagrama de Gantt
            </label>
            <input
              id={zoomId}
              type="range"
              min="12"
              max="76"
              value={cellSize}
              onChange={(e) => setCellSize(Number(e.target.value))}
              className="w-24 cursor-pointer accent-blue-600"
            />
            <ZoomIn className="w-4 h-4" />
          </div>

          <div className="w-px h-5 bg-slate-300 dark:bg-slate-600" />

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            {isFullscreen ? 'Salir' : 'Ampliar'}
          </button>
        </div>
      </div>

      <div className="overflow-auto pb-5 flex-grow os-scrollbar os-subtle rounded-xl p-4">
        <div className="min-w-max inline-block relative">
          <div className="flex border-t border-l border-slate-300 dark:border-slate-600">
            <div className="flex flex-col os-card border-r-2 border-slate-400 dark:border-slate-500 font-mono font-bold text-slate-800 dark:text-slate-200 sticky left-0 z-20 rounded-none">
              {processIds.map((id) => (
                <div
                  key={`label-${id}`}
                  className={`flex items-center justify-center border-b border-slate-300 dark:border-slate-600 ${fontSizeClass}`}
                  style={{ width: `${Math.max(44, cellSize)}px`, height: `${cellSize}px` }}
                >
                  {id}
                </div>
              ))}
            </div>

            <div className="relative" style={gridStyle}>
              {processIds.map((id) => (
                <div
                  key={`row-${id}`}
                  className="border-b border-slate-300 dark:border-slate-600"
                  style={{ height: `${cellSize}px`, width: '100%' }}
                />
              ))}

              {executionBlocks.map((block, idx) => {
                const rowIndex = processIds.indexOf(block.id);
                if (rowIndex === -1) return null;

                return (
                  <div
                    key={`block-${block.id}-${block.start}-${idx}`}
                    className="absolute rounded-md shadow-xs opacity-95 hover:opacity-100 transition-opacity flex items-center justify-center text-white font-mono font-bold text-[10px] overflow-hidden"
                    title={`${block.id}: t=${block.start} → t=${block.start + block.duration}`}
                    style={{
                      backgroundColor: colorMap[block.id],
                      top: `${rowIndex * cellSize + 2}px`,
                      left: `${block.start * cellSize + 1}px`,
                      width: `${Math.max(4, block.duration * cellSize - 2)}px`,
                      height: `${cellSize - 4}px`,
                      zIndex: 10,
                    }}
                  >
                    {block.duration * cellSize >= 28 ? block.id : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="flex border-t-2 border-slate-400 dark:border-slate-500 pt-1.5"
            style={{ marginLeft: `${Math.max(44, cellSize)}px` }}
          >
            {history.map((_, t) => {
              if (isHeavyLoad && cellSize < 20 && t % 5 !== 0) {
                return <div key={`time-${t}`} style={{ width: `${cellSize}px` }} className="shrink-0" />;
              }
              return (
                <div
                  key={`time-${t}`}
                  className={`relative font-mono text-slate-600 dark:text-slate-400 shrink-0 tabular-nums ${fontSizeClass}`}
                  style={{ width: `${cellSize}px` }}
                >
                  <span className="absolute -left-1.5 top-0 px-0.5">{t}</span>
                  <div className="absolute left-0 -top-2 w-px h-2 bg-slate-400 dark:bg-slate-500" />
                </div>
              );
            })}
            <div className={`relative font-mono text-slate-600 dark:text-slate-400 shrink-0 tabular-nums ${fontSizeClass}`}>
              <span className="absolute -left-1.5 top-0 px-0.5">{history.length}</span>
              <div className="absolute left-0 -top-2 w-px h-2 bg-slate-400 dark:bg-slate-500" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
