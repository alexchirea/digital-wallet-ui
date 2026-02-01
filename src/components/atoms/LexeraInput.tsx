import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  Platform,
} from 'react-native';

interface LexeraInputProps extends TextInputProps {
  label: string;
}

export const LexeraInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  ...props
}: LexeraInputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, isFocused && styles.inputFocused]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        // Ensures web accessibility and mobile behavior alignment
        underlineColorAndroid="transparent"
        {...props}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#e2e8f0',
    borderRadius: 12,
    borderWidth: 1.5, // Slightly thicker for a premium feel
    color: '#1e293b',
    fontSize: 16,
    padding: Platform.OS === 'ios' ? 16 : 12,
    transitionProperty: 'border-color', // Smooth for Web
    transitionDuration: '0.2s',
  } as any, // Cast to any for web-specific properties if necessary
  inputFocused: {
    borderColor: '#4f46e5',
    backgroundColor: '#fff',
    // Subtle shadow on focus for iOS/Web
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});
