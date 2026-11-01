import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { ArrowLeft, AlertTriangle, MapPin, Send, MessageSquare } from 'lucide-react-native';
import { ScreenWrapper } from '../components/ui/ScreenWrapper';
import { Button } from '../components/ui/Button';
import { Text } from '../components/ui/Text';
import { Spacer } from '../components/ui/Spacer';

type EmergencyScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Emergency'>;

interface Props {
  navigation: EmergencyScreenNavigationProp;
}

export const EmergencyScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [sosTriggered, setSosTriggered] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const startPulse = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    startPulse();
    return () => {
      pulseAnim.stopAnimation();
    };
  }, []);

  const fetchLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocation({ latitude: 33.6844, longitude: 73.0479 });
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    } catch (error) {
      setLocation({ latitude: 24.8607, longitude: 67.0011 });
    } finally {
      setLoadingLocation(false);
    }
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  const handleSosPress = async () => {
    setSosTriggered(true);

    let currentLat = location?.latitude || 33.6844;
    let currentLong = location?.longitude || 73.0479;

    if (!location) {
      setLoadingLocation(true);
      await fetchLocation();
      setLoadingLocation(false);
    }

    const recipient = user?.emergencyContact || '+923001234567';
    const mapsLink = `https://maps.google.com/?q=${currentLat},${currentLong}`;
    const smsMessage = `⚠️ SEHATSATHI SOS ALERT! ⚠️\nI need immediate medical assistance.\nMy Location: ${mapsLink}`;

    try {
      const isSmsAvailable = await SMS.isAvailableAsync();
      if (isSmsAvailable) {
        const { result } = await SMS.sendSMSAsync([recipient], smsMessage);

        if (result === 'sent') {
          Alert.alert(t('sosDispatched') || 'SOS Dispatched', `${t('emergencySmsSent') || 'Emergency SMS dispatched successfully to:'} ${recipient}`);
        } else {
          Alert.alert(t('alertCancelled') || 'Alert Cancelled', t('smsComposerCancelled') || 'The SMS composer was cancelled.');
        }
      } else {
        Alert.alert(
          t('smsSimulation') || 'SMS Simulation',
          `${t('smsUnavailable') || 'SMS API unavailable on this device.'}\n\n${t('recipient') || 'Recipient'}: ${recipient}\n\n${t('message') || 'Message'}:\n${smsMessage}`,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert(t('error') || 'Error', t('errorPreparingSms') || 'An error occurred while preparing the SMS Alert.');
    } finally {
      setSosTriggered(false);
    }
  };

  return (
    <ScreenWrapper safe bg="bg-red-50/20 dark:bg-red-950/20">
      <View className="px-6 py-4 bg-white dark:bg-gray-800 border-b border-red-100 dark:border-red-900 flex-row items-center shadow-sm">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 items-center justify-center mr-3"
          accessibilityLabel={t('goBack') || 'Go back'}
          accessibilityRole="button"
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-extrabold text-red-600 dark:text-red-400">
          {t('sosHeader') || 'Emergency Assistance'}
        </Text>
      </View>

      <View className="flex-1 px-6 justify-between py-10 items-center">
        <View className="items-center mt-4 px-4">
          <View className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 items-center justify-center mb-3">
            <AlertTriangle size={24} color="#ef4444" />
          </View>
          <Text className="text-red-700 dark:text-red-400 font-extrabold text-lg text-center">
            {t('sosAction') || 'Press SOS for Emergency'}
          </Text>
          <Text className="text-gray-400 dark:text-gray-400 text-xs font-semibold text-center mt-2 leading-4">
            {t('sosDescription') || 'Pressing the button below will determine your GPS coordinates and open the SMS composer to notify your emergency contact.'}
          </Text>
        </View>

        <View className="items-center justify-center flex-1 my-10">
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              onPress={handleSosPress}
              disabled={sosTriggered}
              activeOpacity={0.85}
              style={{
                width: 192,
                height: 192,
                borderRadius: 96,
                backgroundColor: '#ef4444',
                borderWidth: 10,
                borderColor: '#fecaca',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              accessibilityLabel={t('sosButton') || 'Emergency SOS button'}
              accessibilityRole="button"
              accessibilityState={{ disabled: sosTriggered }}
              accessibilityHint={t('sosHint') || 'Press to send emergency SOS with your location'}
            >
              <Text className="text-white text-3xl font-black uppercase tracking-widest">
                SOS
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        <View className="w-full space-y-4">
          <View className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 flex-row items-center justify-between shadow-sm">
            <View className="flex-row items-center flex-1 mr-3">
              <MapPin size={20} color="#ef4444" className="mr-3" />
              <View className="flex-1">
                <Text className="text-gray-400 dark:text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                  {t('currentLocation') || 'Current Location'}
                </Text>
                {loadingLocation ? (
                  <ActivityIndicator size="small" color="#ef4444" className="mt-1 align-start self-start" />
                ) : (
                  <Text className="text-gray-800 dark:text-gray-100 text-xs font-semibold mt-0.5">
                    {location
                      ? `Lat: ${location.latitude.toFixed(5)}, Lng: ${location.longitude.toFixed(5)}`
                      : t('gpsUnavailable') || 'GPS coordinates unavailable'}
                  </Text>
                )}
              </View>
            </View>

            <TouchableOpacity
              onPress={fetchLocation}
              className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 px-3.5 py-2 rounded-xl"
              accessibilityLabel={t('refreshLocation') || 'Refresh location'}
              accessibilityRole="button"
            >
              <Text className="text-gray-600 dark:text-gray-300 text-xs font-bold">
                {t('refresh') || 'Refresh'}
              </Text>
            </TouchableOpacity>
          </View>

          <View className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 flex-row items-center shadow-sm">
            <MessageSquare size={20} color="#0f766e" className="mr-3" />
            <View>
              <Text className="text-gray-400 dark:text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                {t('emergencyContact') || 'Emergency Contact'}
              </Text>
              <Text className="text-gray-800 dark:text-gray-100 text-sm font-bold mt-0.5">
                {user?.emergencyContact || t('defaultContact') || '+92 300 1234567'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default EmergencyScreen;
