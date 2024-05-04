import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
  useFocusEffect: jest.fn(),
}));

jest.mock('react-native-appsflyer', () => ({
  initSdk: jest.fn(),
  logEvent: jest.fn(),
  stop: jest.fn(),
  setCustomerUserId: jest.fn(),
}));

jest.mock('./src/shared/context/TranslationContext', () => ({
  TranslationProvider: () => null,
  useTranslation: () => ({
    translate: (translationId) => translationId,
  }),
}));

jest.mock('./src/utils/authenticator');
jest.mock('./src/utils/authenticationEvents');
jest.mock('./src/shared/hooks/useCustomBackButton.hook');

global.window = {};
global.window = global;
