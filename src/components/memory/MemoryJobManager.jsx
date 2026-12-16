import { useState, useId } from 'react';
import {
  PlusCircle,
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Trash2,
  List,
} from 'lucide-react';
import { parseMemoryJobsFile } from '../../parsers/memoryFileParser.js';
import { generateColor } from '../../utils/colorGenerator.js';

export const MemoryJobManager = ({
  jobs,
  onAddJob,
  onBulkLoadJobs,
  onDeleteJob,
  onClearJobs,
}) => {
  const [inputMode, setInputMode] = useState('manual'); // 'manual' | 'file'
  const [id, setId] = useState('');
  const [memory, setMemory] = useState('');
  const [duration, setDuration] = useState('');
  const [arrival, setArrival] = useState('0');
  const [priority, setPriority] = useState('1');
  const [formError, setFormError] = useState(null);

  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState(null);
  const [fileError, setFileError] = useState(null);

  const idField = useId();
  const memField = useId();
  const durField = useId();
  const arrField = useId();
  const prioField = useId();
  const fileInputId = useId();
  const tableHeadingId = useId();

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError(null);

    const normalizedId = id.trim().toUpperCase();
    const parsedMem = parseFloat(memory);
    const parsedDur = parseFloat(duration);
    const parsedArr = parseFloat(arrival);
    const parsedPrio = parseInt(priority, 10);

    if (!normalizedId || Number.isNaN(parsedMem) || parsedMem <= 0 || Number.isNaN(parsedDur) || parsedDur <= 0) {
      setFormError('Completa ID, Memoria (> 0) y Estancia (> 0).');
      return;
    }

    if (jobs.some((j) => j.id === normalizedId)) {
      setFormError(`El trabajo "${normalizedId}" ya existe en la lista.`);
      return;
    }

    onAddJob({
      id: normalizedId,
      memory: parsedMem,
      duration: parsedDur,
      arrival: Number.isNaN(parsedArr) || parsedArr < 0 ? 0 : parsedArr,
      priority: Number.isNaN(parsedPrio) || parsedPrio < 1 ? 1 : parsedPrio,
      color: generateColor(jobs.length),
    });

    setId('');
    setMemory('');
    setDuration('');
    setArrival('0');
    setPriority('1');
  };

  const handleFile = (file) => {
    if (!file) return;
    setFileError(null);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = parseMemoryJobsFile(ev.target.result);
        setFileName(`${file.name} (${parsed.length} trabajos)`);
        onBulkLoadJobs(parsed);
      } catch (err) {
        setFileError(err.message || 'Error al leer el archivo.');
        setFileName(null);
      }
    };
    reader.readAsText(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave' || e.type === 'drop') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Tarjeta Unificada con Mini-Pestañas: Manual | Archivo .txt/.csv */}
      <section className="os-card p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 os-subtle p-1 rounded-xl w-full">
            <button
              type="button"
              onClick={() => setInputMode('manual')}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                inputMode === 'manual'
                  ? 'os-card text-teal-600 dark:text-teal-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" /> Manual
            </button>
            <button
              type="button"
              onClick={() => setInputMode('file')}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                inputMode === 'file'
                  ? 'os-card text-teal-600 dark:text-teal-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> Archivo .txt / .csv
            </button>
          </div>
        </div>

        {inputMode === 'manual' ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor={idField} className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  ID
                </label>
                <input
                  id={idField}
                  type="text"
                  placeholder="P7"
                  value={id}
                  onChange={(e) => {
                    setId(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="w-full px-2.5 py-1.5 os-subtle rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>

              <div>
                <label htmlFor={memField} className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Mem (K)
                </label>
                <input
                  id={memField}
                  type="number"
                  min="1"
                  step="any"
                  placeholder="6"
                  value={memory}
                  onChange={(e) => setMemory(e.target.value)}
                  className="w-full px-2.5 py-1.5 os-subtle rounded-lg text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>

              <div>
                <label htmlFor={durField} className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Estancia
                </label>
                <input
                  id={durField}
                  type="number"
                  min="0.1"
                  step="any"
                  placeholder="0.4"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-2.5 py-1.5 os-subtle rounded-lg text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>

              <div>
                <label htmlFor={arrField} className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Llegada
                </label>
                <input
                  id={arrField}
                  type="number"
                  min="0"
                  step="any"
                  value={arrival}
                  onChange={(e) => setArrival(e.target.value)}
                  className="w-full px-2.5 py-1.5 os-subtle rounded-lg text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label htmlFor={prioField} className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Prioridad
                </label>
                <input
                  id={prioField}
                  type="number"
                  min="1"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-2.5 py-1.5 os-subtle rounded-lg text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-1.5 px-2.5 rounded-lg text-xs transition-colors flex justify-center items-center gap-1 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> Agregar
                </button>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 p-2 rounded-lg border border-rose-200 dark:border-rose-800/60"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
          </form>
        ) : (
          <div className="space-y-2.5">
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${
                dragActive
                  ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/30'
                  : 'border-slate-300 dark:border-slate-700 hover:border-teal-400 os-subtle'
              }`}
            >
              <input
                type="file"
                accept=".txt,.csv"
                id={fileInputId}
                className="sr-only"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <label htmlFor={fileInputId} className="cursor-pointer flex flex-col items-center w-full">
                <FileText className="w-6 h-6 text-slate-400 mb-1.5" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Arrastra tu archivo o{' '}
                  <span className="text-teal-600 dark:text-teal-400 underline">examina</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  ID, Memoria (K), Estancia [, Llegada, Prioridad]
                </span>
              </label>
            </div>

            {fileName && (
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800/60">
                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Cargado: <strong>{fileName}</strong>
                </span>
              </div>
            )}

            {fileError && (
              <div
                role="alert"
                className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 p-2 rounded-lg border border-rose-200 dark:border-rose-800/60"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{fileError}</span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Tabla compacta de Trabajos */}
      {jobs.length > 0 && (
        <section className="os-card p-4 space-y-3">
          <div className="flex justify-between items-center gap-2">
            <h3
              id={tableHeadingId}
              className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5"
            >
              <List className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              Trabajos en Cola ({jobs.length})
            </h3>
            <button
              type="button"
              onClick={onClearJobs}
              className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Trash2 className="w-3 h-3" /> Limpiar
            </button>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby={tableHeadingId}
            className="os-table-region max-h-52 rounded-xl border border-slate-200 dark:border-slate-700/70 os-scrollbar"
          >
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-semibold">
                <tr>
                  <th scope="col" className="p-2 border-b border-slate-200 dark:border-slate-700">ID</th>
                  <th scope="col" className="p-2 border-b border-slate-200 dark:border-slate-700">Mem</th>
                  <th scope="col" className="p-2 border-b border-slate-200 dark:border-slate-700">Est.</th>
                  <th scope="col" className="p-2 border-b border-slate-200 dark:border-slate-700">Lleg.</th>
                  <th scope="col" className="p-2 text-center border-b border-slate-200 dark:border-slate-700"></th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {jobs.map((job) => (
                  <tr
                    key={job.id}
                    className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <th scope="row" className="p-2 font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: job.color }}
                      />
                      {job.id}
                    </th>
                    <td className="p-2 text-slate-700 dark:text-slate-300">{job.memory}K</td>
                    <td className="p-2 text-slate-700 dark:text-slate-300">{job.duration}s</td>
                    <td className="p-2 text-slate-500 dark:text-slate-400">{job.arrival}s</td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteJob(job.id)}
                        aria-label={`Eliminar trabajo ${job.id}`}
                        className="text-slate-400 hover:text-rose-600 p-0.5 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
