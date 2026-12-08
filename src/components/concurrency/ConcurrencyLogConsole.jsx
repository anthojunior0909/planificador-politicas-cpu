import { Terminal } from 'lucide-react';

const LEVEL_STYLES = {
  info: 'text-slate-200',
  success: 'text-emerald-400',
  warning: 'text-amber-300',
  error: 'text-rose-400 font-semibold',
};

export const ConcurrencyLogConsole = ({
  logs = [],
  title = 'Consola de Eventos de Sincronización',
  emptyMessage = 'Usa los controles manuales o inicia el modo automático para observar la sincronización...',
}) => {
  return (
    <section className="os-card p-5 space-y-3" aria-label={title}>
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          {title}
        </h4>
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          {logs.length} evento{logs.length === 1 ? '' : 's'}
        </span>
      </div>

      <div
        role="log"
        aria-live="polite"
        className="rounded-xl p-3.5 h-40 overflow-y-auto space-y-1.5 font-mono text-xs os-scrollbar border border-slate-800"
        style={{ backgroundColor: 'var(--surface-console)' }}
      >
        {logs.length === 0 ? (
          <p className="text-slate-400 italic">{emptyMessage}</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex gap-2.5 leading-relaxed">
              <span className="text-slate-500 shrink-0 tabular-nums">[{log.time}]</span>
              <span className={LEVEL_STYLES[log.level] || LEVEL_STYLES.info}>{log.msg}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
