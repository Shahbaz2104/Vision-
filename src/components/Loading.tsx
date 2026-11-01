import React, { useEffect, useRef } from 'react';
import { View, Text, ActivityIndicator, Animated } from 'react-native';
import { Activity } from 'lucide-react-native';

interface LoadingProps {
  message?: string;
  fullScreen?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({
  message = 'Loading...',
  fullScreen = true,
}) => {
  const pulseValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const startPulse = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseValue, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseValue, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    startPulse();
  }, []);

  const content = (
    <View className="items-center justify-center p-6">
      <Animated.View style={{ transform: [{ scale: pulseValue }] }} className="mb-4">
        <View className="w-16 h-16 rounded-full bg-primary-50 items-center justify-center shadow-md">
          <Activity size={32} color="#22c55e" />
        </View>
      </Animated.View>
      <ActivityIndicator size="small" color="#22c55e" className="mb-2" />
      <Text className="text-gray-500 font-semibold text-center text-sm">
        {message}
      </Text>
    </View>
  );

  if (fullScreen) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        {content}
      </View>
    );
  }

  return content;
};
