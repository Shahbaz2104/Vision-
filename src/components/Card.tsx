import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';

interface CardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onPress: () => void;
  gradientColors?: string[];
  delay?: number;
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  title,
  description,
  icon,
  onPress,
  gradientColors,
  delay = 0,
  className = '',
}) => {
  const CardContainer = ({ children }: { children: React.ReactNode }) => {
    if (gradientColors && gradientColors.length >= 2) {
      return (
        <LinearGradient
          colors={gradientColors as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="p-5 rounded-2xl flex-row items-center justify-between"
        >
          {children}
        </LinearGradient>
      );
    }
    return (
      <View className="p-5 rounded-2xl border border-gray-100 bg-white flex-row items-center justify-between shadow-sm">
        {children}
      </View>
    );
  };

  return (
    <Animated.View 
      entering={FadeInUp.delay(delay).springify()}
      className={`w-full mb-4 ${className}`}
    >
      <TouchableOpacity 
        onPress={onPress} 
        activeOpacity={0.9}
        className="rounded-2xl"
      >
        <CardContainer>
          <View className="flex-1 pr-4">
            <Text 
              className={`text-lg font-bold ${
                gradientColors ? 'text-white' : 'text-gray-800'
              }`}
            >
              {title}
            </Text>
            <Text 
              className={`text-sm mt-1 leading-5 ${
                gradientColors ? 'text-white/80' : 'text-gray-500'
              }`}
            >
              {description}
            </Text>
          </View>
          
          <View 
            className={`w-12 h-12 rounded-2xl items-center justify-center ${
              gradientColors ? 'bg-white/20' : 'bg-primary-50'
            }`}
          >
            {icon}
          </View>
        </CardContainer>
      </TouchableOpacity>
    </Animated.View>
  );
};
