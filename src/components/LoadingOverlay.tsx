// eBatwa — LoadingOverlay Component
import React from 'react';
import { View, Text, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import { colors } from '../theme/colors';

interface LoadingOverlayProps { visible: boolean; message?: string; }

export function LoadingOverlay({ visible, message = 'Loading...' }: LoadingOverlayProps): React.JSX.Element {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <ActivityIndicator color={colors.accentSecondary} size="large" />
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: colors.border, minWidth: 200 },
  message: { color: colors.textPrimary, fontSize: 15, marginTop: 16, fontWeight: '500' },
});
