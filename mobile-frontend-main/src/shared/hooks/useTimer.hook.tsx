import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Text } from 'react-native';

// TODO: Maybe refactor to use date instead of decreasing by 1
const useTimer = () => {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [timer, setTimer] = useState<NodeJS.Timer | null>(null);

  const hasTimerFinished = useMemo(() => timeLeft === 0, [timeLeft]);

  const startTimer = useCallback(
    (duration: number) => {
      if (duration === 0) {
        return;
      }

      setTimeLeft(duration);
      setTimer(
        setInterval(() => {
          setTimeLeft((time) => time - 1);
        }, 1000)
      );
    },
    [setTimeLeft, setTimer]
  );

  useEffect(() => {
    if (timer && hasTimerFinished) {
      clearInterval(timer);
    }

    return () => {
      if (timer) {
        clearInterval(timer);
      }
    };
  }, [hasTimerFinished, timer]);

  const displayTime = useCallback(() => {
    const seconds = Math.floor(timeLeft % 60);
    const minutes = Math.floor((timeLeft / 60) % 60);

    const secondsToDisplay = seconds.toString().padStart(2, '0');
    const minutedToDisplay = minutes.toString().padStart(2, '0');

    return `${minutedToDisplay}:${secondsToDisplay}`;
  }, [timeLeft]);

  const Timer = useCallback(() => <Text>{displayTime()}</Text>, [displayTime]);

  return {
    Timer,
    startTimer,
    hasTimerFinished,
    displayTime,
  };
};

export default useTimer;
