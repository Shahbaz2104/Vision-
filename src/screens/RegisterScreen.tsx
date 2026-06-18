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
import { User, Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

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

  const validate = () => {
    let isValid = true;
    setNameError('');
    setEmailError('');
    setPasswordError(''); // Fixed typo from 'passwordError;' statement

    if (!name.trim()) {
      setNameError('Name is required');
      isValid = false;
    } else if (name.trim().length < 3) {
      setNameError('Name must be at least 3 characters');
      isValid = false;
    }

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

  const handleRegister = async () => {
    if (!validate()) return;
    
    setLoading(true);
    try {
      await register(email, password, name);
      Alert.alert('Registration Successful', 'Welcome to SehatSathi AI!');
    } catch (error: any) {
      console.error(error);
      Alert.alert('Registration Failed', error.message || 'Check details and try again.');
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
              className="items-center justify-center w-10 h-10 mb-6 border border-gray-100 rounded-full bg-gray-50"
            >
              <ArrowLeft size={20} color="#374151" />
            </TouchableOpacity>

            {/* Title */}
            <View className="mb-8">
              <Text className="text-3xl font-extrabold text-gray-800">
                {t('register')}
              </Text>
              <Text className="mt-2 text-sm font-semibold text-gray-500">
                Join our health platform today.
              </Text>
            </View>

            {/* Inputs Container */}
            <View className="justify-start flex-1">
              <Input
                label={t('name')}
                placeholder="Ahmad Khan"
                value={name}
                onChangeText={setName}
                error={nameError}
                icon={<User size={20} color="#9ca3af" />}
              />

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

              <Button
                title={t('register')}
                onPress={handleRegister}
                loading={loading}
                variant="primary"
                className="mt-4 mb-6"
              />

              {/* Toggle Login */}
              <TouchableOpacity 
                onPress={() => navigation.navigate('Login')}
                className="items-center justify-center py-4"
              >
                <Text className="text-sm font-semibold text-center text-gray-500">
                  {t('haveAccount')}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default RegisterScreen;