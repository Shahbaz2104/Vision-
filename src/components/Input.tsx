import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps, TouchableOpacity } from 'react-native';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  rightIcon,
  onRightIconPress,
  className = '',
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View className={`w-full mb-4 ${className}`}>
      <Text className="text-gray-600 font-semibold mb-1 text-sm">{label}</Text>
      
      <View 
        className={`w-full flex-row items-center border rounded-2xl px-4 py-3.5 bg-gray-50/50 transition-all ${
          error 
            ? 'border-red-500' 
            : isFocused 
              ? 'border-primary-500 bg-white shadow-sm' 
              : 'border-gray-200'
        }`}
      >
        {icon && <View className="mr-3">{icon}</View>}
        
        <TextInput
          className="flex-1 text-gray-800 text-base py-0"
          placeholderTextColor="#9ca3af"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoCapitalize="none"
          {...props}
        />
        
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} disabled={!onRightIconPress}>
            <View className="ml-2">{rightIcon}</View>
          </TouchableOpacity>
        )}
      </View>
      
      {error ? (
        <Text className="text-red-500 text-xs mt-1 font-medium ml-1">
          {error}
        </Text>
      ) : null}
    </View>
  );
};
