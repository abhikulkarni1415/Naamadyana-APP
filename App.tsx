import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';

import { LanguageProvider } from './src/context/LanguageContext';
import { AuthProvider } from './src/context/AuthContext';
import { JapProvider } from './src/context/JapContext';
import { AppNavigator } from './src/navigation/AppNavigator';

import { registerRootComponent } from 'expo';

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <JapProvider>
            <NavigationContainer>
              <StatusBar style="light" backgroundColor="#D84315" />
              <AppNavigator />
            </NavigationContainer>
          </JapProvider>
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

registerRootComponent(App);
