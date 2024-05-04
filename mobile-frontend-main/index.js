import { registerRootComponent } from 'expo';
import { AppRegistry, Platform } from 'react-native';

import App from './App';

if (Platform.OS === 'android') {
  registerRootComponent(App);
} else {
  AppRegistry.registerComponent('main', () => App);
}
