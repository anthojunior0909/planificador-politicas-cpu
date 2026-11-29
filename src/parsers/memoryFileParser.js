import { generateColor } from '../utils/colorGenerator.js';

function parseNumericToken(token) {
  if (typeof token !== 'string') return NaN;
  const cleaned = token.trim().replace(/(kb|k|mb|m|s)$/i, '');
  return parseFloat(cleaned);
}

/**
 * Parsea un archivo .txt o .csv con trabajos de gestión de memoria.
 * Formatos soportados (delimitados por coma, punto y coma, espacios o tabulaciones):
 * - 3 columnas: ID, Memoria, Estancia
 * - 4 columnas: ID, Memoria, Estancia, Llegada
 * - 5 columnas: ID, Memoria, Estancia, Llegada, Prioridad
 * Soporta sufijos como "4k", "12K", "0.3s" e ignora cabeceras y comentarios (#).
 */
export function parseMemoryJobsFile(fileContent) {
  if (typeof fileContent !== 'string' || !fileContent.trim()) {
    throw new Error('El archivo está vacío.');
  }

  const lines = fileContent.split(/\r?\n/);
  const jobs = [];
  const seenIds = new Set();

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;

    const tokens = trimmed
      .split(/[,;\s]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    if (tokens.length < 3) return;

    const firstLower = tokens[0].toLowerCase();
    if (
      firstLower === 'id' ||
      firstLower === 'trabajo' ||
      firstLower === 'proceso' ||
      firstLower.startsWith('n°') ||
      firstLower === 'numero'
    ) {
      return;
    }

    const rawId = tokens[0].toUpperCase();
    const id = /^\d+$/.test(rawId) ? `P${rawId}` : rawId;
    const memory = parseNumericToken(tokens[1]);
    const duration = parseNumericToken(tokens[2]);
    const arrival = tokens.length >= 4 ? parseNumericToken(tokens[3]) : 0;
    const priority = tokens.length >= 5 ? parseInt(tokens[4], 10) : 1;

    if (
      !Number.isNaN(memory) &&
      !Number.isNaN(duration) &&
      memory > 0 &&
      duration > 0 &&
      !seenIds.has(id)
    ) {
      seenIds.add(id);
      jobs.push({
        id,
        memory,
        duration,
        arrival: !Number.isNaN(arrival) && arrival >= 0 ? arrival : 0,
        priority: !Number.isNaN(priority) && priority >= 1 ? priority : 1,
        color: generateColor(jobs.length),
      });
    }
  });

  if (jobs.length === 0) {
    throw new Error(
      'No se encontraron trabajos válidos. Usa el formato: ID, Memoria, Estancia [, Llegada, Prioridad].'
    );
  }

  return jobs;
}
