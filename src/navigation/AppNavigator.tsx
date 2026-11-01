import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { Loading } from '../components/Loading';

// Import Screens
import { SplashScreen } from '../screens/SplashScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { ScannerScreen } from '../screens/ScannerScreen';
import { ReminderScreen } from '../screens/ReminderScreen';
import { EmergencyScreen } from '../screens/EmergencyScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
};

export type AppStackParamList = {
  Dashboard: undefined;
  Chat: undefined;
  Scanner: undefined;
  Reminder: undefined;
  Emergency: undefined;
  Profile: undefined;
  Settings: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

// Static Auth Stack Configuration
const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
    <AuthStack.Screen name="Splash" component={SplashScreen} />
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

// Static Main App Stack Configuration
const MainAppNavigator = () => (
  <AppStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <AppStack.Screen name="Dashboard" component={DashboardScreen} />
    <AppStack.Screen name="Chat" component={ChatScreen} />
    <AppStack.Screen name="Scanner" component={ScannerScreen} />
    <AppStack.Screen name="Reminder" component={ReminderScreen} />
    <AppStack.Screen name="Emergency" component={EmergencyScreen} />
    <AppStack.Screen name="Profile" component={ProfileScreen} />
    <AppStack.Screen name="Settings" component={SettingsScreen} />
  </AppStack.Navigator>
);

export const AppNavigator: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading message="Authenticating..." />;
  }

  // Safely mount separate isolated trees based on session state
  return user ? <MainAppNavigator /> : <AuthNavigator />;
};

export default AppNavigator;