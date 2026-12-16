import { Cpu, HardDrive, Activity } from 'lucide-react';

function getUsageTone(pct) {
  if (pct >= 85) return { bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400' };
  if (pct >= 60) return { bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400' };
  return { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400' };
}

export const ResourceMonitorBar = ({
  title = 'Monitor de Recursos en Tiempo Real',
  cpu = null,
  memory = null,
  badges = [],
}) => {
  const cpuTone = cpu ? getUsageTone(cpu.percent) : null;
  const memTone = memory ? getUsageTone(memory.percent) : null;

  return (
    <section
      role="region"
      aria-label={title}
      className="os-card p-4 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          {title}
        </h3>

        {badges.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
            {badges.map((b) => (
              <span
                key={b.label}
                className="px-2.5 py-1 rounded-lg os-subtle text-slate-700 dark:text-slate-200"
              >
                <span className="text-slate-500 dark:text-slate-400 mr-1">{b.label}:</span>
                <strong>{b.value}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        className={`grid grid-cols-1 ${cpu && memory ? 'md:grid-cols-2' : ''} gap-4 font-mono tabular-nums`}
      >
        {cpu && (
          <div className="p-3.5 rounded-xl os-subtle space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-sans font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Uso de CPU
              </span>
              <span className={`text-sm font-bold ${cpuTone.text}`}>{cpu.percent}%</span>
            </div>

            <div
              role="progressbar"
              aria-label="Porcentaje de uso de CPU"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(cpu.percent)}
              className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
            >
              <div
                style={{ width: `${Math.min(100, Math.max(0, cpu.percent))}%` }}
                className={`h-full rounded-full transition-all duration-300 ${cpuTone.bar}`}
              />
            </div>

            {cpu.detail && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {cpu.detail}
              </p>
            )}
          </div>
        )}

        {memory && (
          <div className="p-3.5 rounded-xl os-subtle space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-sans font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <HardDrive className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                Uso de Memoria
              </span>
              <span className={`text-sm font-bold ${memTone.text}`}>{memory.percent}%</span>
            </div>

            <div
              role="progressbar"
              aria-label="Porcentaje de uso de memoria"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(memory.percent)}
              className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
            >
              <div
                style={{ width: `${Math.min(100, Math.max(0, memory.percent))}%` }}
                className={`h-full rounded-full transition-all duration-300 ${memTone.bar}`}
              />
            </div>

            {memory.detail && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {memory.detail}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
