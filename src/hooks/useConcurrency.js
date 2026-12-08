import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { ProducerConsumerSimulation } from '../concurrency/scenarios/producerConsumer.js';
import { ReadersWritersSimulation } from '../concurrency/scenarios/readersWriters.js';
import { DiningPhilosophersSimulation } from '../concurrency/scenarios/diningPhilosophers.js';
import { SleepingBarberSimulation } from '../concurrency/scenarios/sleepingBarber.js';
import { CigaretteSmokersSimulation } from '../concurrency/scenarios/cigaretteSmokers.js';

export const SCENARIOS = {
  PRODUCER_CONSUMER: 'PRODUCER_CONSUMER',
  READERS_WRITERS: 'READERS_WRITERS',
  DINING_PHILOSOPHERS: 'DINING_PHILOSOPHERS',
  SLEEPING_BARBER: 'SLEEPING_BARBER',
  CIGARETTE_SMOKERS: 'CIGARETTE_SMOKERS',
};

export function createSimulationForScenario(scenario) {
  switch (scenario) {
    case SCENARIOS.PRODUCER_CONSUMER:
      return new ProducerConsumerSimulation();
    case SCENARIOS.READERS_WRITERS:
      return new ReadersWritersSimulation();
    case SCENARIOS.DINING_PHILOSOPHERS:
      return new DiningPhilosophersSimulation();
    case SCENARIOS.SLEEPING_BARBER:
      return new SleepingBarberSimulation();
    case SCENARIOS.CIGARETTE_SMOKERS:
      return new CigaretteSmokersSimulation();
    default:
      return new ProducerConsumerSimulation();
  }
}

export const useConcurrency = () => {
  const [selectedScenario, setSelectedScenario] = useState(SCENARIOS.PRODUCER_CONSUMER);
  const [simulation, setSimulation] = useState(() =>
    createSimulationForScenario(SCENARIOS.PRODUCER_CONSUMER)
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1100);
  const [syncEnabled, setSyncEnabled] = useState(true);

  const simulationState = useSyncExternalStore(
    simulation.subscribe,
    simulation.getSnapshot,
    simulation.getSnapshot
  );

  // Garantiza limpieza total de temporizadores al cambiar de escenario o desmontar
  useEffect(() => {
    return () => {
      simulation.dispose();
    };
  }, [simulation]);

  const handleStep = useCallback(() => {
    simulation.stepAuto(syncEnabled);
  }, [simulation, syncEnabled]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      simulation.stepAuto(syncEnabled);
    }, speed);
    return () => clearInterval(timer);
  }, [isPlaying, speed, simulation, syncEnabled]);

  const handlePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    simulation.reset();
  }, [simulation]);

  const changeScenario = useCallback((newScenario) => {
    setIsPlaying(false);
    setSelectedScenario(newScenario);
    setSimulation(createSimulationForScenario(newScenario));
  }, []);

  const toggleSync = useCallback(() => {
    setSyncEnabled((prev) => !prev);
  }, []);

  return {
    selectedScenario,
    changeScenario,
    simulation,
    simulationState,
    isPlaying,
    handlePlayPause,
    handleStep,
    handleReset,
    speed,
    setSpeed,
    syncEnabled,
    setSyncEnabled,
    toggleSync,
  };
};
