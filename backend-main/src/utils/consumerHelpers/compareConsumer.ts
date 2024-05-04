import _isEqual from 'lodash/isEqual';
import _isNil from 'lodash/isNil';
import _uniqBy from 'lodash/uniqBy';
import { Address, Consumer, CreateConsumerWithAddress } from './types';

const trimAddress = (address: Address | null): Address => {
  if (!address) {
    return {};
  }
  return Object.entries(address).reduce((acc, [key, value]) => {
    if (_isNil(value)) {
      return acc;
    }
    return { ...acc, [key]: value };
  }, {} as Address);
};

export const compareAddress = (
  address1: Address | null,
  address2: Address | null
): boolean => {
  const trimmedAddress1 = trimAddress(address1);

  const trimmedAddress2 = trimAddress(address2);

  return _isEqual(trimmedAddress1, trimmedAddress2);
};

const isAddressOrNull = (
  address: string | Address | null
): address is Address | null => {
  return typeof address !== 'string';
};

const isEqual = (
  value1: string | Address | null,
  value2: string | Address | null
): boolean => {
  if (isAddressOrNull(value1) && isAddressOrNull(value2)) {
    return compareAddress(value1, value2);
  }
  return _isEqual(value1, value2);
};

const checkValueDifference = (
  property: Extract<
    keyof Omit<Consumer, 'importData'>,
    keyof CreateConsumerWithAddress
  >,
  consumer: Consumer,
  consumerUpdate: CreateConsumerWithAddress
) => {
  const currentValue = consumer[property] || null;
  const newValue = consumerUpdate[property] || null;

  const isSettingNewValue = Boolean(!currentValue && newValue);

  const isRemovingPrevValue = Boolean(currentValue && !newValue);

  const isValueDifferent =
    isSettingNewValue || isRemovingPrevValue || (!currentValue && !newValue)
      ? false
      : !isEqual(currentValue, newValue);

  const isValueDirty = isSettingNewValue || isValueDifferent;

  const isPrevValueAlreadyInPastValues = Boolean(
    isValueDifferent &&
      consumer.pastValues?.find((pastValue) =>
        isEqual(pastValue[property] || null, currentValue)
      )
  );

  return {
    isValueDirty,
    isValueDifferent,
    isPrevValueAlreadyInPastValues,
  };
};

export const getValuesToUpdate = (
  properties: Array<Extract<keyof Consumer, keyof CreateConsumerWithAddress>>,
  consumer: Consumer,
  consumerUpdate: CreateConsumerWithAddress
) =>
  properties.reduce(
    (acc, property) => {
      if (property === 'importData') {
        const newImportData = _uniqBy(
          [
            ...(consumerUpdate.importData || []),
            ...(consumer.importData || []),
          ],
          ({ posType, remoteId }) => `${posType}_${remoteId}`
        ).slice(0, 10);

        const hasImportDataChanged = !_isEqual(
          consumer.importData,
          newImportData
        );
        return {
          toUpdate: {
            ...acc.toUpdate,
            ...(hasImportDataChanged ? { importData: newImportData } : {}),
          },
          pastValuesToUpdate: acc.pastValuesToUpdate,
        };
      }
      const { isValueDirty, isValueDifferent, isPrevValueAlreadyInPastValues } =
        checkValueDifference(property, consumer, consumerUpdate);

      const propertyNewValue = isValueDirty
        ? { [property]: consumerUpdate[property] }
        : {};

      const shouldUpdatePastValues =
        isValueDifferent && !isPrevValueAlreadyInPastValues;

      const pastValueToUpdate = shouldUpdatePastValues
        ? { [property]: consumer[property] }
        : {};

      return {
        toUpdate: { ...acc.toUpdate, ...propertyNewValue },
        pastValuesToUpdate: {
          ...acc.pastValuesToUpdate,
          ...pastValueToUpdate,
        },
      };
    },
    { toUpdate: {}, pastValuesToUpdate: {} }
  );
