import { useEffect, EffectCallback } from 'react';

const useScreenChangeCleanupEffect = (callbackEffect: EffectCallback) => {
  useEffect(() => {
    const cleanup = callbackEffect();

    return () => {
      if (cleanup instanceof Function) {
        cleanup();
      }
    };
  }, [callbackEffect]);
};

export default useScreenChangeCleanupEffect;
