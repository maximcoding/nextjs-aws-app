import {  useMemo } from 'react';
import { appLocalStorage } from '../utils/localStorage';

// TODO TBD usehoots-ts
const useLocalStorage = (key: string) => {
  const item = () =>
    useMemo(() => {
      return appLocalStorage.getItem(key);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [appLocalStorage, key]);

  const setItem = (value: any) => appLocalStorage.setItem(key, value);

  return [item, setItem];
};

export default useLocalStorage;
