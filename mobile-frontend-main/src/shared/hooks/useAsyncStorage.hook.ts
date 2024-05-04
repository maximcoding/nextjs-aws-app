import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const useAsyncStorage = <T>(key: string) => {
  const [value, setValue] = useState<T | null>(null);
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetch = async () => {
    try {
      const storedValue = await AsyncStorage.getItem(key);

      setValue(storedValue !== null ? JSON.parse(storedValue) : null);
      setIsError(false);
      setIsLoading(false);
    } catch (err) {
      setIsError(true);

      console.error(
        `Error when fetching data "${key}" from AsyncStorage:`,
        err
      );
    }
  };

  const setItem = async (data: T | ((prevData: T | null) => T)) => {
    try {
      let item = data;
      if (typeof data === 'function') {
        item = (data as (prevData: T | null) => T)(value);
      }

      const valueToStore = JSON.stringify(item);
      await AsyncStorage.setItem(key, valueToStore);

      setValue(item);
      setIsError(false);
    } catch (err) {
      setIsError(true);

      console.error(`Error when setting "${key}" in AsyncStorage:`, err);
    }
  };

  const clearStorage = async () => {
    try {
      await AsyncStorage.removeItem(key);

      setValue(null);
      setIsError(false);
    } catch (err) {
      setIsError(true);

      console.error(`Error when removing "${key}" from AsyncStorage:`, err);
    }
  };

  useEffect(() => {
    fetch();
    // sice the value is going to be change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { value, isError, setItem, clearStorage, isLoading };
};

export default useAsyncStorage;
