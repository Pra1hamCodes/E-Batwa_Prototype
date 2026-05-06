// eBatwa — OutlineButton — Secondary CTA
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, Platform } from 'react-native';
import { colors } from '../theme/colors';

interface OutlineButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}

export function OutlineButton({ title, onPress, disabled = false, style }: OutlineButtonProps): React.JSX.Element {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.text, disabled && styles.textDisabled]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'transparent',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,90,31,0.25)',
    ...(Platform.OS === 'web'
      ? { cursor: 'pointer', transition: 'all 0.2s ease' }
      : {}),
  },
  disabled: { opacity: 0.4 },
  text: {
    color: colors.accentSecondary,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  textDisabled: { opacity: 0.5 },
});
