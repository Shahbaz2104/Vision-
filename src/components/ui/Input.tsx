import React, { useState, forwardRef, memo, useCallback } from 'react';
import { View, Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  helperText?: string;
}

const InputComponent = forwardRef<TextInput, InputProps>(({
  label,
  error,
  icon,
  rightIcon,
  onRightIconPress,
  helperText,
  className = '',
  onFocus,
  onBlur,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);
  const { isDark } = useTheme();

  const handleFocus = useCallback((e: any) => {
    setIsFocused(true);
    onFocus?.(e);
  }, [onFocus]);

  const handleBlur = useCallback((e: any) => {
    setIsFocused(false);
    onBlur?.(e);
  }, [onBlur]);

  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: withTiming(
      error ? '#ef4444' : isFocused ? '#22c55e' : isDark ? '#374151' : '#e5e7eb',
      { duration: 200 }
    ),
    backgroundColor: withTiming(
      isFocused ? (isDark ? '#1f2937' : '#ffffff') : isDark ? '#111827' : '#f9fafb',
      { duration: 200 }
    ),
  }));

  return (
    <View className={`w-full mb-4 ${className}`}>
      <Text className="mb-1.5 text-sm font-semibold text-gray-700 dark:text-gray-300">
        {label}
      </Text>
      <Animated.View
        style={[{
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: 16,
          paddingHorizontal: 16,
          height: 54,
          borderWidth: 1.5,
        }, animatedStyle]}
      >
        {icon && <View className="mr-3">{icon}</View>}
        <TextInput
          ref={ref}
          className="flex-1 text-base text-gray-800 dark:text-gray-100"
          placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
          autoCapitalize="none"
          onFocus={handleFocus}
          onBlur={handleBlur}
          accessibilityLabel={label}
          accessibilityHint={helperText}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity
            onPress={onRightIconPress}
            disabled={!onRightIconPress}
            className="ml-2 p-1"
            accessibilityLabel={props.secureTextEntry ? 'Show password' : 'Hide password'}
            accessibilityRole="button"
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </Animated.View>
      {error ? (
        <Text className="mt-1.5 ml-1 text-xs font-medium text-red-500" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : helperText ? (
        <Text className="mt-1.5 ml-1 text-xs font-medium text-gray-400">
          {helperText}
        </Text>
      ) : null}
    </View>
  );
});

InputComponent.displayName = 'Input';

export const Input = memo(InputComponent);
export default Input;
