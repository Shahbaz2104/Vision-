import React from 'react';
import { View, Text } from 'react-native';
import { Button } from '../ui/Button';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <View className="flex-1 items-center justify-center px-10 py-12">
      <View className="w-20 h-20 rounded-full bg-gray-50 dark:bg-gray-800 items-center justify-center mb-5">
        {icon}
      </View>
      <Text className="text-xl font-bold text-gray-800 dark:text-gray-100 text-center mb-2">
        {title}
      </Text>
      <Text className="text-sm font-medium text-gray-400 dark:text-gray-400 text-center leading-5 mb-6">
        {description}
      </Text>
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="outline"
          fullWidth={false}
          size="sm"
        />
      )}
    </View>
  );
};

export default EmptyState;
