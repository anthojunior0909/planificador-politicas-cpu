import { useState, useEffect, useCallback } from 'react';

export function useSimulation(maxSteps) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);

  const currentStep = maxSteps > 0 ? Math.min(step, maxSteps - 1) : 0;

  useEffect(() => {
    if (!isPlaying || maxSteps <= 0) return undefined;

    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxSteps - 1) {
          setIsPlaying(false);
          return maxSteps - 1;
        }
        return prev + 1;
      });
    }, speed);

    return () => clearInterval(timer);
  }, [isPlaying, maxSteps, speed]);

  const togglePlayPause = useCallback(() => {
    if (maxSteps > 0 && currentStep < maxSteps - 1) {
      setIsPlaying((prev) => !prev);
    }
  }, [maxSteps, currentStep]);

  const stepForward = useCallback(() => {
    setStep((prev) => (prev < maxSteps - 1 ? prev + 1 : prev));
  }, [maxSteps]);

  const skipToEnd = useCallback(() => {
    setIsPlaying(false);
    if (maxSteps > 0) setStep(maxSteps - 1);
  }, [maxSteps]);

  const resetSimulation = useCallback(() => {
    setIsPlaying(false);
    setStep(0);
  }, []);

  return {
    currentStep,
    isPlaying,
    speed,
    setSpeed,
    togglePlayPause,
    stepForward,
    skipToEnd,
    resetSimulation,
  };
}
