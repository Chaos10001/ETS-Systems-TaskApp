import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { Ionicons } from '@expo/vector-icons';
import { BoldText } from './text';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  icon,
  iconPosition = 'left',
  fullWidth = false,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      tension: 300,
      friction: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 300,
      friction: 4,
    }).start();
  };

  const getButtonConfig = () => {
    switch (variant) {
      case 'primary':
        return {
          colors: ['#6366f1', '#8b5cf6'],
          textColor: '#ffffff',
          borderColor: 'transparent',
        };
      case 'secondary':
        return {
          colors: ['#10b981', '#059669'],
          textColor: '#ffffff',
          borderColor: 'transparent',
        };
      case 'danger':
        return {
          colors: ['#ef4444', '#dc2626'],
          textColor: '#ffffff',
          borderColor: 'transparent',
        };
      case 'outline':
        return {
          colors: ['transparent', 'transparent'],
          textColor: '#6366f1',
          borderColor: '#6366f1',
        };
      case 'ghost':
        return {
          colors: ['rgba(99, 102, 241, 0.1)', 'rgba(139, 92, 246, 0.1)'],
          textColor: '#6366f1',
          borderColor: 'transparent',
        };
      default:
        return {
          colors: ['#6366f1', '#8b5cf6'],
          textColor: '#ffffff',
          borderColor: 'transparent',
        };
    }
  };

  const getSizeConfig = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: hp('1%'),
          paddingHorizontal: wp('4%'),
          iconSize: 16,
          fontSize: 'sm' as const,
        };
      case 'large':
        return {
          paddingVertical: hp('2%'),
          paddingHorizontal: wp('8%'),
          iconSize: 24,
          fontSize: 'lg' as const,
        };
      default:
        return {
          paddingVertical: hp('1.5%'),
          paddingHorizontal: wp('6%'),
          iconSize: 20,
          fontSize: 'md' as const,
        };
    }
  };

  const config = getButtonConfig();
  const sizeConfig = getSizeConfig();

  const renderContent = () => (
    <>
      {icon && iconPosition === 'left' && (
        <Ionicons
          name={icon as any}
          size={sizeConfig.iconSize}
          color={disabled ? '#9ca3af' : config.textColor}
          style={styles.iconLeft}
        />
      )}
      
      <BoldText
        size={sizeConfig.fontSize}
        color={disabled ? '#9ca3af' : config.textColor}
        style={styles.buttonText}
      >
        {loading ? 'Loading...' : title}
      </BoldText>
      
      {icon && iconPosition === 'right' && (
        <Ionicons
          name={icon as any}
          size={sizeConfig.iconSize}
          color={disabled ? '#9ca3af' : config.textColor}
          style={styles.iconRight}
        />
      )}
    </>
  );

  if (variant === 'outline' || variant === 'ghost') {
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          style={[
            styles.button,
            {
              paddingVertical: sizeConfig.paddingVertical,
              paddingHorizontal: sizeConfig.paddingHorizontal,
              borderColor: config.borderColor,
              borderWidth: variant === 'outline' ? 2 : 0,
              backgroundColor: variant === 'ghost' ? config.colors[0] : 'transparent',
            },
            fullWidth && styles.fullWidth,
            disabled && styles.disabled,
            style,
          ]}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled || loading}
          activeOpacity={0.8}
        >
          {renderContent()}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.buttonContainer, fullWidth && styles.fullWidth, style]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={disabled ? ['#e5e7eb', '#e5e7eb'] : config.colors}
          style={[
            styles.button,
            {
              paddingVertical: sizeConfig.paddingVertical,
              paddingHorizontal: sizeConfig.paddingHorizontal,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {renderContent()}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  buttonText: {
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: wp('2%'),
  },
  iconRight: {
    marginLeft: wp('2%'),
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  disabled: {
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
});