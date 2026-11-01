import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Card } from '../components/ui/Card';
import { Spacer } from '../components/ui/Spacer';
import {
  Bot,
  FileText,
  Clock,
  PhoneCall,
  User as UserIcon,
  Languages,
  LogOut,
  Heart,
  Activity,
  TrendingUp,
  Calendar,
  Plus,
  ChevronRight,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';

type DashboardScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Dashboard'>;

interface Props {
  navigation: DashboardScreenNavigationProp;
}

export const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();

  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(-20);
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(30);

  useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: 400 });
    headerTranslateY.value = withSpring(0, { damping: 15, stiffness: 100 });
    setTimeout(() => {
      contentOpacity.value = withTiming(1, { duration: 500 });
      contentTranslateY.value = withSpring(0, { damping: 15, stiffness: 100 });
    }, 200);
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  const getGreeting = () => {
    const name = user?.displayName || t('user') || 'User';
    if (language === 'ur') return `السلام علیکم، ${name}`;
    const hour = new Date().getHours();
    if (hour < 12) return `Good morning, ${name}`;
    if (hour < 17) return `Good afternoon, ${name}`;
    return `Good evening, ${name}`;
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Header */}
        <Animated.View style={headerAnimatedStyle}>
          <LinearGradient
            colors={['#059669', '#047857', '#065f46']}
            className="px-6 pt-4 pb-10 rounded-b-[32px]"
          >
            {/* Top Row */}
            <View className="flex-row items-center justify-between mb-6">
              <View>
                <Text className="text-emerald-100/80 text-xs font-semibold tracking-widest uppercase">
                  SehatSathi AI
                </Text>
                <Text className="text-white text-xl font-bold mt-1">
                  {getGreeting()}
                </Text>
              </View>
              <View className="flex-row items-center space-x-2.5">
                <TouchableOpacity
                  onPress={toggleLanguage}
                  className="w-9 h-9 rounded-full bg-white/15 items-center justify-center border border-white/10"
                  accessibilityLabel={language === 'en' ? 'Switch to Urdu' : 'Switch to English'}
                >
                  <Languages size={17} color="#ffffff" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Profile')}
                  className="w-9 h-9 rounded-full bg-white/15 items-center justify-center border border-white/10"
                  accessibilityLabel={t('profile') || 'Profile'}
                >
                  <UserIcon size={17} color="#ffffff" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={logout}
                  className="w-9 h-9 rounded-full bg-white/15 items-center justify-center border border-white/10"
                  accessibilityLabel={t('logout') || 'Logout'}
                >
                  <LogOut size={17} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Health Score + Quick Stats */}
            <View className="flex-row items-center bg-white/10 rounded-3xl p-5 border border-white/10">
              {/* Score Ring */}
              <View className="w-20 h-20 rounded-full bg-white/15 items-center justify-center mr-5 border-2 border-emerald-300/40">
                <Text className="text-white text-2xl font-black">87</Text>
                <Text className="text-emerald-200/80 text-[10px] font-bold">SCORE</Text>
              </View>
              {/* Stats */}
              <View className="flex-1 flex-row">
                <View className="flex-1 items-center">
                  <Text className="text-white text-lg font-black">12</Text>
                  <Text className="text-emerald-100/70 text-[10px] font-semibold uppercase">Streak</Text>
                </View>
                <View className="w-px h-8 bg-white/10 mx-2 self-center" />
                <View className="flex-1 items-center">
                  <Text className="text-white text-lg font-black">5</Text>
                  <Text className="text-emerald-100/70 text-[10px] font-semibold uppercase">Reports</Text>
                </View>
                <View className="w-px h-8 bg-white/10 mx-2 self-center" />
                <View className="flex-1 items-center">
                  <Text className="text-white text-lg font-black">24</Text>
                  <Text className="text-emerald-100/70 text-[10px] font-semibold uppercase">Chats</Text>
                </View>
              </View>
            </View>

            {/* Improvement Badge */}
            <View className="flex-row items-center mt-3 bg-white/10 rounded-full px-4 py-2 self-start border border-white/10">
              <TrendingUp size={13} color="#6ee7b7" />
              <Text className="text-emerald-200 text-xs font-semibold ml-1.5">
                {t('improving') || 'Improving this week'}
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Main Content */}
        <Animated.View style={contentAnimatedStyle} className="px-6 -mt-4">
          {/* Quick Actions */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-gray-800 dark:text-gray-100">
                {t('quickActions') || 'Quick Actions'}
              </Text>
              <TouchableOpacity className="flex-row items-center">
                <Text className="text-primary-600 dark:text-primary-400 text-sm font-semibold">{t('viewAll') || 'View All'}</Text>
                <ChevronRight size={14} color="#10b981" />
              </TouchableOpacity>
            </View>
            <View className="grid grid-cols-2 gap-3">
              <Card
                title={t('aiAssistantTitle') || 'AI Assistant'}
                description={t('aiAssistantDesc') || 'Chat about health symptoms'}
                icon={<Bot size={22} color="#ffffff" />}
                gradientColors={['#10b981', '#059669']}
                onPress={() => navigation.navigate('Chat')}
                delay={100}
              />
              <Card
                title={t('reportScannerTitle') || 'Report Scanner'}
                description={t('reportScannerDesc') || 'Analyze medical reports'}
                icon={<FileText size={22} color="#ffffff" />}
                gradientColors={['#6366f1', '#4f46e5']}
                onPress={() => navigation.navigate('Scanner')}
                delay={150}
              />
              <Card
                title={t('reminderTitle') || 'Medicine Reminders'}
                description={t('reminderDesc') || 'Manage daily dosages'}
                icon={<Clock size={22} color="#ffffff" />}
                gradientColors={['#14b8a6', '#0d9488']}
                onPress={() => navigation.navigate('Reminder')}
                delay={200}
              />
              <Card
                title={t('sosTitle') || 'Emergency SOS'}
                description={t('sosDesc') || 'Send emergency alert'}
                icon={<PhoneCall size={22} color="#ffffff" />}
                gradientColors={['#f43f5e', '#e11d48']}
                onPress={() => navigation.navigate('Emergency')}
                delay={250}
              />
            </View>
          </View>

          {/* Today's Medicines */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-gray-800 dark:text-gray-100">
                {t('todaysMedicines') || "Today's Medicines"}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Reminder')}
                className="flex-row items-center"
              >
                <Text className="text-primary-600 dark:text-primary-400 text-sm font-semibold">{t('viewAll') || 'View All'}</Text>
                <ChevronRight size={14} color="#10b981" />
              </TouchableOpacity>
            </View>

            <View className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
              <View className="flex-row items-center justify-between p-4">
                <View className="flex-row items-center flex-1">
                  <View className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-900/50 items-center justify-center mr-3.5">
                    <Clock size={18} color="#059669" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-bold text-gray-800 dark:text-gray-100 text-base">
                      {t('medicineName') || 'Metformin'}
                    </Text>
                    <Text className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                      {t('dosage') || '500mg'} • {t('time') || '08:00 AM'}
                    </Text>
                  </View>
                </View>
                <View className="px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/50 flex-row items-center">
                  <View className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5" />
                  <Text className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{t('taken') || 'Taken'}</Text>
                </View>
              </View>

              <View className="border-t border-gray-100 dark:border-gray-700 flex-row items-center justify-between p-4">
                <View className="flex-row items-center flex-1">
                  <View className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/50 items-center justify-center mr-3.5">
                    <Heart size={18} color="#6366f1" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-bold text-gray-800 dark:text-gray-100 text-base">
                      {t('medicineName2') || 'Vitamin D3'}
                    </Text>
                    <Text className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                      {t('dosage2') || '1000 IU'} • {t('time2') || '08:30 AM'}
                    </Text>
                  </View>
                </View>
                <View className="px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-700 flex-row items-center">
                  <View className="w-2 h-2 rounded-full bg-gray-400 mr-1.5" />
                  <Text className="text-xs font-bold text-gray-500 dark:text-gray-400">{t('pending') || 'Pending'}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Health Tip */}
          <LinearGradient
            colors={['#6366f1', '#4f46e5']}
            className="mb-6 p-5 rounded-2xl"
          >
            <View className="flex-row items-start">
              <View className="w-9 h-9 rounded-xl bg-white/20 items-center justify-center mr-3.5 flex-shrink-0">
                <Activity size={18} color="#ffffff" />
              </View>
              <View className="flex-1">
                <Text className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest mb-1">
                  {t('healthTip') || 'Health Tip'}
                </Text>
                <Text className="text-white font-medium text-sm leading-5">
                  {language === 'ur'
                    ? 'روزانہ 8 گلاس پانی پیئے اور 30 منٹ چہل قدمی کریں۔'
                    : 'Drink 8 glasses of water daily and walk 30 minutes.'}
                </Text>
              </View>
            </View>
          </LinearGradient>

          {/* Metrics Cards */}
          <View className="flex-row space-x-3">
            <View className="flex-1 bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm items-center">
              <View className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-900/50 items-center justify-center mb-2.5">
                <Heart size={20} color="#10b981" />
              </View>
              <Text className="text-xl font-black text-gray-800 dark:text-gray-100 text-center">72</Text>
              <Text className="text-[10px] text-gray-400 dark:text-gray-500 text-center font-semibold uppercase tracking-wider mt-0.5">Heart</Text>
            </View>
            <View className="flex-1 bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm items-center">
              <View className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/50 items-center justify-center mb-2.5">
                <Activity size={20} color="#6366f1" />
              </View>
              <Text className="text-xl font-black text-gray-800 dark:text-gray-100 text-center">98</Text>
              <Text className="text-[10px] text-gray-400 dark:text-gray-500 text-center font-semibold uppercase tracking-wider mt-0.5">Glucose</Text>
            </View>
            <View className="flex-1 bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm items-center">
              <View className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-900/50 items-center justify-center mb-2.5">
                <Activity size={20} color="#f59e0b" />
              </View>
              <Text className="text-xl font-black text-gray-800 dark:text-gray-100 text-center">120</Text>
              <Text className="text-[10px] text-gray-400 dark:text-gray-500 text-center font-semibold uppercase tracking-wider mt-0.5">BP</Text>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DashboardScreen;
