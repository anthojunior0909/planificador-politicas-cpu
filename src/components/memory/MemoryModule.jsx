import { useState, useMemo } from 'react';
import { Activity, Table, GitCompare } from 'lucide-react';
import { runMemorySimulation } from '../../memory/memoryEngine.js';
import { TALLER_PDF_PRESET } from '../../memory/presets.js';
import { MemoryConfigPanel } from './MemoryConfigPanel.jsx';
import { MemoryJobManager } from './MemoryJobManager.jsx';
import { MemoryBlockInspector } from './MemoryBlockInspector.jsx';
import { MemoryTimelineChart } from './MemoryTimelineChart.jsx';
import { MemoryMetricsPanel } from './MemoryMetricsPanel.jsx';
import { MemoryResultsTable } from './MemoryResultsTable.jsx';
import { SimulationControls } from '../SimulationControls.jsx';
import { ResourceMonitorBar } from '../ResourceMonitorBar.jsx';
import { PolicyComparator } from '../PolicyComparator.jsx';
import { useSimulation } from '../../hooks/useSimulation.js';

export const MemoryModule = () => {
  const [config, setConfig] = useState(() => ({
    ...TALLER_PDF_PRESET.config,
    partitions: [...TALLER_PDF_PRESET.config.partitions],
  }));
  const [jobs, setJobs] = useState(() => TALLER_PDF_PRESET.jobs.map((j) => ({ ...j })));
  const [inspectedStep, setInspectedStep] = useState(null);
  const [analysisTab, setAnalysisTab] = useState('metrics'); // 'metrics' | 'results' | 'compare'

  const simulation = useMemo(() => runMemorySimulation(jobs, config), [jobs, config]);
  const timeline = simulation.timeline;

  const {
    currentStep,
    isPlaying,
    speed,
    setSpeed,
    togglePlayPause,
    stepForward,
    skipToEnd,
    resetSimulation,
  } = useSimulation(timeline.length);

  const activeIndex =
    inspectedStep !== null && inspectedStep < timeline.length
      ? inspectedStep
      : timeline.length > 0
        ? Math.min(isPlaying ? currentStep : timeline.length - 1, timeline.length - 1)
        : 0;

  const visibleTimeline = isPlaying ? timeline.slice(0, currentStep + 1) : timeline;
  const safeSelectedIdx =
    visibleTimeline.length > 0 ? Math.min(activeIndex, visibleTimeline.length - 1) : 0;
  const activeStep = visibleTimeline[safeSelectedIdx] || null;
  const cpuBusyUntilStep = activeStep
    ? visibleTimeline.slice(0, safeSelectedIdx + 1).filter((s) => s.metrics.cpuBusy).length
    : 0;
  const liveCpuPct =
    activeStep && safeSelectedIdx >= 0
      ? Number(((cpuBusyUntilStep / (safeSelectedIdx + 1)) * 100).toFixed(2))
      : 0;

  const handleApplyPreset = (preset) => {
    setConfig({
      ...preset.config,
      partitions: [...preset.config.partitions],
    });
    setJobs(preset.jobs.map((j) => ({ ...j })));
    setInspectedStep(null);
    resetSimulation();
  };

  const handleConfigChange = (nextConfig) => {
    setConfig(nextConfig);
    setInspectedStep(null);
    resetSimulation();
  };

  const handleAddJob = (job) => {
    setJobs((prev) => [...prev, job]);
    setInspectedStep(null);
    resetSimulation();
  };

  const handleBulkLoadJobs = (loadedJobs) => {
    setJobs(loadedJobs);
    setInspectedStep(null);
    resetSimulation();
  };

  const handleDeleteJob = (id) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
    setInspectedStep(null);
    resetSimulation();
  };

  const handleClearJobs = () => {
    setJobs([]);
    setInspectedStep(null);
    resetSimulation();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* COLUMNA IZQUIERDA (4 cols): Configuración, Presets y Trabajos */}
      <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6">
        <MemoryConfigPanel
          config={config}
          onConfigChange={handleConfigChange}
          onApplyPreset={handleApplyPreset}
        />

        <MemoryJobManager
          jobs={jobs}
          onAddJob={handleAddJob}
          onBulkLoadJobs={handleBulkLoadJobs}
          onDeleteJob={handleDeleteJob}
          onClearJobs={handleClearJobs}
        />
      </aside>

      {/* COLUMNA DERECHA (8 cols): Ejecución, Monitor, Gráficas y Evidencias */}
      <div className="lg:col-span-8 space-y-5 min-w-0">
        {timeline.length > 0 ? (
          <>
            <SimulationControls
              isPlaying={isPlaying}
              onPlayPause={() => {
                setInspectedStep(null);
                togglePlayPause();
              }}
              onStep={() => {
                const next = Math.min(activeIndex + 1, timeline.length - 1);
                setInspectedStep(next);
                stepForward();
              }}
              onSkipToEnd={() => {
                setInspectedStep(timeline.length - 1);
                skipToEnd();
              }}
              onReset={() => {
                setInspectedStep(0);
                resetSimulation();
              }}
              speed={speed}
              onSpeedChange={setSpeed}
            />

            {activeStep && (
              <ResourceMonitorBar
                title={`Monitor de Recursos del S.O. (t = ${activeStep.timeLabel}s)`}
                cpu={{
                  percent: liveCpuPct,
                  detail: `${activeStep.metrics.cpuBusy ? 'CPU Activa' : 'CPU Ociosa'} · ${activeStep.metrics.residentCount} proceso(s) en memoria`,
                }}
                memory={{
                  percent: activeStep.metrics.occupiedPct,
                  detail: `Total: ${activeStep.metrics.occupiedK}/${activeStep.metrics.totalMemory}K · Usuario (sin S.O.): ${activeStep.metrics.userOccupiedK}/${activeStep.metrics.userMemoryTotal}K (${activeStep.metrics.userOccupiedPct}%)`,
                }}
                badges={[
                  { label: 'En Espera', value: activeStep.metrics.waitingCount },
                  { label: 'Pico Mem.', value: `${simulation.averages.peakOccupiedPct}%` },
                ]}
              />
            )}

            {/* Visualización Dual: Memoria Principal en t + Mapa Espaciotemporal */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
              <div className="xl:col-span-4">
                <MemoryBlockInspector step={activeStep} totalMemory={simulation.totalMemory} />
              </div>
              <div className="xl:col-span-8 min-w-0">
                <MemoryTimelineChart
                  timeline={visibleTimeline}
                  totalMemory={simulation.totalMemory}
                  osSize={simulation.osSize}
                  partitions={simulation.partitions}
                  mode={config.mode}
                  selectedIndex={safeSelectedIdx}
                  onSelectStep={(idx) => setInspectedStep(idx)}
                />
              </div>
            </div>

            {/* Sub-pestañas de Análisis y Evidencias (Sección 5.2 del Informe) */}
            <div className="space-y-4">
              <div
                role="tablist"
                aria-label="Vistas de análisis de memoria"
                className="flex flex-wrap items-center gap-1 os-subtle p-1 rounded-xl w-fit"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={analysisTab === 'metrics'}
                  onClick={() => setAnalysisTab('metrics')}
                  className={`os-tab flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    analysisTab === 'metrics'
                      ? 'os-card text-teal-600 dark:text-teal-400'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" /> Indicadores y Fragmentación
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={analysisTab === 'results'}
                  onClick={() => setAnalysisTab('results')}
                  className={`os-tab flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    analysisTab === 'results'
                      ? 'os-card text-teal-600 dark:text-teal-400'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Table className="w-3.5 h-3.5" /> Resultados por Trabajo
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={analysisTab === 'compare'}
                  onClick={() => setAnalysisTab('compare')}
                  className={`os-tab flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    analysisTab === 'compare'
                      ? 'os-card text-teal-600 dark:text-teal-400'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <GitCompare className="w-3.5 h-3.5" /> Comparación de Políticas
                </button>
              </div>

              {analysisTab === 'metrics' && (
                <MemoryMetricsPanel
                  timeline={visibleTimeline}
                  selectedIndex={safeSelectedIdx}
                  onSelectStep={(idx) => setInspectedStep(idx)}
                />
              )}

              {analysisTab === 'results' && (
                <MemoryResultsTable results={simulation.results} averages={simulation.averages} />
              )}

              {analysisTab === 'compare' && (
                <PolicyComparator mode="memory" jobs={jobs} memoryConfig={config} embedded />
              )}
            </div>
          </>
        ) : (
          <div className="os-card p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Agrega trabajos manualmente, carga un archivo <code>.txt</code>/<code>.csv</code> o elige un preset a la izquierda para iniciar la simulación de memoria.
          </div>
        )}
      </div>
    </div>
  );
};
