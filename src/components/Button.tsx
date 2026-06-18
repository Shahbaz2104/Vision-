import React, { useRef } from 'react';
import { 
  Text, 
  TouchableOpacity, 
  ActivityIndicator, 
  View, 
  GestureResponderEvent, 
  Animated 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { shadowMd } from '../utils/shadows';

interface ButtonProps {
  title: string;
  onPress: (event: GestureResponderEvent) => void;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  loading = false,
  variant = 'primary',
  disabled = false,
  icon,
  className = '',
}) => {
  // 💡 FIX: Wrapped in useRef so it doesn't crash the layout thread during re-renders
  const scaleValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const isButtonDisabled = disabled || loading;

  const renderContent = () => (
    <View className="flex-row items-center justify-center space-x-2">
      {loading ? (
        <ActivityIndicator 
          size="small" 
          color={variant === 'outline' ? '#22c55e' : '#ffffff'} 
        />
      ) : (
        <>
          {icon && <View className="mr-1">{icon}</View>}
          <Text 
            className={`font-semibold text-center text-base ${
              variant === 'outline' ? 'text-primary-600' : 'text-white'
            }`}
          >
            {title}
          </Text>
        </>
      )}
    </View>
  );

  const getGradientColors = () => {
    if (variant === 'primary') return ['#22c55e', '#15803d'];
    if (variant === 'secondary') return ['#0ea5e9', '#0369a1'];
    if (variant === 'danger') return ['#ef4444', '#b91c1c'];
    return ['#ffffff', '#ffffff'];
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isButtonDisabled}
        activeOpacity={0.8}
        style={[shadowMd, isButtonDisabled ? { opacity: 0.6 } : undefined]}
        className={`w-full rounded-2xl overflow-hidden ${className}`}
      >
        {variant === 'outline' ? (
          <View className="w-full py-4 border-2 border-primary-600 rounded-2xl bg-white items-center justify-center">
            {renderContent()}
          </View>
        ) : (
          <LinearGradient
            colors={getGradientColors() as any}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="w-full py-4 items-center justify-center"
          >
            {renderContent()}
          </LinearGradient>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default Button;