import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { ArrowLeft, User, Calendar, Heart, ShieldAlert } from 'lucide-react-native';

type ProfileScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Profile'>;

interface Props {
  navigation: ProfileScreenNavigationProp;
}

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { user, updateProfile } = useAuth();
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
      setNameError('Name is required');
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
      Alert.alert('Success', t('profileUpdated'));
      navigation.goBack();
    } catch (error: any) {
      console.error(error);
      Alert.alert('Update Failed', error.message || 'Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-6 py-4 bg-white border-b border-gray-100 flex-row items-center justify-between shadow-sm">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 items-center justify-center mr-3"
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-extrabold text-gray-800">
            {t('profileHeader')}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
          className="px-6 py-6"
          keyboardShouldPersistTaps="handled"
        >
          {/* Profile Card Header Banner */}
          <View className="w-full bg-white border border-gray-150 p-6 rounded-3xl shadow-sm mb-6 items-center">
            <View className="w-16 h-16 rounded-full bg-primary-100 items-center justify-center mb-3">
              <User size={32} color="#22c55e" />
            </View>
            <Text className="text-xl font-extrabold text-gray-800">
              {user?.displayName}
            </Text>
            <Text className="text-gray-400 text-xs mt-0.5">
              {user?.email}
            </Text>
          </View>

          {/* Form */}
          <View className="space-y-4">
            <Input
              label={t('name')}
              placeholder="Your Full Name"
              value={name}
              onChangeText={setName}
              error={nameError}
              icon={<User size={20} color="#9ca3af" />}
            />

            <Input
              label={t('age')}
              placeholder="e.g. 42"
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
              icon={<Calendar size={20} color="#9ca3af" />}
            />

            <Input
              label={t('bloodGroup')}
              placeholder="e.g. O+, A-, B+"
              value={bloodGroup}
              onChangeText={setBloodGroup}
              autoCapitalize="characters"
              icon={<Heart size={20} color="#9ca3af" />}
            />

            <Input
              label={t('emergencyContact')}
              placeholder="e.g. +923001234567"
              value={emergencyContact}
              onChangeText={setEmergencyContact}
              keyboardType="phone-pad"
              icon={<ShieldAlert size={20} color="#9ca3af" />}
            />

            <Button
              title={t('save')}
              onPress={handleSave}
              loading={loading}
              variant="primary"
              className="mt-6"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
export default ProfileScreen;
