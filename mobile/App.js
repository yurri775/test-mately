import React from 'react';
import { Provider } from 'react-redux';
import { StatusBar } from 'expo-status-bar';
import store from './src/redux/store';
import HomeScreen from './src/screens/HomeScreen';

/**
 * Composant racine de l'application
 * Configure le Provider Redux pour toute l'application
 */
export default function App() {
  return (
    <Provider store={store}>
      <HomeScreen />
      <StatusBar style="auto" />
    </Provider>
  );
}
