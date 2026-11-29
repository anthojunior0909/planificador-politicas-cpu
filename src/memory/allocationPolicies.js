export const ALLOCATION_POLICIES = {
  FIRST_FIT: 'FIRST_FIT',
  BEST_FIT: 'BEST_FIT',
  WORST_FIT: 'WORST_FIT',
};

export const ALLOCATION_POLICY_LABELS = {
  FIRST_FIT: 'Primer Ajuste (First Fit)',
  BEST_FIT: 'Mejor Ajuste (Best Fit)',
  WORST_FIT: 'Peor Ajuste (Worst Fit)',
};

/**
 * Selecciona el índice del bloque/partición candidato que cumple size >= requiredMemory
 * según la política de asignación indicada.
 *
 * @param {Array<{ index: number, size: number }>} candidates
 * @param {number} requiredMemory
 * @param {string} policy
 * @returns {number} índice elegido o -1 si ninguno cabe
 */
export function selectCandidateIndex(candidates, requiredMemory, policy = ALLOCATION_POLICIES.FIRST_FIT) {
  const eligible = candidates.filter((c) => c.size >= requiredMemory);
  if (eligible.length === 0) return -1;

  if (policy === ALLOCATION_POLICIES.BEST_FIT) {
    let best = eligible[0];
    for (let i = 1; i < eligible.length; i++) {
      if (eligible[i].size < best.size) {
        best = eligible[i];
      }
    }
    return best.index;
  }

  if (policy === ALLOCATION_POLICIES.WORST_FIT) {
    let worst = eligible[0];
    for (let i = 1; i < eligible.length; i++) {
      if (eligible[i].size > worst.size) {
        worst = eligible[i];
      }
    }
    return worst.index;
  }

  // FIRST_FIT por defecto
  return eligible[0].index;
}
