import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Card } from '../components/Card';
import { 
  Bot, 
  FileText, 
  Clock, 
  PhoneCall, 
  User as UserIcon, 
  Languages, 
  LogOut 
} from 'lucide-react-native';

type DashboardScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Dashboard'>;

interface Props {
  navigation: DashboardScreenNavigationProp;
}

export const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();

  const getGreeting = () => {
    const name = user?.displayName || 'User';
    if (language === 'ur') {
      return `السلام علیکم، ${name}`;
    }
    return `Hello, ${name}`;
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50/30">
      {/* Header Container */}
      <View className="px-6 pt-4 pb-5 bg-white border-b border-gray-100 flex-row items-center justify-between shadow-sm">
        <View>
          <Text className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            SehatSathi AI
          </Text>
          <Text className="text-xl font-extrabold text-gray-800 mt-0.5">
            {getGreeting()}
          </Text>
        </View>
        
        {/* Header Action Buttons */}
        <View className="flex-row items-center space-x-2.5">
          {/* Language Toggle */}
          <TouchableOpacity 
            onPress={toggleLanguage}
            className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 items-center justify-center"
          >
            <Languages size={19} color="#22c55e" />
          </TouchableOpacity>

          {/* Profile Button */}
          <TouchableOpacity 
            onPress={() => navigation.navigate('Profile')}
            className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 items-center justify-center"
          >
            <UserIcon size={19} color="#0ea5e9" />
          </TouchableOpacity>

          {/* Logout Button */}
          <TouchableOpacity 
            onPress={logout}
            className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 items-center justify-center"
          >
            <LogOut size={19} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content Area */}
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
        className="px-6 py-6"
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Tag */}
        <View className="mb-6 bg-primary-50 p-4 rounded-2xl border border-primary-100">
          <Text className="text-primary-700 font-bold text-base">
            {language === 'ur' 
              ? 'آج ہم آپ کی صحت کی کس طرح دیکھ بھال کریں؟' 
              : 'How can we care for your health today?'}
          </Text>
          <Text className="text-primary-600/80 text-xs mt-1 font-semibold">
            {language === 'ur'
              ? 'نئی علامات کو اسکین کریں، دوائیوں کی یاد دہانی سیٹ کریں، یا ایمرجنسی کال کریں۔'
              : 'Scan medical reports, check daily reminders, chat with AI, or dispatch an emergency alert.'}
          </Text>
        </View>

        {/* Feature Cards Grid */}
        <Card
          title={t('aiAssistantTitle')}
          description={t('aiAssistantDesc')}
          icon={<Bot size={24} color="#ffffff" />}
          gradientColors={['#22c55e', '#16a34a']}
          onPress={() => navigation.navigate('Chat')}
          delay={100}
        />

        <Card
          title={t('reportScannerTitle')}
          description={t('reportScannerDesc')}
          icon={<FileText size={24} color="#ffffff" />}
          gradientColors={['#0ea5e9', '#0284c7']}
          onPress={() => navigation.navigate('Scanner')}
          delay={200}
        />

        <Card
          title={t('reminderTitle')}
          description={t('reminderDesc')}
          icon={<Clock size={24} color="#0f766e" />}
          onPress={() => navigation.navigate('Reminder')}
          delay={300}
        />

        <Card
          title={t('sosTitle')}
          description={t('sosDesc')}
          icon={<PhoneCall size={24} color="#ffffff" />}
          gradientColors={['#ef4444', '#dc2626']}
          onPress={() => navigation.navigate('Emergency')}
          delay={400}
        />
      </ScrollView>
    </SafeAreaView>
  );
};
export default DashboardScreen;
