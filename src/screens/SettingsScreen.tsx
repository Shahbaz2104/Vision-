import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { Header } from '../components/ui/Header';
import { ScreenWrapper } from '../components/ui/ScreenWrapper';
import { Spacer } from '../components/ui/Spacer';
import { Text as CustomText } from '../components/ui/Text';
import { sendTestNotification } from '../services/notificationService';
import { Moon, Sun, Globe, Bell, Shield, Info, HelpCircle, LogOut, AppWindow, BellRing, ChevronRight } from 'lucide-react-native';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

type SettingsScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Settings'>;

interface Props {
  navigation: SettingsScreenNavigationProp;
}

function SettingsRow({
  icon,
  iconBg,
  label,
  value,
  onPress,
  rightElement,
  border = true,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  border?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress && !rightElement}
      className={`flex-row items-center justify-between p-4 ${border ? 'border-b border-gray-100 dark:border-gray-700' : ''}`}
      accessibilityLabel={label}
    >
      <View className="flex-row items-center flex-1">
        <View className={`w-9 h-9 rounded-xl ${iconBg} items-center justify-center mr-3`}>
          {icon}
        </View>
        <View className="flex-1">
          <CustomText className="text-base font-semibold text-gray-800 dark:text-gray-100">{label}</CustomText>
          {value && <CustomText className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{value}</CustomText>}
        </View>
      </View>
      {rightElement || (onPress ? <ChevronRight size={16} color="#9ca3af" /> : null)}
    </TouchableOpacity>
  );
}

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { language, toggleLanguage, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);

  const itemOpacity = useSharedValue(0);
  const itemTranslateY = useSharedValue(20);
  const itemAnimatedStyle = useAnimatedStyle(() => ({
    opacity: itemOpacity.value,
    transform: [{ translateY: itemTranslateY.value }],
  }));

  React.useEffect(() => {
    itemOpacity.value = withTiming(1, { duration: 400 });
    itemTranslateY.value = withTiming(0, { duration: 400 });
  }, []);

  const sectionTitle = (title: string) => (
    <CustomText className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3 ml-1">
      {title}
    </CustomText>
  );

  return (
    <ScreenWrapper safe bg="bg-gray-50 dark:bg-gray-950">
      <Header title={t('settings') || 'Settings'} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} className="px-6 py-6" showsVerticalScrollIndicator={false}>
        {/* Appearance */}
        <Animated.View style={itemAnimatedStyle} className="mb-8">
          {sectionTitle(t('appearance') || 'Appearance')}
          <View className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
            <SettingsRow
              icon={isDark ? <Moon size={18} color="#a855f7" /> : <Sun size={18} color="#f59e0b" />}
              iconBg={isDark ? 'bg-purple-50 dark:bg-purple-900/50' : 'bg-amber-50 dark:bg-amber-900/50'}
              label={t('darkMode') || 'Dark Mode'}
              value={isDark ? 'On' : 'Off'}
              rightElement={
                <Switch
                  value={isDark}
                  onValueChange={toggleTheme}
                  trackColor={{ false: '#e5e7eb', true: '#10b981' }}
                  thumbColor={isDark ? '#059669' : '#ffffff'}
                />
              }
              border={false}
            />
          </View>
        </Animated.View>

        {/* Language */}
        <Animated.View style={itemAnimatedStyle} className="mb-8">
          {sectionTitle(t('language') || 'Language')}
          <View className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
            <SettingsRow
              icon={<Globe size={18} color="#6366f1" />}
              iconBg="bg-indigo-50 dark:bg-indigo-900/50"
              label={t('language') || 'Language'}
              value={language === 'en' ? 'English' : 'Urdu'}
              border={false}
              rightElement={
                <TouchableOpacity onPress={toggleLanguage} className="flex-row items-center">
                  <CustomText className={`font-bold text-sm mr-1 ${language === 'en' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'}`}>EN</CustomText>
                  <CustomText className="text-gray-300 dark:text-gray-600 text-sm">/</CustomText>
                  <CustomText className={`font-bold text-sm ml-1 ${language === 'ur' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'}`}>اردو</CustomText>
                </TouchableOpacity>
              }
            />
          </View>
        </Animated.View>

        {/* Notifications */}
        <Animated.View style={itemAnimatedStyle} className="mb-8">
          {sectionTitle(t('notifications') || 'Notifications')}
          <View className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
            <SettingsRow
              icon={<Bell size={18} color="#f97316" />}
              iconBg="bg-orange-50 dark:bg-orange-900/50"
              label={t('medicineReminders') || 'Medicine Reminders'}
              value={notificationsEnabled ? 'Enabled' : 'Disabled'}
              rightElement={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  trackColor={{ false: '#e5e7eb', true: '#10b981' }}
                  thumbColor={notificationsEnabled ? '#059669' : '#ffffff'}
                />
              }
              border={true}
            />
            <TouchableOpacity
              onPress={async () => {
                await sendTestNotification();
                Alert.alert('Test Sent', 'Check your notifications in a few seconds.');
              }}
              className="flex-row items-center justify-center p-3.5"
            >
              <BellRing size={15} color="#10b981" />
              <CustomText className="text-primary-600 dark:text-primary-400 text-sm font-semibold ml-2">
                Send Test Notification
              </CustomText>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Privacy */}
        <Animated.View style={itemAnimatedStyle} className="mb-8">
          {sectionTitle(t('privacySecurity') || 'Privacy')}
          <View className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
            <SettingsRow
              icon={<Shield size={18} color="#ef4444" />}
              iconBg="bg-red-50 dark:bg-red-900/50"
              label={t('dataPrivacy') || 'Data Privacy'}
              value={t('dataPrivacyDesc') || 'Manage your health data'}
              onPress={() => {}}
              border={true}
            />
            <SettingsRow
              icon={<Shield size={18} color="#6366f1" />}
              iconBg="bg-indigo-50 dark:bg-indigo-900/50"
              label={t('permissions') || 'Permissions'}
              value={t('permissionsDesc') || 'Camera, location, notifications'}
              onPress={() => {}}
              border={false}
            />
          </View>
        </Animated.View>

        {/* About */}
        <Animated.View style={itemAnimatedStyle} className="mb-8">
          {sectionTitle(t('about') || 'About')}
          <View className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
            <SettingsRow
              icon={<AppWindow size={18} color="#6b7280" />}
              iconBg="bg-gray-100 dark:bg-gray-700"
              label={t('version') || 'Version'}
              value="1.0.0"
              onPress={() => Alert.alert('Version', 'SehatSathi AI v1.0.0')}
              border={true}
            />
            <SettingsRow
              icon={<Info size={18} color="#6b7280" />}
              iconBg="bg-gray-100 dark:bg-gray-700"
              label={t('termsOfService') || 'Terms of Service'}
              onPress={() => Alert.alert('Terms', 'Terms of service coming soon.')}
              border={true}
            />
            <SettingsRow
              icon={<Shield size={18} color="#6b7280" />}
              iconBg="bg-gray-100 dark:bg-gray-700"
              label={t('privacyPolicy') || 'Privacy Policy'}
              onPress={() => Alert.alert('Privacy', 'Privacy policy coming soon.')}
              border={true}
            />
            <SettingsRow
              icon={<HelpCircle size={18} color="#6b7280" />}
              iconBg="bg-gray-100 dark:bg-gray-700"
              label={t('helpCenter') || 'Help Center'}
              onPress={() => Alert.alert('Help', 'Help center coming soon.')}
              border={false}
            />
          </View>
        </Animated.View>

        {/* Danger Zone */}
        <Animated.View style={itemAnimatedStyle}>
          {sectionTitle(t('dangerZone') || 'Danger Zone')}
          <View className="bg-white dark:bg-gray-800 rounded-2xl border border-red-100 dark:border-red-900/50 overflow-hidden shadow-sm">
            <SettingsRow
              icon={<LogOut size={18} color="#ef4444" />}
              iconBg="bg-red-50 dark:bg-red-900/50"
              label={t('logout') || 'Logout'}
              value={t('logoutDesc') || 'Sign out of your account'}
              onPress={() => Alert.alert(
                t('logout') || 'Logout',
                t('confirmLogout') || 'Are you sure you want to logout?',
                [{ text: t('cancel') || 'Cancel', style: 'cancel' }, { text: t('logout') || 'Logout', style: 'destructive' }]
              )}
              border={false}
            />
          </View>
        </Animated.View>

        <Spacer size="xl" />
      </ScrollView>
    </ScreenWrapper>
  );
};

export default SettingsScreen;
