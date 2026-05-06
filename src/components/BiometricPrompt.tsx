// eBatwa — BiometricPrompt Component
import React from 'react';
import { View, Text, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import { colors } from '../theme/colors';
import { GradientButton } from './GradientButton';

interface BiometricPromptProps {
  visible: boolean;
  reason: string;
  isAuthenticating: boolean;
  error: string | null;
  onRetry: () => void;
  onCancel: () => void;
}

export function BiometricPrompt({ visible, reason, isAuthenticating, error, onRetry, onCancel }: BiometricPromptProps): React.JSX.Element {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.iconContainer}><Text style={styles.icon}>🔐</Text></View>
          <Text style={styles.title}>Authentication Required</Text>
          <Text style={styles.reason}>{reason}</Text>
          {isAuthenticating && <ActivityIndicator color={colors.accentSecondary} size="large" style={{ marginBottom: 24 }} />}
          {error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}
          <View style={{ width: '100%', gap: 16, alignItems: 'center' }}>
            <GradientButton title={error ? 'Try Again' : 'Authenticate'} onPress={onRetry} loading={isAuthenticating} />
            <Text style={styles.cancelText} onPress={onCancel}>Cancel</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center', padding: 32 },
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: 32, width: '100%', alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  iconContainer: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surfaceLight, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  icon: { fontSize: 32 },
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: '700', marginBottom: 8 },
  reason: { color: colors.textMuted, fontSize: 14, textAlign: 'center', marginBottom: 24 },
  errorBox: { backgroundColor: 'rgba(255,45,45,0.1)', borderRadius: 12, padding: 12, marginBottom: 20, width: '100%' },
  errorText: { color: colors.danger, fontSize: 13, textAlign: 'center' },
  cancelText: { color: colors.textMuted, fontSize: 14, padding: 8 },
});
