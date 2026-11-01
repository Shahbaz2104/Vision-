import React, { useState, useEffect } from 'react';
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
import { ArrowLeft, Mail as MailIcon, Lock as LockIcon, Eye, EyeOff, HeartPulse } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay } from 'react-native-reanimated';

type LoginScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

interface Props {
  navigation: LoginScreenNavigationProp;
}

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { signIn } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);

  const containerOpacity = useSharedValue(0);
  const containerTranslateY = useSharedValue(30);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
    transform: [{ translateY: containerTranslateY.value }],
  }));

  useEffect(() => {
    containerOpacity.value = withDelay(200, withTiming(1, { duration: 500 }));
    containerTranslateY.value = withDelay(200, withTiming(0, { duration: 500 }));
  }, []);

  const validate = () => {
    let isValid = true;
    setEmailError('');
    setPasswordError('');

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

  const handleLogin = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      await signIn(email, password);
    } catch (error: any) {
      Alert.alert(t('loginFailed') || 'Login Failed', error.message || t('checkCredentials') || 'Check your credentials.');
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
                  {t('login') || 'Welcome Back'}
                </Text>
                <Text className="text-gray-500 dark:text-gray-300 font-semibold text-sm mt-2">
                  {t('welcomeBack') || 'Sign in to continue to SehatSathi AI'}
                </Text>
              </View>

              <View className="flex-1 justify-start">
                <Input
                  label={t('email') || 'Email Address'}
                  placeholder="email@example.com"
                  value={email}
                  onChangeText={setEmail}
                  error={emailError}
                  keyboardType="email-address"
                  icon={<MailIcon size={20} color="#9ca3af" />}
                  autoComplete="email"
                  accessibilityLabel={t('email') || 'Email Address'}
                />

                <Input
                  label={t('password') || 'Password'}
                  placeholder="******"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  error={passwordError}
                  icon={<LockIcon size={20} color="#9ca3af" />}
                  rightIcon={
                    showPassword ? (
                      <EyeOff size={20} color="#9ca3af" />
                    ) : (
                      <Eye size={20} color="#9ca3af" />
                    )
                  }
                  onRightIconPress={() => setShowPassword(!showPassword)}
                  autoComplete="password"
                  accessibilityLabel={t('password') || 'Password'}
                />

                <TouchableOpacity className="align-end items-end mb-6">
                  <Text className="text-primary-600 dark:text-primary-400 font-bold text-sm">
                    {t('forgotPassword') || 'Forgot Password?'}
                  </Text>
                </TouchableOpacity>

                <Button
                  title={t('login') || 'Login'}
                  onPress={handleLogin}
                  loading={loading}
                  variant="primary"
                  className="mb-6"
                  size="lg"
                  icon={<HeartPulse size={20} color="#ffffff" />}
                  accessibilityLabel={t('login') || 'Login'}
                />

                <TouchableOpacity
                  onPress={() => navigation.navigate('Register')}
                  className="py-4 items-center justify-center"
                  accessibilityLabel={t('createAccount') || 'Create account'}
                  accessibilityRole="button"
                >
                  <Text className="text-gray-500 dark:text-gray-300 text-sm font-semibold text-center">
                    {t('noAccount') || "Don't have an account? Register"}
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

export default LoginScreen;
