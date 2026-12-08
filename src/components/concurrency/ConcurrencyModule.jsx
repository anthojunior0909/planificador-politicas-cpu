import { SCENARIOS } from '../../hooks/useConcurrency.js';
import { ConcurrencyHeader } from './ConcurrencyHeader.jsx';
import { ConcurrencyControls } from './ConcurrencyControls.jsx';
import { ConcurrencyLogConsole } from './ConcurrencyLogConsole.jsx';
import { MemorySpaceViewer } from './MemorySpaceViewer.jsx';
import { ProducerConsumerView } from './ProducerConsumerView.jsx';
import { ReadersWritersView } from './ReadersWritersView.jsx';
import { PhilosophersView } from './PhilosophersView.jsx';
import { SleepingBarberView } from './SleepingBarberView.jsx';
import { CigaretteSmokersView } from './CigaretteSmokersView.jsx';

export const ConcurrencyModule = ({ concurrencyHook }) => {
  const {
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
    toggleSync,
  } = concurrencyHook;

  return (
    <div className="space-y-5">
      <ConcurrencyHeader
        selectedScenario={selectedScenario}
        onScenarioChange={changeScenario}
        syncEnabled={syncEnabled}
        onToggleSync={toggleSync}
      />

      <ConcurrencyControls
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onStep={handleStep}
        onReset={handleReset}
        speed={speed}
        onSpeedChange={setSpeed}
      />

      {selectedScenario === SCENARIOS.PRODUCER_CONSUMER && (
        <ProducerConsumerView
          simulationState={simulationState}
          onProduce={(pId) => simulation.produceItem(pId, syncEnabled)}
          onConsume={(cId) => simulation.consumeItem(cId, syncEnabled)}
          onDurationChange={(pSec, cSec) => simulation.setDurations(pSec, cSec)}
        />
      )}

      {selectedScenario === SCENARIOS.READERS_WRITERS && (
        <ReadersWritersView
          simulationState={simulationState}
          onRead={(rId) => simulation.startRead(rId, syncEnabled)}
          onWrite={(wId, customText) => simulation.startWrite(wId, customText, syncEnabled)}
          onDurationChange={(rSec, wSec) => simulation.setDurations(rSec, wSec)}
        />
      )}

      {selectedScenario === SCENARIOS.DINING_PHILOSOPHERS && (
        <PhilosophersView
          simulationState={simulationState}
          onEat={(idx) => simulation.takeChopsticks(idx, syncEnabled)}
          onForceDeadlock={() => simulation.forceDeadlock()}
          onReset={handleReset}
          onDurationChange={(sec) => simulation.setEatDuration(sec)}
        />
      )}

      {selectedScenario === SCENARIOS.SLEEPING_BARBER && (
        <SleepingBarberView
          simulationState={simulationState}
          onCustomerArrive={() => simulation.customerArrives(syncEnabled)}
          onDurationChange={(sec) => simulation.setCutDuration(sec)}
        />
      )}

      {selectedScenario === SCENARIOS.CIGARETTE_SMOKERS && (
        <CigaretteSmokersView
          simulationState={simulationState}
          onAgentAction={() => simulation.agentPlacesIngredients(syncEnabled)}
          onSmokerAction={(idx) => simulation.smokerSmokes(idx, syncEnabled)}
          onDurationChange={(sec) => simulation.setSmokeDuration(sec)}
        />
      )}

      <ConcurrencyLogConsole logs={simulationState?.logs} />

      <MemorySpaceViewer threads={simulationState?.threads} />
    </div>
  );
};
