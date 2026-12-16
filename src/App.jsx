import { useState, useMemo, useId } from 'react';
import { Sun, Moon, Cpu, Network, HardDrive } from 'lucide-react';
import { ConcurrencyModule } from './components/concurrency/ConcurrencyModule.jsx';
import { MemoryModule } from './components/memory/MemoryModule.jsx';
import { runFCFS } from './algorithms/fcfs.js';
import { runSPN } from './algorithms/spn.js';
import { runSRT } from './algorithms/srt.js';
import { runRoundRobin } from './algorithms/roundRobin.js';
import { runPriorityNP } from './algorithms/priorityNP.js';
import { FileUploader } from './components/FileUploader.jsx';
import { ProcessForm } from './components/ProcessForm.jsx';
import { ProcessTable } from './components/ProcessTable.jsx';
import { GanttChart } from './components/GanttChart.jsx';
import { QueueViewer } from './components/QueueViewer.jsx';
import { ResultsTable } from './components/ResultsTable.jsx';
import { SimulationControls } from './components/SimulationControls.jsx';
import { ResourceMonitorBar } from './components/ResourceMonitorBar.jsx';
import { PolicyComparator } from './components/PolicyComparator.jsx';
import { calculateLiveCpuMetrics } from './utils/metrics.js';
import { useProcessManager } from './hooks/useProcessManager.js';
import { useSimulation } from './hooks/useSimulation.js';
import { useConcurrency } from './hooks/useConcurrency.js';
import { useTheme } from './hooks/useTheme.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('cpu');
  const [algorithm, setAlgorithm] = useState('SRT');
  const [quantum, setQuantum] = useState(2);

  const algoSelectId = useId();
  const quantumInputId = useId();

  const { isDark, toggleTheme } = useTheme();
  const concurrency = useConcurrency();

  const {
    processes,
    addProcess,
    loadBulkProcesses,
    loadSampleProcesses,
    removeProcess,
    clearAllProcesses,
  } = useProcessManager();

  const simulationResult = useMemo(() => {
    if (processes.length === 0) return null;
    switch (algorithm) {
      case 'FCFS':
        return runFCFS(processes);
      case 'SPN':
        return runSPN(processes);
      case 'SRT':
        return runSRT(processes);
      case 'RR':
        return runRoundRobin(processes, quantum);
      case 'PRIORIDAD_NP':
        return runPriorityNP(processes);
      default:
        return null;
    }
  }, [processes, algorithm, quantum]);

  const history = useMemo(() => simulationResult?.history || [], [simulationResult]);
  const results = simulationResult?.results || [];
  const averages = simulationResult?.averages || {
    avgTE: 0,
    avgTR: 0,
    cpuUtilization: 0,
    totalProcesses: 0,
  };

  const {
    currentStep,
    isPlaying,
    speed,
    setSpeed,
    togglePlayPause,
    stepForward,
    skipToEnd,
    resetSimulation,
  } = useSimulation(history.length);

  const historySlice = useMemo(
    () => history.slice(0, currentStep + 1),
    [history, currentStep]
  );

  const liveCpu = useMemo(
    () => calculateLiveCpuMetrics(historySlice),
    [historySlice]
  );

  const colorMap = useMemo(() => {
    return processes.reduce((acc, p) => {
      acc[p.id] = p.color;
      return acc;
    }, {});
  }, [processes]);

  const isPreemptive = algorithm === 'SRT' || algorithm === 'RR';
  const isPriority = algorithm === 'PRIORIDAD_NP';

  const handleAlgorithmChange = (e) => {
    setAlgorithm(e.target.value);
    resetSimulation();
  };

  const handleQuantumChange = (e) => {
    setQuantum(Math.max(1, parseInt(e.target.value, 10) || 1));
    resetSimulation();
  };

  const TABS = ['cpu', 'concurrency', 'memory'];

  const handleTabKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab((prev) => {
        const idx = TABS.indexOf(prev);
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        return TABS[(idx + delta + TABS.length) % TABS.length];
      });
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 selection:bg-blue-200 dark:selection:bg-blue-900">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Cabecera Principal del Simulador de S.O. */}
        <header className="os-card p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-blue-600 rounded-xl text-white shadow-sm">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Simulador de Sistemas Operativos
              </h1>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                Planificación de CPU, Concurrencia y Gestión de Memoria
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            <div
              role="tablist"
              aria-label="Módulos del simulador"
              onKeyDown={handleTabKeyDown}
              className="flex items-center gap-1 os-subtle p-1 rounded-xl overflow-x-auto"
            >
              <button
                type="button"
                role="tab"
                id="tab-cpu"
                aria-selected={activeTab === 'cpu'}
                onClick={() => setActiveTab('cpu')}
                className={`os-tab flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
                  activeTab === 'cpu'
                    ? 'os-card text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Cpu className="w-4 h-4" /> Planificador CPU
              </button>
              <button
                type="button"
                role="tab"
                id="tab-concurrency"
                aria-selected={activeTab === 'concurrency'}
                onClick={() => setActiveTab('concurrency')}
                className={`os-tab flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
                  activeTab === 'concurrency'
                    ? 'os-card text-violet-600 dark:text-violet-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Network className="w-4 h-4" /> Concurrencia
              </button>
              <button
                type="button"
                role="tab"
                id="tab-memory"
                aria-selected={activeTab === 'memory'}
                onClick={() => setActiveTab('memory')}
                className={`os-tab flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
                  activeTab === 'memory'
                    ? 'os-card text-teal-600 dark:text-teal-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <HardDrive className="w-4 h-4" /> Memoria
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              title={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              className="p-2.5 rounded-xl os-subtle text-slate-700 dark:text-amber-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Módulo 1: Planificador de CPU */}
        <main>
          <div
            role="tabpanel"
            aria-labelledby="tab-cpu"
            hidden={activeTab !== 'cpu'}
          >
            {activeTab === 'cpu' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FileUploader
                    onProcessesLoaded={(data) => {
                      loadBulkProcesses(data);
                      resetSimulation();
                    }}
                    onLoadSample={() => {
                      loadSampleProcesses();
                      resetSimulation();
                    }}
                  />
                  <ProcessForm
                    onAddProcess={(p) => {
                      const res = addProcess(p);
                      if (res.ok) resetSimulation();
                      return res;
                    }}
                  />
                </div>

                <ProcessTable
                  processes={processes}
                  onDeleteProcess={(id) => {
                    removeProcess(id);
                    resetSimulation();
                  }}
                  onClearAll={() => {
                    clearAllProcesses();
                    resetSimulation();
                  }}
                />

                {processes.length > 0 && (
                  <div className="os-card p-5 flex flex-wrap items-end gap-5">
                    <div className="flex-1 min-w-[260px]">
                      <label
                        htmlFor={algoSelectId}
                        className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider"
                      >
                        Política de Planificación
                      </label>
                      <select
                        id={algoSelectId}
                        value={algorithm}
                        onChange={handleAlgorithmChange}
                        className="w-full px-3.5 py-2.5 os-subtle rounded-xl text-sm text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                      >
                        <option value="FCFS">FCFS (First-Come, First-Served) — No Expulsivo</option>
                        <option value="SPN">SPN (Shortest Process Next) — No Expulsivo</option>
                        <option value="PRIORIDAD_NP">Prioridades — No Expulsivo</option>
                        <option value="SRT">SRT (Shortest Remaining Time) — Expulsivo</option>
                        <option value="RR">Round Robin — Expulsivo</option>
                      </select>
                    </div>

                    {algorithm === 'RR' && (
                      <div>
                        <label
                          htmlFor={quantumInputId}
                          className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider"
                        >
                          Quantum (Q)
                        </label>
                        <input
                          id={quantumInputId}
                          type="number"
                          min="1"
                          value={quantum}
                          onChange={handleQuantumChange}
                          className="w-24 px-3.5 py-2.5 os-subtle rounded-xl text-sm font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}
                  </div>
                )}

                {simulationResult && (
                  <div className="space-y-5">
                    <SimulationControls
                      isPlaying={isPlaying}
                      onPlayPause={togglePlayPause}
                      onStep={stepForward}
                      onSkipToEnd={skipToEnd}
                      onReset={resetSimulation}
                      speed={speed}
                      onSpeedChange={setSpeed}
                    />

                    <ResourceMonitorBar
                      title="Monitor de CPU en Tiempo Real"
                      cpu={{
                        percent: liveCpu.cpuUtilization,
                        detail: `CPU: ${liveCpu.currentCpu || 'Ociosa'} · Ocupada ${liveCpu.busyTime}/${liveCpu.totalTime} u · Ociosa ${liveCpu.cpuIdlePct}%`,
                      }}
                      badges={[
                        { label: 'Cola Listos', value: liveCpu.readyQueueSize },
                        { label: 'Cambios Ctx', value: liveCpu.contextSwitches },
                        { label: 'Paso', value: `${currentStep + 1}/${history.length}` },
                      ]}
                    />

                    <GanttChart
                      history={historySlice}
                      processes={processes}
                    />

                    <QueueViewer
                      historySlice={historySlice}
                      colorMap={colorMap}
                    />

                    {currentStep === history.length - 1 && (
                      <ResultsTable
                        results={results}
                        averages={averages}
                        isPreemptive={isPreemptive}
                        isPriority={isPriority}
                      />
                    )}

                    <PolicyComparator
                      mode="cpu"
                      processes={processes}
                      quantum={quantum}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Módulo 2: Concurrencia */}
          <div
            role="tabpanel"
            aria-labelledby="tab-concurrency"
            hidden={activeTab !== 'concurrency'}
          >
            {activeTab === 'concurrency' && <ConcurrencyModule concurrencyHook={concurrency} />}
          </div>

          {/* Módulo 3: Gestión de Memoria */}
          <div
            role="tabpanel"
            aria-labelledby="tab-memory"
            hidden={activeTab !== 'memory'}
          >
            {activeTab === 'memory' && <MemoryModule />}
          </div>
        </main>
      </div>
    </div>
  );
}
