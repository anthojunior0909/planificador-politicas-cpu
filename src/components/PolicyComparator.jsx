import { useState, useMemo } from 'react';
import { GitCompare, ChevronDown, ChevronUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { runFCFS } from '../algorithms/fcfs.js';
import { runSPN } from '../algorithms/spn.js';
import { runSRT } from '../algorithms/srt.js';
import { runRoundRobin } from '../algorithms/roundRobin.js';
import { runPriorityNP } from '../algorithms/priorityNP.js';
import { ALLOCATION_POLICIES } from '../memory/allocationPolicies.js';
import { runMemorySimulation } from '../memory/memoryEngine.js';

export const PolicyComparator = ({
  mode = 'cpu',
  processes = [],
  quantum = 2,
  jobs = [],
  memoryConfig = null,
  embedded = false,
}) => {
  const [isOpen, setIsOpen] = useState(embedded);
  const expanded = embedded || isOpen;

  const cpuRows = useMemo(() => {
    if (!expanded || mode !== 'cpu' || processes.length === 0) return [];
    const runners = [
      { name: 'FCFS', res: runFCFS(processes) },
      { name: 'SJF / SPN', res: runSPN(processes) },
      { name: 'Prioridades', res: runPriorityNP(processes) },
      { name: 'SRTF / SRT', res: runSRT(processes) },
      { name: `RR (Q=${quantum})`, res: runRoundRobin(processes, quantum) },
    ];
    return runners.map(({ name, res }) => ({
      name,
      cpuPct: res.averages.cpuUtilization,
      avgTE: res.averages.avgTE,
      avgTR: res.averages.avgTR,
      avgResp: res.averages.avgResponseTime,
      switches: res.averages.contextSwitches,
      throughput: res.averages.throughput,
    }));
  }, [expanded, mode, processes, quantum]);

  const memoryRows = useMemo(() => {
    if (!expanded || mode !== 'memory' || jobs.length === 0 || !memoryConfig) return [];
    const policies = [
      { name: 'Primer Ajuste', policy: ALLOCATION_POLICIES.FIRST_FIT },
      { name: 'Siguiente Ajuste', policy: ALLOCATION_POLICIES.NEXT_FIT },
      { name: 'Mejor Ajuste', policy: ALLOCATION_POLICIES.BEST_FIT },
      { name: 'Peor Ajuste', policy: ALLOCATION_POLICIES.WORST_FIT },
    ];
    return policies.map(({ name, policy }) => {
      const sim = runMemorySimulation(jobs, { ...memoryConfig, allocationPolicy: policy });
      return {
        name,
        memPct: sim.averages.avgOccupiedPct,
        userMemPct: sim.averages.avgUserOccupiedPct,
        cpuPct: sim.averages.cpuUtilizationPct,
        fiPct: sim.averages.avgInternalFragPct,
        fePct: sim.averages.avgExternalFragPct,
        avgTR: sim.averages.avgTurnaround,
      };
    });
  }, [expanded, mode, jobs, memoryConfig]);

  const isCpu = mode === 'cpu';
  const hasData = isCpu ? processes.length > 0 : jobs.length > 0;
  if (!hasData) return null;

  const content = (
    <div className={embedded ? 'space-y-5' : 'p-5 pt-4 border-t border-slate-200/70 dark:border-slate-700/60 space-y-5'}>
      <div className="w-full h-56">
        <ResponsiveContainer width="100%" height="100%">
          {isCpu ? (
            <BarChart data={cpuRows} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  border: '1px solid var(--border-default)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--text-primary)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="avgTE" name="TE Medio" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="avgTR" name="TR Medio" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="avgResp" name="T. Respuesta" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : (
            <BarChart data={memoryRows} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(val, name) => [`${val}%`, name]}
                contentStyle={{
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  border: '1px solid var(--border-default)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--text-primary)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="memPct" name="Uso Memoria %" fill="#14b8a6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="cpuPct" name="Uso CPU %" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="fiPct" name="F.I. %" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              <Bar dataKey="fePct" name="F.E. %" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="os-table-region rounded-xl border border-slate-200 dark:border-slate-700/70 os-scrollbar">
        <table className="w-full text-left text-xs font-mono tabular-nums">
          <thead className="bg-slate-50 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-sans font-semibold">
            {isCpu ? (
              <tr>
                <th scope="col" className="p-2.5 border-b border-slate-200 dark:border-slate-700">Política</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">Uso CPU</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">TE Medio</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">TR Medio</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">T. Resp.</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">Cambios Ctx</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">Throughput</th>
              </tr>
            ) : (
              <tr>
                <th scope="col" className="p-2.5 border-b border-slate-200 dark:border-slate-700">Política</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">Uso Mem. (Total)</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">Uso Mem. (Usuario)</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">Uso CPU</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">F.I. Media</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">F.E. Media</th>
                <th scope="col" className="p-2.5 text-center border-b border-slate-200 dark:border-slate-700">TR Medio</th>
              </tr>
            )}
          </thead>
          <tbody>
            {isCpu
              ? cpuRows.map((r) => (
                  <tr key={r.name} className="border-b border-slate-100 dark:border-slate-800">
                    <th scope="row" className="p-2.5 font-sans font-bold text-slate-900 dark:text-slate-100">{r.name}</th>
                    <td className="p-2.5 text-center font-bold text-emerald-600 dark:text-emerald-400">{r.cpuPct}%</td>
                    <td className="p-2.5 text-center">{r.avgTE} u</td>
                    <td className="p-2.5 text-center">{r.avgTR} u</td>
                    <td className="p-2.5 text-center">{r.avgResp} u</td>
                    <td className="p-2.5 text-center">{r.switches}</td>
                    <td className="p-2.5 text-center">{r.throughput} p/u</td>
                  </tr>
                ))
              : memoryRows.map((r) => (
                  <tr key={r.name} className="border-b border-slate-100 dark:border-slate-800">
                    <th scope="row" className="p-2.5 font-sans font-bold text-slate-900 dark:text-slate-100">{r.name}</th>
                    <td className="p-2.5 text-center font-bold text-teal-600 dark:text-teal-400">{r.memPct}%</td>
                    <td className="p-2.5 text-center">{r.userMemPct}%</td>
                    <td className="p-2.5 text-center font-bold text-blue-600 dark:text-blue-400">{r.cpuPct}%</td>
                    <td className="p-2.5 text-center text-rose-600 dark:text-rose-400">{r.fiPct}%</td>
                    <td className="p-2.5 text-center text-amber-600 dark:text-amber-400">{r.fePct}%</td>
                    <td className="p-2.5 text-center">{r.avgTR} s</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (embedded) {
    return (
      <section className="os-card p-5 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <GitCompare className={`w-5 h-5 ${isCpu ? 'text-blue-600 dark:text-blue-400' : 'text-teal-600 dark:text-teal-400'}`} />
          {isCpu
            ? 'Comparación de Algoritmos de Planificación'
            : 'Comparación de Políticas de Asignación de Memoria'}
        </h3>
        {content}
      </section>
    );
  }

  return (
    <section className="os-card overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
      >
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <GitCompare className={`w-4 h-4 ${isCpu ? 'text-blue-600 dark:text-blue-400' : 'text-teal-600 dark:text-teal-400'}`} />
          {isCpu
            ? 'Comparador de Políticas de CPU (FCFS vs SPN vs Prioridades vs SRT vs RR)'
            : 'Comparador de Políticas de Memoria (Primer vs Siguiente vs Mejor vs Peor Ajuste)'}
        </span>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        )}
      </button>
      {expanded && content}
    </section>
  );
};
