import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';

interface HeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  backgroundColor?: string;
  titleColor?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onBack,
  rightAction,
  backgroundColor = 'bg-white dark:bg-gray-800',
  titleColor = 'text-gray-800 dark:text-gray-100',
}) => {
  return (
    <View className={`px-6 py-4 ${backgroundColor} border-b border-gray-100 dark:border-gray-700 flex-row items-center justify-between`}>
      <View className="flex-row items-center flex-1">
        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            className="w-9 h-9 rounded-xl bg-gray-50 dark:bg-gray-700 items-center justify-center mr-3"
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <ArrowLeft size={18} color="#374151" />
          </TouchableOpacity>
        )}
        <Text className={`text-lg font-bold ${titleColor} flex-1`} numberOfLines={1}>
          {title}
        </Text>
      </View>
      {rightAction && <View>{rightAction}</View>}
    </View>
  );
};

export default Header;
