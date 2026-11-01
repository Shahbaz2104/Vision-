import React, { useState } from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Spacer } from '../components/ui/Spacer';
import { ArrowLeft, User, Mail, Lock, Eye, EyeOff, HeartPulse } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay } from 'react-native-reanimated';

type RegisterScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

interface Props {
  navigation: RegisterScreenNavigationProp;
}

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { register } = useAuth();
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);

  const containerOpacity = useSharedValue(0);
  const containerTranslateY = useSharedValue(30);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
    transform: [{ translateY: containerTranslateY.value }],
  }));

  React.useEffect(() => {
    containerOpacity.value = withDelay(200, withTiming(1, { duration: 500 }));
    containerTranslateY.value = withDelay(200, withTiming(0, { duration: 500 }));
  }, []);

  const validate = () => {
    let isValid = true;
    setNameError('');
    setEmailError('');
    setPasswordError('');

    if (!name.trim()) {
      setNameError(t('nameRequired') || 'Name is required');
      isValid = false;
    } else if (name.trim().length < 3) {
      setNameError(t('nameMinLength') || 'Name must be at least 3 characters');
      isValid = false;
    }

    if (!email) {
      setEmailError(t('emailRequired') || 'Email is required');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError(t('emailInvalid') || 'Please enter a valid email');
      isValid = false;
    }

    if (!password) {
      setPasswordError(t('passwordRequired') || 'Password is required');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError(t('passwordMinLength') || 'Password must be at least 6 characters');
      isValid = false;
    }

    return isValid;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      await register(email, password, name);
      Alert.alert(
        t('registrationSuccessful') || 'Registration Successful',
        t('welcomeMessage') || 'Welcome to SehatSathi AI!'
      );
    } catch (error: any) {
      Alert.alert(t('registrationFailed') || 'Registration Failed', error?.message || t('checkDetails') || 'Check details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#ffffff', '#f0fdf4']}
      className="flex-1"
    >
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            className="px-6 py-6"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View style={containerAnimatedStyle}>
              <View className="flex-row items-center mb-4">
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 items-center justify-center mr-3"
                  accessibilityLabel={t('goBack') || 'Go back'}
                  accessibilityRole="button"
                >
                  <ArrowLeft size={20} color="#374151" />
                </TouchableOpacity>
              </View>

              <View className="mb-8">
                <Text className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">
                  {t('register') || 'Create Account'}
                </Text>
                <Text className="text-gray-500 dark:text-gray-300 font-semibold text-sm mt-2">
                  {t('joinPlatform') || 'Join our health platform today.'}
                </Text>
              </View>

              <View className="justify-start flex-1">
                <Input
                  label={t('name') || 'Full Name'}
                  placeholder={t('namePlaceholder') || 'Ahmad Khan'}
                  value={name}
                  onChangeText={setName}
                  error={nameError}
                  icon={<User size={20} color="#9ca3af" />}
                  accessibilityLabel={t('name') || 'Full Name'}
                />

                <Input
                  label={t('email') || 'Email Address'}
                  placeholder="email@example.com"
                  value={email}
                  onChangeText={setEmail}
                  error={emailError}
                  keyboardType="email-address"
                  icon={<Mail size={20} color="#9ca3af" />}
                  accessibilityLabel={t('email') || 'Email Address'}
                />

                <Input
                  label={t('password') || 'Password'}
                  placeholder="******"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  error={passwordError}
                  icon={<Lock size={20} color="#9ca3af" />}
                  rightIcon={
                    showPassword ? (
                      <EyeOff size={20} color="#9ca3af" />
                    ) : (
                      <Eye size={20} color="#9ca3af" />
                    )
                  }
                  onRightIconPress={() => setShowPassword(!showPassword)}
                  accessibilityLabel={t('password') || 'Password'}
                />

                <Button
                  title={t('register') || 'Register'}
                  onPress={handleRegister}
                  loading={loading}
                  variant="primary"
                  className="mt-4 mb-6"
                  size="lg"
                  icon={<HeartPulse size={20} color="#ffffff" />}
                  accessibilityLabel={t('register') || 'Register'}
                />

                <TouchableOpacity
                  onPress={() => navigation.navigate('Login')}
                  className="items-center justify-center py-4"
                  accessibilityLabel={t('haveAccount') || 'Already have an account? Login'}
                  accessibilityRole="button"
                >
                  <Text className="text-sm font-semibold text-center text-gray-500 dark:text-gray-300">
                    {t('haveAccount') || 'Already have an account? Login'}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default RegisterScreen;
