import React, { useState } from 'react';
import { 
  View, 
  Text, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  TouchableOpacity, 
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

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

  const validate = () => {
    let isValid = true;
    setEmailError('');
    setPasswordError('');

    if (!email) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Please enter a valid email');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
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
      console.error(error);
      Alert.alert('Login Failed', error.message || 'Check your credentials.');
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
          >
            {/* Header Arrow */}
            <TouchableOpacity 
              onPress={() => navigation.goBack()}
              className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 items-center justify-center mb-6"
            >
              <ArrowLeft size={20} color="#374151" />
            </TouchableOpacity>

            {/* Titles */}
            <View className="mb-8">
              <Text className="text-3xl font-extrabold text-gray-800">
                {t('login')}
              </Text>
              <Text className="text-gray-500 font-semibold text-sm mt-2">
                {t('welcome')}
              </Text>
            </View>

            {/* Inputs */}
            <View className="flex-1 justify-start">
              <Input
                label={t('email')}
                placeholder="email@example.com"
                value={email}
                onChangeText={setEmail}
                error={emailError}
                keyboardType="email-address"
                icon={<Mail size={20} color="#9ca3af" />}
              />

              <Input
                label={t('password')}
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
              />

              <TouchableOpacity className="align-end items-end mb-6">
                <Text className="text-primary-600 font-bold text-sm">
                  Forgot Password?
                </Text>
              </TouchableOpacity>

              <Button
                title={t('login')}
                onPress={handleLogin}
                loading={loading}
                variant="primary"
                className="mb-6"
              />

              {/* Toggle Register */}
              <TouchableOpacity 
                onPress={() => navigation.navigate('Register')}
                className="py-4 items-center justify-center"
              >
                <Text className="text-gray-500 text-sm font-semibold text-center">
                  {t('noAccount')}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};
export default LoginScreen;
