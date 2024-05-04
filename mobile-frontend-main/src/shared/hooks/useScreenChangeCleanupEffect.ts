import { useFocusEffect } from '@react-navigation/native';
import { EffectCallback } from 'react';

const useScreenChangeCleanupEffect = (callbackEffect: EffectCallback) => {
  useFocusEffect(callbackEffect);
};

export default useScreenChangeCleanupEffect;
