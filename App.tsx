import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from './src/context/AuthContext';
import { LanguageProvider } from './src/context/LanguageContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { ErrorBoundary } from './src/components/feedback/ErrorBoundary';
import { registerForPushNotifications } from './src/services/notificationService';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';

import './global.css';

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

function AppContent() {
  const { isDark } = useTheme();

  React.useEffect(() => {
    registerForPushNotifications();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View className={`flex-1 ${isDark ? 'dark' : ''}`}>
        <ErrorBoundary>
          <NavigationContainer>
            <SafeAreaProvider>
              <LanguageProvider>
                <AuthProvider>
                  <AppNavigator />
                  <StatusBar style={isDark ? 'light' : 'dark'} />
                </AuthProvider>
              </LanguageProvider>
            </SafeAreaProvider>
          </NavigationContainer>
        </ErrorBoundary>
      </View>
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
