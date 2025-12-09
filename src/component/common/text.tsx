import React from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';

interface TextProps {
  children: React.ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  color?: string;
  style?: TextStyle;
  numberOfLines?: number;
  onPress?: () => void;
}

const getSizeValue = (size: string): number => {
  switch (size) {
    case 'xs':
      return 12; // ~1.5%
    case 'sm':
      return 14; // ~1.8%
    case 'md':
      return 16; // ~2.1%
    case 'lg':
      return 18; // ~2.4%
    case 'xl':
      return 20; // ~2.8%
    case '2xl':
      return 24; // ~3.2%
    default:
      return 16;
  }
};

export const BoldText: React.FC<TextProps> = ({
  children,
  size = 'md',
  color = '#1f2937',
  style,
  numberOfLines,
  onPress,
}) => {
  return (
    <Text
      style={[
        styles.boldText,
        {
          fontSize: getSizeValue(size),
          color,
        },
        style,
      ]}
      numberOfLines={numberOfLines}
      onPress={onPress}
    >
      {children}
    </Text>
  );
};

export const RegularText: React.FC<TextProps> = ({
  children,
  size = 'md',
  color = '#6b7280',
  style,
  numberOfLines,
  onPress,
}) => {
  return (
    <Text
      style={[
        styles.regularText,
        {
          fontSize: getSizeValue(size),
          color,
        },
        style,
      ]}
      numberOfLines={numberOfLines}
      onPress={onPress}
    >
      {children}
    </Text>
  );
};

export const MediumText: React.FC<TextProps> = ({
  children,
  size = 'md',
  color = '#374151',
  style,
  numberOfLines,
  onPress,
}) => {
  return (
    <Text
      style={[
        styles.mediumText,
        {
          fontSize: getSizeValue(size),
          color,
        },
        style,
      ]}
      numberOfLines={numberOfLines}
      onPress={onPress}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  boldText: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  mediumText: {
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  regularText: {
    fontWeight: '400',
    letterSpacing: 0.1,
  },
});
