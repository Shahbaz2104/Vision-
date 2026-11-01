import React from 'react';
import { View } from 'react-native';

type SpacerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';

const spacingMap: Record<SpacerSize, number> = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20,
  '2xl': 24, '3xl': 32, '4xl': 40, '5xl': 48,
};

interface SpacerProps {
  size?: SpacerSize | number;
  horizontal?: boolean;
}

export const Spacer: React.FC<SpacerProps> = ({ size = 'md', horizontal = false }) => {
  const value = typeof size === 'number' ? size : spacingMap[size];
  return <View style={horizontal ? { width: value } : { height: value }} />;
};

export default Spacer;