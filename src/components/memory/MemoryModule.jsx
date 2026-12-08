import { useState, useMemo } from 'react';
import { runMemorySimulation } from '../../memory/memoryEngine.js';
import { TALLER_PDF_PRESET } from '../../memory/presets.js';
import { MemoryConfigPanel } from './MemoryConfigPanel.jsx';
import { MemoryJobManager } from './MemoryJobManager.jsx';
import { MemoryTimelineChart } from './MemoryTimelineChart.jsx';
import { MemoryMetricsPanel } from './MemoryMetricsPanel.jsx';
import { MemoryResultsTable } from './MemoryResultsTable.jsx';
import { SimulationControls } from '../SimulationControls.jsx';
import { useSimulation } from '../../hooks/useSimulation.js';

export const MemoryModule = () => {
  const [config, setConfig] = useState(() => ({
    ...TALLER_PDF_PRESET.config,
    partitions: [...TALLER_PDF_PRESET.config.partitions],
  }));
  const [jobs, setJobs] = useState(() => TALLER_PDF_PRESET.jobs.map((j) => ({ ...j })));
  const [inspectedStep, setInspectedStep] = useState(null);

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

  // Cuando la simulación se reproduce o no hay selección manual, mostrar toda la línea hasta currentStep o completa
  const activeIndex =
    inspectedStep !== null && inspectedStep < timeline.length
      ? inspectedStep
      : timeline.length > 0
        ? Math.min(isPlaying ? currentStep : timeline.length - 1, timeline.length - 1)
        : 0;

  const visibleTimeline = isPlaying ? timeline.slice(0, currentStep + 1) : timeline;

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
    <div className="space-y-5">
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

      {timeline.length > 0 && (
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

          <MemoryMetricsPanel
            timeline={visibleTimeline}
            selectedIndex={Math.min(activeIndex, visibleTimeline.length - 1)}
            onSelectStep={(idx) => setInspectedStep(idx)}
          />

          <MemoryTimelineChart
            timeline={visibleTimeline}
            totalMemory={simulation.totalMemory}
            osSize={simulation.osSize}
            partitions={simulation.partitions}
            mode={config.mode}
            selectedIndex={Math.min(activeIndex, visibleTimeline.length - 1)}
            onSelectStep={(idx) => setInspectedStep(idx)}
          />

          <MemoryResultsTable results={simulation.results} averages={simulation.averages} />
        </>
      )}
    </div>
  );
};
