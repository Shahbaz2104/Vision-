import React from 'react';
import { View, ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ScreenWrapperProps extends ViewProps {
  safe?: boolean;
  bg?: string;
}

export const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  safe = true,
  bg = 'bg-gray-50 dark:bg-gray-950',
  className = '',
  ...props
}) => {
  const Container = safe ? SafeAreaView : View;
  return (
    <Container className={`flex-1 ${bg} ${className}`} {...props}>
      {children}
    </Container>
  );
};

export default ScreenWrapper;
