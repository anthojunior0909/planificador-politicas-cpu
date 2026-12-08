import { BaseSimulation } from '../BaseSimulation.js';
import { Semaphore } from '../Semaphore.js';

export class CigaretteSmokersSimulation extends BaseSimulation {
  constructor(onStateChange = null) {
    super(onStateChange);
    this.smokeDuration = 2500;
    this.smokersSem = {
      tobacco: new Semaphore(0, 'smoker_tobacco'),
      paper: new Semaphore(0, 'smoker_paper'),
      match: new Semaphore(0, 'smoker_match'),
    };
    this.agentSem = new Semaphore(1, 'agent');
    this._initState();
  }

  _initState() {
    this.smokersSem.tobacco.reset(0);
    this.smokersSem.paper.reset(0);
    this.smokersSem.match.reset(0);
    this.agentSem.reset(1);

    this.tableIngredients = [];
    this.agentState = 'READY';
    this.missingKey = null;
    this.roundsCompleted = 0;

    this.smokers = [
      {
        id: 'Fumador_Tabaco',
        key: 'tobacco',
        has: 'Tabaco',
        needs: ['Papel', 'Fósforos'],
        state: 'WAITING',
        smokedCount: 0,
      },
      {
        id: 'Fumador_Papel',
        key: 'paper',
        has: 'Papel',
        needs: ['Tabaco', 'Fósforos'],
        state: 'WAITING',
        smokedCount: 0,
      },
      {
        id: 'Fumador_Fósforos',
        key: 'match',
        has: 'Fósforos',
        needs: ['Tabaco', 'Papel'],
        state: 'WAITING',
        smokedCount: 0,
      },
    ];

    this.logs = [];
    this._snapshot = null;
  }

  reset() {
    this.clearTimers();
    this._initState();
    this.addLog('Simulación de Fumadores reiniciada. Agente listo.', 'info');
    this.emit();
  }

  setSmokeDuration(seconds) {
    if (Number.isFinite(seconds)) {
      this.smokeDuration = Math.max(0.5, seconds) * 1000;
    }
    this.emit();
  }

  agentPlacesIngredients(syncEnabled = true, forcedMissingKey = null) {
    if (syncEnabled) {
      // tryWait() evita corromper agentSem a valores negativos si el usuario hace clic repetidas veces
      if (!this.agentSem.tryWait()) {
        this.addLog(
          '[Agente] Esperando a que el fumador termine y señalice agentSem.',
          'warning'
        );
        this.emit();
        return false;
      }
    }

    this.agentState = 'WAITING_SMOKER';

    const options = ['tobacco', 'paper', 'match'];
    const missingIngredient =
      forcedMissingKey && options.includes(forcedMissingKey)
        ? forcedMissingKey
        : options[Math.floor(Math.random() * 3)];

    this.missingKey = missingIngredient;

    if (missingIngredient === 'tobacco') {
      this.tableIngredients = ['Papel', 'Fósforos'];
    } else if (missingIngredient === 'paper') {
      this.tableIngredients = ['Tabaco', 'Fósforos'];
    } else {
      this.tableIngredients = ['Tabaco', 'Papel'];
    }

    this.addLog(`[Agente] Colocó en la mesa: ${this.tableIngredients.join(' y ')}.`, 'info');

    if (syncEnabled) {
      this.smokersSem[missingIngredient].signal();
      this.emit();
    } else {
      this.addLog(
        '⚠️ Condición de Carrera: Sin semáforos, todos los fumadores disputan la mesa.',
        'error'
      );
      const winnerIndex = Math.floor(Math.random() * 3);
      this.smokerSmokes(winnerIndex, false);
    }

    return true;
  }

  smokerSmokes(smokerIndex, syncEnabled = true) {
    const s = this.smokers[smokerIndex];
    if (!s) return false;

    if (s.state === 'SMOKING') {
      this.addLog(`[${s.id}] Ya está fumando actualmente.`, 'warning');
      this.emit();
      return false;
    }

    if (syncEnabled) {
      if (!this.smokersSem[s.key].tryWait()) {
        this.addLog(
          `[${s.id}] Bloqueado: no están los ingredientes que necesita (${s.needs.join(' + ')}).`,
          'warning'
        );
        this.emit();
        return false;
      }
    } else if (this.tableIngredients.length === 0) {
      this.addLog(`[${s.id}] La mesa está vacía.`, 'warning');
      this.emit();
      return false;
    }

    const taken = [...this.tableIngredients];
    s.state = 'SMOKING';
    s.smokedCount++;
    this.tableIngredients = [];
    this.missingKey = null;

    this.addLog(
      `[${s.id}] Tomó ${taken.join(' y ')}. Armó su cigarrillo y está fumando (${(this.smokeDuration / 1000).toFixed(1)}s).`,
      'success'
    );
    this.emit();

    this.schedule(() => {
      s.state = 'WAITING';
      this.roundsCompleted++;
      this.addLog(`[${s.id}] Terminó de fumar y notificó al Agente.`, 'info');

      if (syncEnabled) {
        this.agentSem.signal();
        this.agentState = 'READY';
      } else {
        this.agentState = 'READY';
      }
      this.emit();
    }, this.smokeDuration);

    return true;
  }

  stepAuto(syncEnabled = true) {
    // Si hay ingredientes en la mesa, despertar al fumador correspondiente
    if (this.tableIngredients.length > 0 && this.missingKey) {
      const idx = this.smokers.findIndex((s) => s.key === this.missingKey);
      if (idx !== -1) {
        return this.smokerSmokes(idx, syncEnabled);
      }
    }
    // Si nadie está fumando y el agente puede colocar, colocar ingredientes
    if (!this.smokers.some((s) => s.state === 'SMOKING')) {
      return this.agentPlacesIngredients(syncEnabled);
    }
    return false;
  }

  getState() {
    const smokers = this.smokers.map((s) => ({ ...s, needs: [...s.needs] }));
    return {
      tableIngredients: [...this.tableIngredients],
      agentState: this.agentState,
      agentSemValue: this.agentSem.getValue(),
      smokersSemValues: {
        tobacco: this.smokersSem.tobacco.getValue(),
        paper: this.smokersSem.paper.getValue(),
        match: this.smokersSem.match.getValue(),
      },
      smokeDuration: this.smokeDuration / 1000,
      roundsCompleted: this.roundsCompleted,
      smokers,
      threads: [
        { id: 'Agente', state: this.agentState === 'READY' ? 'READY' : 'WAITING' },
        ...smokers.map((s) => ({ id: s.id, state: s.state })),
      ],
      logs: this.logs.map((l) => ({ ...l })),
    };
  }
}
