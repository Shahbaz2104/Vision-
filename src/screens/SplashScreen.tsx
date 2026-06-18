import React from 'react';
import { View, Text, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../navigation/AppNavigator';
import { useLanguage } from '../context/LanguageContext';
import { Button } from '../components/Button';
import { Activity, Languages } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

type SplashScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Splash'>;

interface Props {
  navigation: SplashScreenNavigationProp;
}

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <LinearGradient
      colors={['#f0fdf4', '#e0f2fe']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="flex-1"
    >
      <SafeAreaView className="flex-1 justify-between px-6 py-10">
        {/* Language Selector Top Right */}
        <Animated.View 
          entering={FadeInUp.delay(200).duration(800)}
          className="flex-row justify-end"
        >
          <Button
            title={language === 'en' ? 'اردو' : 'English'}
            onPress={toggleLanguage}
            variant="outline"
            className="w-32 py-2.5 rounded-full border-primary-600 bg-white/80"
            icon={<Languages size={18} color="#22c55e" />}
          />
        </Animated.View>

        {/* Center Logo & Tagline */}
        <View className="items-center justify-center flex-1">
          <Animated.View 
            entering={FadeInDown.delay(400).springify()}
            className="w-24 h-24 rounded-3xl bg-primary-500 items-center justify-center shadow-lg shadow-primary-500/30 mb-6"
          >
            <Activity size={52} color="#ffffff" />
          </Animated.View>
          
          <Animated.View entering={FadeInDown.delay(600).springify()}>
            <Text className="text-3xl font-extrabold text-gray-800 text-center tracking-tight">
              SehatSathi AI
            </Text>
            <Text className="text-xl font-bold text-primary-600 text-center mt-1">
              صحت ساتھی
            </Text>
            <Text className="text-sm font-medium text-gray-500 text-center mt-3 max-w-[280px]">
              {t('tagline')}
            </Text>
          </Animated.View>
        </View>

        {/* Bottom Actions */}
        <Animated.View 
          entering={FadeInDown.delay(800).springify()}
          className="w-full space-y-4"
        >
          <Button
            title={t('login')}
            onPress={() => navigation.navigate('Login')}
            variant="primary"
            className="mb-3"
          />
          <Button
            title={t('register')}
            onPress={() => navigation.navigate('Register')}
            variant="outline"
          />
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
};
export default SplashScreen;
