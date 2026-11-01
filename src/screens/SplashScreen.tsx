import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../navigation/AppNavigator';
import { useLanguage } from '../context/LanguageContext';
import { Button } from '../components/ui/Button';
import { Activity, Languages, HeartPulse } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { withTiming, withSpring, useSharedValue, useAnimatedStyle } from 'react-native-reanimated';

type SplashScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Splash'>;

interface Props {
  navigation: SplashScreenNavigationProp;
}

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { language, toggleLanguage, t } = useLanguage();

  const logoScale = useSharedValue(0.5);
  const logoOpacity = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(30);

  useEffect(() => {
    logoScale.value = withSpring(1, { damping: 12, stiffness: 120 });
    logoOpacity.value = withTiming(1, { duration: 600 });
    setTimeout(() => {
      contentOpacity.value = withTiming(1, { duration: 500 });
      contentTranslateY.value = withSpring(0, { damping: 15, stiffness: 100 });
    }, 300);
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  const handleNavigate = (screen: 'Login' | 'Register') => {
    logoScale.value = withSpring(1.1, { damping: 10, stiffness: 100 });
    logoOpacity.value = withTiming(0, { duration: 200 });
    contentOpacity.value = withTiming(0, { duration: 200 });
    setTimeout(() => navigation.navigate(screen), 300);
  };

  return (
    <LinearGradient
      colors={['#ecfdf5', '#d1fae5', '#ffffff']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      className="flex-1"
    >
      <SafeAreaView className="flex-1 justify-between px-6 py-10">
        <Animated.View style={contentAnimatedStyle} className="flex-row justify-end">
          <Button
            title={language === 'en' ? 'اردو' : 'English'}
            onPress={toggleLanguage}
            variant="outline"
            fullWidth={false}
            size="sm"
            icon={<Languages size={16} color="#10b981" />}
            accessibilityLabel={language === 'en' ? 'Switch to Urdu' : 'Switch to English'}
          />
        </Animated.View>

        <View className="items-center justify-center flex-1">
          <Animated.View style={logoAnimatedStyle} className="w-24 h-24 rounded-[28px] bg-primary-500 items-center justify-center mb-6 shadow-lg shadow-primary-500/30">
            <Activity size={48} color="#ffffff" />
          </Animated.View>
          <Animated.View style={contentAnimatedStyle} className="px-4 items-center">
            <Text className="text-4xl font-black text-gray-800 dark:text-gray-100 text-center tracking-tight">
              SehatSathi
            </Text>
            <Text className="text-base font-bold text-primary-600 dark:text-primary-400 text-center mt-0.5">
              AI Health Companion
            </Text>
            <Text className="text-sm text-gray-500 dark:text-gray-400 text-center mt-4 leading-5 max-w-[260px]">
              {t('tagline')}
            </Text>
          </Animated.View>
        </View>

        <Animated.View style={contentAnimatedStyle} className="w-full space-y-3 mb-4">
          <Button
            title={t('login')}
            onPress={() => handleNavigate('Login')}
            variant="primary"
            size="lg"
            icon={<HeartPulse size={20} color="#ffffff" />}
            accessibilityLabel={t('login')}
          />
          <Button
            title={t('register')}
            onPress={() => handleNavigate('Register')}
            variant="outline"
            size="lg"
            icon={<HeartPulse size={20} color="#10b981" />}
            accessibilityLabel={t('register')}
          />
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default SplashScreen;
