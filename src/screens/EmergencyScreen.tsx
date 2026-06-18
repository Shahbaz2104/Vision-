import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { shadow2xlRed } from '../utils/shadows';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { ArrowLeft, AlertTriangle, MapPin, Send, MessageSquare } from 'lucide-react-native';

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
  
  // Animation scale value for SOS button pulsing
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    // Pulse animation loop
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
  }, []);

  const fetchLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied. Using mock coordinates.');
        // Default mock location for Islamabad, Pakistan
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
      console.warn('Failed to retrieve device location, setting mock coordinates:', error);
      // Mock coordinates (Karachi, Pakistan)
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
    
    // Ensure location is loaded, otherwise load fallback
    let currentLat = location?.latitude || 33.6844;
    let currentLong = location?.longitude || 73.0479;

    if (!location) {
      setLoadingLocation(true);
      await fetchLocation();
      setLoadingLocation(false);
    }

    const recipient = user?.emergencyContact || '+923001234567'; // fallback contact
    const mapsLink = `https://maps.google.com/?q=${currentLat},${currentLong}`;
    const smsMessage = `⚠️ SEHATSATHI SOS ALERT! ⚠️\n` +
                       `I need immediate medical assistance.\n` +
                       `My Location: ${mapsLink}`;

    try {
      const isSmsAvailable = await SMS.isAvailableAsync();
      if (isSmsAvailable) {
        const { result } = await SMS.sendSMSAsync([recipient], smsMessage);
        
        if (result === 'sent') {
          Alert.alert('SOS Dispatched', `Emergency SMS dispatched successfully to: ${recipient}`);
        } else {
          Alert.alert('Alert Cancelled', 'The SMS composer was cancelled.');
        }
      } else {
        // Fallback for simulators or environments where SMS is unavailable
        Alert.alert(
          'SMS Simulation',
          `SMS API unavailable on this device.\n\n` +
          `Recipient: ${recipient}\n\n` +
          `Message:\n${smsMessage}`,
          [{ text: 'OK' }]
        );
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert('Error', 'An error occurred while preparing the SMS Alert.');
    } finally {
      setSosTriggered(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-red-50/20">
      {/* Header */}
      <View className="px-6 py-4 bg-white border-b border-red-100 flex-row items-center shadow-sm">
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 items-center justify-center mr-3"
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-extrabold text-red-600">
          {t('sosHeader')}
        </Text>
      </View>

      <View className="flex-1 px-6 justify-between py-10 items-center">
        {/* Warning Indicator */}
        <View className="items-center mt-4 px-4">
          <View className="w-12 h-12 rounded-full bg-red-100 items-center justify-center mb-3">
            <AlertTriangle size={24} color="#ef4444" />
          </View>
          <Text className="text-red-700 font-extrabold text-lg text-center">
            {t('sosAction')}
          </Text>
          <Text className="text-gray-400 text-xs font-semibold text-center mt-2 leading-4">
            Pressing the button below will determine your GPS coordinates and open the SMS composer to notify your emergency contact.
          </Text>
        </View>

        {/* SOS Button Visual */}
        <View className="items-center justify-center flex-1 my-10">
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              onPress={handleSosPress}
              disabled={sosTriggered}
              activeOpacity={0.85}
              style={[
                shadow2xlRed,
                {
                  width: 192,
                  height: 192,
                  borderRadius: 96,
                  backgroundColor: '#ef4444',
                  borderWidth: 10,
                  borderColor: '#fecaca',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
              ]}
            >
              <Text className="text-white text-3xl font-black uppercase tracking-widest">
                SOS
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Location / Status details */}
        <View className="w-full space-y-4">
          {/* Location Box */}
          <View className="bg-white p-4 rounded-2xl border border-gray-100 flex-row items-center justify-between shadow-sm">
            <View className="flex-row items-center flex-1 mr-3">
              <MapPin size={20} color="#ef4444" className="mr-3" />
              <View className="flex-1">
                <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                  {t('currentLocation')}
                </Text>
                {loadingLocation ? (
                  <ActivityIndicator size="small" color="#ef4444" className="mt-1 align-start self-start" />
                ) : (
                  <Text className="text-gray-800 text-xs font-semibold mt-0.5">
                    {location 
                      ? `Lat: ${location.latitude.toFixed(5)}, Lng: ${location.longitude.toFixed(5)}`
                      : t('gpsUnavailable')}
                  </Text>
                )}
              </View>
            </View>
            
            <TouchableOpacity 
              onPress={fetchLocation}
              className="bg-gray-50 border border-gray-200 px-3.5 py-2 rounded-xl"
            >
              <Text className="text-gray-600 text-xs font-bold">
                Refresh
              </Text>
            </TouchableOpacity>
          </View>

          {/* Emergency Contact detail */}
          <View className="bg-white p-4 rounded-2xl border border-gray-100 flex-row items-center shadow-sm">
            <MessageSquare size={20} color="#0f766e" className="mr-3" />
            <View>
              <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                Target Contact
              </Text>
              <Text className="text-gray-800 text-sm font-bold mt-0.5">
                {user?.emergencyContact || '+92 300 1234567'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};
export default EmergencyScreen;
