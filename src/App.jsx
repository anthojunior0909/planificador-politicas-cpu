import { useState, useMemo, useId } from 'react';
import {
  Sun,
  Moon,
  Cpu,
  Network,
  HardDrive,
  PlusCircle,
  Upload,
  Sparkles,
  Table,
  GitCompare,
} from 'lucide-react';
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

const TABS = ['cpu', 'memory', 'concurrency'];

export default function App() {
  const [activeTab, setActiveTab] = useState('cpu');
  const [cpuInputTab, setCpuInputTab] = useState('manual'); // 'manual' | 'file'
  const [cpuAnalysisTab, setCpuAnalysisTab] = useState('results'); // 'results' | 'compare'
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

  const liveCpu = useMemo(() => calculateLiveCpuMetrics(historySlice), [historySlice]);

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
    <div className="min-h-screen p-4 md:p-6 selection:bg-blue-200 dark:selection:bg-blue-900">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Cabecera Principal del Simulador de S.O. */}
        <header className="os-card p-4 md:p-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-blue-600 rounded-xl text-white shadow-sm">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Simulador de Sistemas Operativos
              </h1>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
                Gestión de Procesos, Gestión de Memoria y Concurrencia
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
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
                <Cpu className="w-4 h-4" /> Gestión de Procesos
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
                <HardDrive className="w-4 h-4" /> Gestión de Memoria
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
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              title={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              className="p-2.5 rounded-xl os-subtle text-slate-700 dark:text-amber-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60 transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <main>
          {/* Módulo 1: Gestión de Procesos (Layout Workbench 2 Columnas) */}
          <div role="tabpanel" aria-labelledby="tab-cpu" hidden={activeTab !== 'cpu'}>
            {activeTab === 'cpu' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* COLUMNA IZQUIERDA (4 cols): Política, Ingesta y Lista */}
                <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6">
                  {/* Política de Planificación + Ejemplo rápido */}
                  <section className="os-card p-4 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={algoSelectId}
                        className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider"
                      >
                        Política de Planificación
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          loadSampleProcesses();
                          resetSimulation();
                        }}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-800/70 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Cargar Ejemplo
                      </button>
                    </div>

                    <select
                      id={algoSelectId}
                      value={algorithm}
                      onChange={handleAlgorithmChange}
                      className="w-full px-3 py-2 os-subtle rounded-xl text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value="FCFS">FCFS (First-Come, First-Served)</option>
                      <option value="SPN">SJF / SPN (Shortest Job First)</option>
                      <option value="PRIORIDAD_NP">Prioridades (No Expulsivo)</option>
                      <option value="SRT">SRTF / SRT (Shortest Remaining Time)</option>
                      <option value="RR">Round Robin (Expulsivo)</option>
                    </select>

                    {algorithm === 'RR' && (
                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl os-subtle">
                        <label
                          htmlFor={quantumInputId}
                          className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                        >
                          Quantum (Q)
                        </label>
                        <input
                          id={quantumInputId}
                          type="number"
                          min="1"
                          value={quantum}
                          onChange={handleQuantumChange}
                          className="w-20 px-2 py-1 os-card rounded-lg text-xs font-mono font-bold text-center text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    )}
                  </section>

                  {/* Selector compacto de entrada: Manual vs Archivo .txt/.csv */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 os-subtle p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setCpuInputTab('manual')}
                        className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          cpuInputTab === 'manual'
                            ? 'os-card text-blue-600 dark:text-blue-400'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <PlusCircle className="w-3.5 h-3.5" /> Manual
                      </button>
                      <button
                        type="button"
                        onClick={() => setCpuInputTab('file')}
                        className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          cpuInputTab === 'file'
                            ? 'os-card text-blue-600 dark:text-blue-400'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" /> Archivo .txt / .csv
                      </button>
                    </div>

                    {cpuInputTab === 'manual' ? (
                      <ProcessForm
                        onAddProcess={(p) => {
                          const res = addProcess(p);
                          if (res.ok) resetSimulation();
                          return res;
                        }}
                      />
                    ) : (
                      <FileUploader
                        onProcessesLoaded={(data) => {
                          loadBulkProcesses(data);
                          resetSimulation();
                        }}
                      />
                    )}
                  </div>

                  {/* Lista de procesos */}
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
                </aside>

                {/* COLUMNA DERECHA (8 cols): Ejecución, Monitor, Gantt y Evidencias */}
                <div className="lg:col-span-8 space-y-5 min-w-0">
                  {simulationResult ? (
                    <>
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

                      <GanttChart history={historySlice} processes={processes} />

                      <QueueViewer historySlice={historySlice} colorMap={colorMap} />

                      {/* Sub-pestañas de Evidencias (Sección 5.1 del Informe) */}
                      <div className="space-y-4">
                        <div
                          role="tablist"
                          aria-label="Vistas de análisis de procesos"
                          className="flex flex-wrap items-center gap-1 os-subtle p-1 rounded-xl w-fit"
                        >
                          <button
                            type="button"
                            role="tab"
                            aria-selected={cpuAnalysisTab === 'results'}
                            onClick={() => setCpuAnalysisTab('results')}
                            className={`os-tab flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              cpuAnalysisTab === 'results'
                                ? 'os-card text-blue-600 dark:text-blue-400'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <Table className="w-3.5 h-3.5" /> Resultados y Tiempos
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={cpuAnalysisTab === 'compare'}
                            onClick={() => setCpuAnalysisTab('compare')}
                            className={`os-tab flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              cpuAnalysisTab === 'compare'
                                ? 'os-card text-blue-600 dark:text-blue-400'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <GitCompare className="w-3.5 h-3.5" /> Comparación de Algoritmos
                          </button>
                        </div>

                        {cpuAnalysisTab === 'results' && (
                          <ResultsTable
                            results={results}
                            averages={averages}
                            isPreemptive={isPreemptive}
                            isPriority={isPriority}
                          />
                        )}

                        {cpuAnalysisTab === 'compare' && (
                          <PolicyComparator
                            mode="cpu"
                            processes={processes}
                            quantum={quantum}
                            embedded
                          />
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="os-card p-10 text-center space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
                        <Cpu className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          Módulo de Gestión de Procesos listo
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                          Agrega procesos manualmente, sube un archivo <code>.txt</code>/<code>.csv</code> o carga el conjunto de ejemplo para visualizar el Diagrama de Gantt, métricas en vivo y la comparación de algoritmos.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          loadSampleProcesses();
                          resetSimulation();
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" /> Cargar Ejemplo (5 procesos)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Módulo 2: Gestión de Memoria */}
          <div role="tabpanel" aria-labelledby="tab-memory" hidden={activeTab !== 'memory'}>
            {activeTab === 'memory' && <MemoryModule />}
          </div>

          {/* Módulo 3: Concurrencia */}
          <div role="tabpanel" aria-labelledby="tab-concurrency" hidden={activeTab !== 'concurrency'}>
            {activeTab === 'concurrency' && <ConcurrencyModule concurrencyHook={concurrency} />}
          </div>
        </main>
      </div>
    </div>
  );
}
