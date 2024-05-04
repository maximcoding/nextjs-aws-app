import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-hooks';

import useAsyncStorage from './useAsyncStorage.hook';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('useAsyncStorage hook', () => {
  describe('single property object', () => {
    const testKey = 'testKey';
    const testValue = { data: 'testData' };

    describe('success scenerios', () => {
      afterEach(() => {
        jest.clearAllMocks();
      });

      it('fetches from AsyncStorage on mount', async () => {
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
          JSON.stringify(testValue)
        );

        const { result, waitForNextUpdate } = renderHook(() =>
          useAsyncStorage(testKey)
        );

        await waitForNextUpdate();

        expect(AsyncStorage.getItem).toHaveBeenCalledWith(testKey);
        expect(result.current.value).toEqual(testValue);
        expect(result.current.isError).toBeFalsy();
      });

      it('should set value in AsyncStorage', async () => {
        const { result } = renderHook(() => useAsyncStorage(testKey));

        await act(() => result.current.setItem(testValue));

        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          testKey,
          JSON.stringify(testValue)
        );
        expect(result.current.value).toEqual(testValue);
        expect(result.current.isError).toBeFalsy();
      });

      it('should clear storage when clearStorage is invoke', async () => {
        const { result } = renderHook(() => useAsyncStorage(testKey));

        await act(() => result.current.clearStorage());

        expect(AsyncStorage.removeItem).toHaveBeenCalledWith(testKey);
        expect(result.current.value).toBeNull();
        expect(result.current.isError).toBeFalsy();
      });
    });

    describe('failing scenarios', () => {
      afterEach(() => {
        jest.clearAllMocks();
      });

      it('should handle AsyncStorage fetch error', async () => {
        const consoleLogSpy = jest.spyOn(console, 'error').mockImplementation();

        (AsyncStorage.getItem as jest.Mock).mockRejectedValue(
          new Error('AsyncStorage fetch error')
        );

        const { result, waitForNextUpdate } = renderHook(() =>
          useAsyncStorage(testKey)
        );

        await waitForNextUpdate();

        expect(consoleLogSpy).toHaveBeenCalledWith(
          'Error when fetching data "testKey" from AsyncStorage:',
          Error('AsyncStorage fetch error')
        );
        expect(AsyncStorage.getItem).toHaveBeenCalledWith(testKey);
        expect(result.current.value).toBeNull();
        expect(result.current.isError).toBeTruthy();

        consoleLogSpy.mockRestore();
      });

      it('should handle AsyncStorage setItem error', async () => {
        const consoleLogSpy = jest.spyOn(console, 'error').mockImplementation();
        (AsyncStorage.setItem as jest.Mock).mockRejectedValueOnce(
          new Error('AsyncStorage setItem error')
        );

        const { result } = renderHook(() => useAsyncStorage(testKey));

        await act(() => result.current.setItem(testValue));

        expect(consoleLogSpy).toHaveBeenCalledWith(
          'Error when setting "testKey" in AsyncStorage:',
          Error('AsyncStorage setItem error')
        );
        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          testKey,
          JSON.stringify(testValue)
        );
        expect(result.current.value).toBeNull();
        expect(result.current.isError).toBeTruthy();

        consoleLogSpy.mockRestore();
      });

      it('should handle on clearStorage AsyncStorage removeItem error', async () => {
        const consoleLogSpy = jest.spyOn(console, 'error').mockImplementation();
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(testValue);
        (AsyncStorage.removeItem as jest.Mock).mockRejectedValue(
          new Error('Could not remove item')
        );

        const { result } = renderHook(() => useAsyncStorage(testKey));

        await act(() => result.current.clearStorage());

        expect(consoleLogSpy).toHaveBeenCalledWith(
          'Error when removing "testKey" from AsyncStorage:',
          Error('Could not remove item')
        );
        expect(AsyncStorage.removeItem).toHaveBeenCalledWith(testKey);
        expect(result.current.value).toBeNull();
        expect(result.current.isError).toBeTruthy();

        consoleLogSpy.mockRestore();
      });
    });
  });
});
