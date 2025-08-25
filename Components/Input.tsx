import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../../constants';

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  error?: string;
  disabled?: boolean;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'decimal-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  required?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  onBlur,
  onFocus,
  error,
  disabled = false,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoCorrect = false,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  leftIcon,
  rightIcon,
  onRightIconPress,
  style,
  inputStyle,
  labelStyle,
  required = false,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const handlePasswordToggle = () => {
    setShowPassword(!showPassword);
  };

  const getContainerStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderWidth: 1,
      borderRadius: BORDER_RADIUS.md,
      backgroundColor: COLORS.dark[900],
      borderColor: COLORS.dark[700],
    };

    if (isFocused) {
      baseStyle.borderColor = COLORS.primary[500];
    }

    if (error) {
      baseStyle.borderColor = COLORS.danger;
    }

    if (disabled) {
      baseStyle.opacity = 0.5;
      baseStyle.backgroundColor = COLORS.dark[800];
    }

    return baseStyle;
  };

  const getInputStyle = (): TextStyle => {
    return {
      ...TYPOGRAPHY.base,
      color: COLORS.dark[50],
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      minHeight: 44,
    };
  };

  const renderLabel = () => {
    if (!label) return null;

    return (
      <Text style={[styles.label, labelStyle]}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
    );
  };

  const renderLeftIcon = () => {
    if (!leftIcon) return null;

    return (
      <View style={styles.leftIconContainer}>
        <Ionicons 
          name={leftIcon as any} 
          size={20} 
          color={isFocused ? COLORS.primary[500] : COLORS.dark[400]} 
        />
      </View>
    );
  };

  const renderRightIcon = () => {
    // Password toggle icon
    if (secureTextEntry) {
      return (
        <TouchableOpacity 
          style={styles.rightIconContainer}
          onPress={handlePasswordToggle}
        >
          <Ionicons 
            name={showPassword ? 'eye-off' : 'eye'} 
            size={20} 
            color={COLORS.dark[400]} 
          />
        </TouchableOpacity>
      );
    }

    // Custom right icon
    if (rightIcon) {
      return (
        <TouchableOpacity 
          style={styles.rightIconContainer}
          onPress={onRightIconPress}
        >
          <Ionicons 
            name={rightIcon as any} 
            size={20} 
            color={COLORS.dark[400]} 
          />
        </TouchableOpacity>
      );
    }

    return null;
  };

  const renderError = () => {
    if (!error) return null;

    return (
      <Text style={styles.error}>
        {error}
      </Text>
    );
  };

  return (
    <View style={[styles.container, style]}>
      {renderLabel()}
      <View style={[styles.inputContainer, getContainerStyle()]}>
        {renderLeftIcon()}
        <TextInput
          style={[
            getInputStyle(),
            leftIcon && styles.inputWithLeftIcon,
            (rightIcon || secureTextEntry) && styles.inputWithRightIcon,
            inputStyle,
          ]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.dark[400]}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          editable={!disabled}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
        />
        {renderRightIcon()}
      </View>
      {renderError()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[200],
    marginBottom: SPACING.xs,
    fontWeight: '500',
  },
  required: {
    color: COLORS.danger,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftIconContainer: {
    paddingLeft: SPACING.md,
  },
  rightIconContainer: {
    paddingRight: SPACING.md,
  },
  inputWithLeftIcon: {
    paddingLeft: SPACING.xs,
  },
  inputWithRightIcon: {
    paddingRight: SPACING.xs,
  },
  error: {
    ...TYPOGRAPHY.sm,
    color: COLORS.danger,
    marginTop: SPACING.xs,
  },
});

export default Input;