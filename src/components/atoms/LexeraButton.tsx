import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle
} from 'react-native';

// Define valid variants for better IDE autocompletion
type ButtonVariant = 'primary' | 'secondary' | 'error' | 'outline';

interface LexeraButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export const LexeraButton = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: LexeraButtonProps) => {
  const isInteractionDisabled = loading || disabled;

  // Determine indicator color based on variant
  const loaderColor = variant === 'outline' ? '#4f46e5' : '#ffffff';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles[variant],
        isInteractionDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isInteractionDisabled}
      activeOpacity={0.8}>
      {loading ? (
        <ActivityIndicator color={loaderColor} />
      ) : (
        <Text
          style={[styles.text, variant === 'outline' && styles.textOutline]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 12,
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    minHeight: 56, // Ensures consistent height between loading/text states
  },
  // Variants
  primary: { backgroundColor: '#4f46e5' },
  secondary: { backgroundColor: '#1e293b' },
  error: { backgroundColor: '#dc2626' }, // Slightly more standard "error" red
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  // States
  disabled: {
    opacity: 0.5,
  },
  // Text Styles
  text: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  textOutline: {
    color: '#4f46e5',
  },
});
