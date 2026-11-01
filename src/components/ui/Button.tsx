import React, { useCallback, useRef } from 'react';
import {
  Text,
  TouchableOpacity,
  ActivityIndicator,
  View,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  accessibilityLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  loading = false,
  variant = 'primary',
  disabled = false,
  icon,
  className = '',
  size = 'md',
  fullWidth = true,
  accessibilityLabel,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const { isDark } = useTheme();

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scaleAnim]);

  const isDisabled = disabled || loading;

  const sizeStyles = {
    sm: 'py-2.5 px-4',
    md: 'py-3.5 px-5',
    lg: 'py-4 px-6',
  };

  const textSizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const getGradientColors = (): readonly [string, string] => {
    switch (variant) {
      case 'primary': return ['#10b981', '#059669'];
      case 'secondary': return ['#6366f1', '#4f46e5'];
      case 'danger': return ['#f43f5e', '#e11d48'];
      default: return ['#ffffff', '#ffffff'];
    }
  };

  const renderContent = () => (
    <View className={`flex-row items-center justify-center ${icon ? 'space-x-2.5' : ''}`}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? '#10b981' : '#ffffff'}
        />
      ) : (
        <>
          {icon && <View>{icon}</View>}
          <Text
            className={`font-bold text-center ${textSizeStyles[size]} ${
              variant === 'outline' || variant === 'ghost' ? 'text-primary-600 dark:text-primary-400' : 'text-white'
            }`}
          >
            {title}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, fullWidth ? { width: '100%' } : {}]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        activeOpacity={0.85}
        accessibilityLabel={accessibilityLabel || title}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        className={`rounded-2xl overflow-hidden ${fullWidth ? 'w-full' : ''} ${className}`}
        style={isDisabled ? { opacity: 0.5 } : undefined}
      >
        {variant === 'outline' ? (
          <View className={`w-full ${sizeStyles[size]} border-2 border-primary-500 dark:border-primary-400 rounded-2xl ${isDark ? 'bg-gray-800' : 'bg-white'} items-center justify-center`}>
            {renderContent()}
          </View>
        ) : variant === 'ghost' ? (
          <View className={`w-full ${sizeStyles[size]} rounded-2xl bg-transparent items-center justify-center`}>
            {renderContent()}
          </View>
        ) : (
          <LinearGradient
            colors={getGradientColors()}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className={`w-full ${sizeStyles[size]} items-center justify-center`}
          >
            {renderContent()}
          </LinearGradient>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default Button;
