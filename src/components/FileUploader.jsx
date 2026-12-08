import { useState, useId } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { parseProcessFile } from '../parsers/fileParser.js';

export const FileUploader = ({ onProcessesLoaded, onLoadSample }) => {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState(null);
  const [error, setError] = useState(null);
  const inputId = useId();

  const handleFile = (file) => {
    if (!file) return;
    setError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const processes = parseProcessFile(text);
        setFileName(file.name);
        onProcessesLoaded(processes);
      } catch (err) {
        setError(err.message || 'Error al procesar el archivo.');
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
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="os-card p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Upload className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Carga Masiva (.txt / .csv)
        </h3>
        {onLoadSample && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setFileName('Ejemplo (5 procesos)');
              onLoadSample();
            }}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800/70 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Cargar Ejemplo
          </button>
        )}
      </div>

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors ${
          dragActive
            ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
            : 'border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 os-subtle'
        }`}
      >
        <input
          type="file"
          accept=".txt,.csv"
          id={inputId}
          className="sr-only"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <label htmlFor={inputId} className="cursor-pointer flex flex-col items-center w-full">
          <FileText className="w-8 h-8 text-slate-400 dark:text-slate-500 mb-2" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Arrastra tu archivo aquí o{' '}
            <span className="text-blue-600 dark:text-blue-400 underline">examina</span>
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Formato: ID, TLL, Servicio, Prioridad
          </span>
        </label>
      </div>

      {fileName && (
        <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span className="truncate">
            Cargado: <strong>{fileName}</strong>
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 p-2.5 rounded-xl border border-rose-200 dark:border-rose-800/60"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
