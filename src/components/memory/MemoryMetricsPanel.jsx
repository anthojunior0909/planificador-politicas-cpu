import { useId } from 'react';
import { Activity, Layers, AlertTriangle, CheckCircle2, Box } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export const MemoryMetricsPanel = ({ timeline, selectedIndex, onSelectStep }) => {
  const scrubberId = useId();

  if (!timeline || timeline.length === 0) return null;

  const safeIndex = Math.min(selectedIndex, timeline.length - 1);
  const current = timeline[safeIndex];
  const { metrics, timeLabel, waitingIds = [], events = [] } = current;

  const chartData = timeline.map((step) => ({
    time: `${step.timeLabel}s`,
    Ocupado: step.metrics.occupiedPct,
    Libre: step.metrics.freePct,
    FI: step.metrics.internalFragPct,
    FE: step.metrics.externalFragPct,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Indicadores Cuantitativos y Porcentuales en el Instante t */}
      <section className="lg:col-span-5 os-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            Indicadores en t = {timeLabel}s
          </h3>
          <span className="text-xs font-mono px-2.5 py-1 rounded-lg os-subtle text-slate-600 dark:text-slate-300 tabular-nums">
            Total: {metrics.totalMemory}K
          </span>
        </div>

        {/* Selector rápido de instante */}
        <div className="flex items-center gap-3 os-subtle px-3 py-2 rounded-xl">
          <label htmlFor={scrubberId} className="text-xs font-semibold text-slate-600 dark:text-slate-300 shrink-0">
            Instante:
          </label>
          <input
            id={scrubberId}
            type="range"
            min="0"
            max={timeline.length - 1}
            value={safeIndex}
            onChange={(e) => onSelectStep(Number(e.target.value))}
            className="flex-1 cursor-pointer accent-teal-600"
          />
          <span className="text-xs font-mono font-bold text-teal-700 dark:text-teal-300 w-12 text-right tabular-nums">
            {timeLabel}s
          </span>
        </div>

        {/* 4 Tarjetas Cuantitativas + Porcentuales */}
        <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
          <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/70">
            <div className="flex items-center justify-between text-xs font-sans font-semibold text-teal-700 dark:text-teal-300">
              <span>Ocupado</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <strong className="text-lg text-teal-900 dark:text-teal-100">{metrics.occupiedK}K</strong>
              <span className="text-xs font-bold text-teal-700 dark:text-teal-300">
                {metrics.occupiedPct}%
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70">
            <div className="flex items-center justify-between text-xs font-sans font-semibold text-sky-700 dark:text-sky-300">
              <span>Libre</span>
              <Box className="w-4 h-4" />
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <strong className="text-lg text-sky-900 dark:text-sky-100">{metrics.freeK}K</strong>
              <span className="text-xs font-bold text-sky-700 dark:text-sky-300">
                {metrics.freePct}%
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70">
            <div className="flex items-center justify-between text-xs font-sans font-semibold text-rose-700 dark:text-rose-300">
              <span>F.I. (Interna)</span>
              <Layers className="w-4 h-4" />
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <strong className="text-lg text-rose-900 dark:text-rose-100">
                {metrics.internalFragK}K
              </strong>
              <span className="text-xs font-bold text-rose-700 dark:text-rose-300">
                {metrics.internalFragPct}%
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70">
            <div className="flex items-center justify-between text-xs font-sans font-semibold text-amber-700 dark:text-amber-300">
              <span>F.E. (Externa)</span>
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <strong className="text-lg text-amber-900 dark:text-amber-100">
                {metrics.externalFragK}K
              </strong>
              <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
                {metrics.externalFragPct}%
              </span>
            </div>
          </div>
        </div>

        {/* Barra proporcional apilada */}
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-800">
            {metrics.occupiedPct > 0 && (
              <div
                style={{ width: `${metrics.occupiedPct}%` }}
                className="bg-teal-500 transition-all"
                title={`Ocupado: ${metrics.occupiedPct}%`}
              />
            )}
            {metrics.internalFragPct > 0 && (
              <div
                style={{ width: `${metrics.internalFragPct}%` }}
                className="bg-rose-500 transition-all"
                title={`F.I.: ${metrics.internalFragPct}%`}
              />
            )}
            {metrics.externalFragPct > 0 && (
              <div
                style={{ width: `${metrics.externalFragPct}%` }}
                className="bg-amber-500 transition-all"
                title={`F.E.: ${metrics.externalFragPct}%`}
              />
            )}
            {metrics.freePct > 0 && (
              <div
                style={{ width: `${metrics.freePct}%` }}
                className="bg-sky-400/70 transition-all"
                title={`Libre: ${metrics.freePct}%`}
              />
            )}
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span>En espera: {waitingIds.length > 0 ? waitingIds.join(', ') : 'Ninguno'}</span>
            {events.length > 0 && <span className="truncate max-w-[200px]">{events[0]}</span>}
          </div>
        </div>
      </section>

      {/* Gráfica de Evolución Temporal (%) con Recharts */}
      <section className="lg:col-span-7 os-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Evolución Porcentual de Memoria y Fragmentación (%)
          </h3>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {timeline.length} instantes
          </span>
        </div>

        <div className="w-full h-60">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="time" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value, name) => [`${value}%`, name]}
                contentStyle={{
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  border: '1px solid var(--border-default)',
                  backgroundColor: 'var(--surface-card)',
                  color: 'var(--text-primary)',
                }}
              />
              <Area
                type="stepAfter"
                dataKey="Ocupado"
                stackId="1"
                stroke="#0d9488"
                fill="#14b8a6"
                fillOpacity={0.75}
                name="Ocupado"
              />
              <Area
                type="stepAfter"
                dataKey="FI"
                stackId="1"
                stroke="#e11d48"
                fill="#f43f5e"
                fillOpacity={0.65}
                name="F. Interna"
              />
              <Area
                type="stepAfter"
                dataKey="FE"
                stackId="1"
                stroke="#d97706"
                fill="#f59e0b"
                fillOpacity={0.65}
                name="F. Externa"
              />
              <Area
                type="stepAfter"
                dataKey="Libre"
                stackId="1"
                stroke="#0284c7"
                fill="#38bdf8"
                fillOpacity={0.35}
                name="Libre"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};
