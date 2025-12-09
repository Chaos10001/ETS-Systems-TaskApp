import React, { useState } from 'react';
import {
  TextInput,
  View,
  StyleSheet,
  ViewStyle,
  TextInputProps,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { Ionicons } from '@expo/vector-icons';
import { RegularText, MediumText } from './text';

interface CustomTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  style?: ViewStyle;
  inputStyle?: ViewStyle;
  multiline?: boolean;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  showCharCount?: boolean;
  maxLength?: number;
  required?: boolean;
}

export const CustomTextInput: React.FC<CustomTextInputProps> = ({
  label,
  error,
  hint,
  style,
  inputStyle,
  multiline = false,
  leftIcon,
  rightIcon,
  onRightIconPress,
  showCharCount = false,
  maxLength,
  required = false,
  value = '',
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const animatedValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: focused || value.length > 0 ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [focused, value.length]);

  const handleFocus = () => {
    setFocused(true);
    props.onFocus && props.onFocus({} as any);
  };

  const handleBlur = () => {
    setFocused(false);
    props.onBlur && props.onBlur({} as any);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const isPasswordField = props.secureTextEntry;
  const borderColor = error ? '#ef4444' : focused ? '#6366f1' : '#e5e7eb';
  const shadowColor = error ? '#ef4444' : focused ? '#6366f1' : '#000';

  return (
    <View style={[styles.container, style]}>
      {/* Label */}
      {label && (
        <View style={styles.labelContainer}>
          <MediumText size="sm" color="#374151" style={styles.label}>
            {label}
            {required && <RegularText color="#ef4444"> *</RegularText>}
          </MediumText>
        </View>
      )}

      {/* Input Container */}
      <View
        style={[
          styles.inputContainer,
          multiline && styles.multilineContainer,
          {
            borderColor,
            shadowColor,
            shadowOpacity: focused ? 0.15 : 0.05,
          },
        ]}
      >
        {/* Left Icon */}
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            <Ionicons
              name={leftIcon as any}
              size={20}
              color={focused ? '#6366f1' : '#9ca3af'}
            />
          </View>
        )}

        {/* Text Input */}
        <TextInput
          style={[
            styles.textInput,
            multiline && styles.multilineInput,
            leftIcon && styles.inputWithLeftIcon,
            (rightIcon || isPasswordField) && styles.inputWithRightIcon,
            inputStyle,
          ]}
          placeholderTextColor="#9ca3af"
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={isPasswordField && !showPassword}
          value={value}
          maxLength={maxLength}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          {...props}
        />

        {/* Right Icon */}
        {(rightIcon || isPasswordField) && (
          <TouchableOpacity
            style={styles.rightIconContainer}
            onPress={isPasswordField ? togglePasswordVisibility : onRightIconPress}
            disabled={!isPasswordField && !onRightIconPress}
          >
            <Ionicons
              name={
                isPasswordField
                  ? showPassword
                    ? 'eye-off-outline'
                    : 'eye-outline'
                  : (rightIcon as any)
              }
              size={20}
              color={focused ? '#6366f1' : '#9ca3af'}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#ef4444" />
            <RegularText size="xs" color="#ef4444" style={styles.errorText}>
              {error}
            </RegularText>
          </View>
        )}

        {/* Hint */}
        {hint && !error && (
          <RegularText size="xs" color="#9ca3af" style={styles.hintText}>
            {hint}
          </RegularText>
        )}

        {/* Character Count */}
        {showCharCount && maxLength && (
          <RegularText
            size="xs"
            color={value.length > maxLength * 0.9 ? '#ef4444' : '#9ca3af'}
            style={styles.charCount}
          >
            {value.length}/{maxLength}
          </RegularText>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: hp('2%'),
  },
  labelContainer: {
    marginBottom: hp('0.8%'),
  },
  label: {
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowRadius: 4,
    elevation: 2,
    minHeight: hp('6%'),
  },
  multilineContainer: {
    alignItems: 'flex-start',
    minHeight: hp('12%'),
  },
  leftIconContainer: {
    paddingLeft: wp('4%'),
    paddingRight: wp('2%'),
  },
  textInput: {
    flex: 1,
    paddingVertical: hp('1.5%'),
    paddingHorizontal: wp('4%'),
    fontSize: 16,
    color: '#1f2937',
    fontWeight: '400',
  },
  multilineInput: {
    paddingTop: hp('1.5%'),
    textAlignVertical: 'top',
    minHeight: hp('8%'),
  },
  inputWithLeftIcon: {
    paddingLeft: wp('1%'),
  },
  inputWithRightIcon: {
    paddingRight: wp('1%'),
  },
  rightIconContainer: {
    paddingLeft: wp('2%'),
    paddingRight: wp('4%'),
    paddingVertical: hp('1%'),
  },
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: hp('0.5%'),
    minHeight: hp('2%'),
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  errorText: {
    marginLeft: wp('1%'),
    fontWeight: '500',
  },
  hintText: {
    flex: 1,
  },
  charCount: {
    fontWeight: '500',
  },
});