import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ScreenWrapper } from '../components/ui/ScreenWrapper';
import { Header } from '../components/ui/Header';
import { Text } from '../components/ui/Text';
import { ArrowLeft, User, Calendar, Heart, ShieldAlert, Settings, Shield, LogOut } from 'lucide-react-native';

type ProfileScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Profile'>;

interface Props {
  navigation: ProfileScreenNavigationProp;
}

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { user, updateProfile, logout } = useAuth();
  const { t } = useLanguage();

  const [name, setName] = useState(user?.displayName || '');
  const [age, setAge] = useState(user?.age || '');
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || '');
  const [emergencyContact, setEmergencyContact] = useState(user?.emergencyContact || '');

  const [loading, setLoading] = useState(false);
  const [nameError, setNameError] = useState('');

  const validate = () => {
    let isValid = true;
    setNameError('');

    if (!name.trim()) {
      setNameError(t('nameRequired') || 'Name is required');
      isValid = false;
    }

    return isValid;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      await updateProfile({
        displayName: name,
        age,
        bloodGroup,
        emergencyContact,
      });
      Alert.alert(t('success') || 'Success', t('profileUpdated') || 'Profile updated successfully!');
      navigation.goBack();
    } catch (error: any) {
      console.error(error);
      Alert.alert(t('updateFailed') || 'Update Failed', error.message || t('checkConnection') || 'Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      t('logout') || 'Logout',
      t('confirmLogout') || 'Are you sure you want to logout?',
      [
        { text: t('cancel') || 'Cancel', style: 'cancel' },
        { text: t('logout') || 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <ScreenWrapper safe bg="bg-gray-50 dark:bg-gray-950">
      <Header
        title={t('profileHeader') || 'User Profile'}
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
          className="px-6 py-6"
          keyboardShouldPersistTaps="handled"
        >
          <View className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-3xl shadow-sm mb-6 items-center">
            <View className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900 items-center justify-center mb-3">
              <User size={36} color="#22c55e" />
            </View>
            <Text className="text-xl font-extrabold text-gray-800 dark:text-gray-100">
              {user?.displayName}
            </Text>
            <Text className="text-gray-400 dark:text-gray-400 text-xs mt-0.5">
              {user?.email}
            </Text>
          </View>

          <View className="space-y-4">
            <Input
              label={t('name') || 'Full Name'}
              placeholder="Your Full Name"
              value={name}
              onChangeText={setName}
              error={nameError}
              icon={<User size={20} color="#9ca3af" />}
            />

            <Input
              label={t('age') || 'Age'}
              placeholder={t('agePlaceholder') || 'e.g. 42'}
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
              icon={<Calendar size={20} color="#9ca3af" />}
            />

            <Input
              label={t('bloodGroup') || 'Blood Group'}
              placeholder={t('bloodGroupPlaceholder') || 'e.g. O+, A-, B+'}
              value={bloodGroup}
              onChangeText={setBloodGroup}
              autoCapitalize="characters"
              icon={<Heart size={20} color="#9ca3af" />}
            />

            <Input
              label={t('emergencyContact') || 'Emergency Contact Number'}
              placeholder={t('contactPlaceholder') || 'e.g. +923001234567'}
              value={emergencyContact}
              onChangeText={setEmergencyContact}
              keyboardType="phone-pad"
              icon={<ShieldAlert size={20} color="#9ca3af" />}
            />

            <Button
              title={t('save') || 'Save Changes'}
              onPress={handleSave}
              loading={loading}
              variant="primary"
              className="mt-6"
              size="lg"
              icon={<Shield size={20} color="#ffffff" />}
            />

            <View className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <Text className="text-sm font-bold tracking-wider text-gray-400 dark:text-gray-400 uppercase mb-4">
                {t('settings') || 'Settings'}
              </Text>

              <TouchableOpacity
                onPress={() => navigation.navigate('Settings')}
                className="flex-row items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm mb-3"
                accessibilityLabel={t('appSettings') || 'App settings'}
                accessibilityRole="button"
              >
                <View className="flex-row items-center">
                  <View className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 items-center justify-center mr-3">
                    <Settings size={20} color="#6b7280" />
                  </View>
                  <Text className="text-base font-semibold text-gray-800 dark:text-gray-100">
                    {t('appSettings') || 'App Settings'}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleLogout}
                className="flex-row items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-2xl border border-red-100 dark:border-red-900 shadow-sm"
                accessibilityLabel={t('logout') || 'Logout'}
                accessibilityRole="button"
              >
                <View className="flex-row items-center">
                  <View className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/30 items-center justify-center mr-3">
                    <LogOut size={20} color="#ef4444" />
                  </View>
                  <Text className="text-base font-semibold text-red-600 dark:text-red-400">
                    {t('logout') || 'Logout'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

export default ProfileScreen;
