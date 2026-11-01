import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';

interface CardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onPress: () => void;
  gradientColors?: readonly [string, string];
  delay?: number;
  className?: string;
  accessibilityLabel?: string;
}

export const Card: React.FC<CardProps> = ({
  title,
  description,
  icon,
  onPress,
  gradientColors,
  delay = 0,
  className = '',
  accessibilityLabel,
}) => {
  const hasGradient = gradientColors && gradientColors.length >= 2;

  return (
    <Animated.View
      entering={FadeInUp.delay(delay).springify().damping(15)}
      className={`w-full mb-4 ${className}`}
    >
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        className="rounded-2xl"
        accessibilityLabel={accessibilityLabel || title}
        accessibilityRole="button"
        accessibilityHint={description}
      >
        {hasGradient ? (
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="p-4 rounded-2xl"
          >
            <View className="flex-row items-center">
              <View className="flex-1 pr-3">
                <Text className="text-base font-bold text-white">{title}</Text>
                <Text className="text-xs mt-1 leading-4 text-white/70">{description}</Text>
              </View>
              <View className="w-10 h-10 rounded-xl bg-white/20 items-center justify-center">
                {icon}
              </View>
            </View>
          </LinearGradient>
        ) : (
          <View className="p-4 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex-row items-center shadow-sm">
            <View className="flex-1 pr-3">
              <Text className="text-base font-bold text-gray-800 dark:text-gray-100">{title}</Text>
              <Text className="text-xs mt-1 leading-4 text-gray-500 dark:text-gray-400">{description}</Text>
            </View>
            <View className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900 items-center justify-center">
              {icon}
            </View>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default Card;
