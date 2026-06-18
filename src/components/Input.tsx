import React, { useState, forwardRef, memo } from 'react';
import { View, Text, TextInput, TextInputProps, TouchableOpacity, StyleSheet } from 'react-native';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
}

const InputComponent = forwardRef<TextInput, InputProps>(({
  label,
  error,
  icon,
  rightIcon,
  onRightIconPress,
  className = '',
  onFocus,
  onBlur,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    // Keep the outer structure completely static so layout loops never trigger
    <View className={`w-full mb-4 ${className}`}>
      <Text className="mb-1 text-sm font-semibold text-gray-600">{label}</Text>
      
      {/* 💡 Style object array handles focus transitions natively without shifting layout nodes */}
      <View 
        style={[
          styles.inputRow, 
          isFocused ? styles.borderFocused : (error ? styles.borderError : styles.borderNormal)
        ]}
      >
        {icon && <View style={styles.iconWrapper}>{icon}</View>}
        
        <TextInput
          ref={ref}
          style={styles.textInput}
          placeholderTextColor="#9ca3af"
          autoCapitalize="none"
          onFocus={(e) => {
            setIsFocused(true);
            if (onFocus) onFocus(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            if (onBlur) onBlur(e);
          }}
          {...props}
        />
        
        {rightIcon && (
          <TouchableOpacity 
            onPress={onRightIconPress} 
            disabled={!onRightIconPress}
            style={styles.rightIconWrapper}
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
      
      {error ? (
        <Text className="mt-1 ml-1 text-xs font-medium text-red-500">
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  inputRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54, // Fixed explicit height keeps Android form layout completely stationary
    borderWidth: 1,
    backgroundColor: '#f9fafb', // fallback bg-gray-50
  },
  textInput: {
    flex: 1,
    color: '#1f2937', // text-gray-800
    fontSize: 16,
    paddingVertical: 0,
    marginVertical: 0,
  },
  borderNormal: {
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  borderFocused: {
    borderColor: '#22c55e',
    backgroundColor: '#ffffff',
  },
  borderError: {
    borderColor: '#ef4444',
    backgroundColor: '#ffffff',
  },
  iconWrapper: {
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightIconWrapper: {
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
});

InputComponent.displayName = 'Input';

export const Input = memo(InputComponent);
export default Input;