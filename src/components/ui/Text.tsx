import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';

type Variant = 'h1' | 'h2' | 'h3' | 'h4' | 'subtitle' | 'body' | 'bodySemibold' | 'caption' | 'small' | 'button' | 'label';

interface TextProps extends RNTextProps {
  variant?: Variant;
  color?: string;
}

const variantStyles: Record<Variant, string> = {
  h1: 'text-[32px] leading-[40px] font-extrabold tracking-tight',
  h2: 'text-[28px] leading-[36px] font-extrabold tracking-tight',
  h3: 'text-[24px] leading-[32px] font-bold',
  h4: 'text-[20px] leading-[28px] font-bold',
  subtitle: 'text-base leading-6 font-semibold',
  body: 'text-[15px] leading-[22px] font-normal',
  bodySemibold: 'text-[15px] leading-[22px] font-semibold',
  caption: 'text-[13px] leading-[18px] font-medium',
  small: 'text-[11px] leading-[16px] font-semibold tracking-wider uppercase',
  button: 'text-base leading-6 font-bold',
  label: 'text-sm leading-5 font-semibold',
};

export const Text: React.FC<TextProps> = ({
  variant = 'body',
  className = '',
  style,
  ...props
}) => {
  return (
    <RNText
      className={`text-gray-900 dark:text-gray-100 ${variantStyles[variant]} ${className}`}
      style={style}
      {...props}
    />
  );
};

export default Text;
