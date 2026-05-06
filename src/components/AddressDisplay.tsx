// eBatwa — AddressDisplay Component
// Shows a truncated address with copy-on-press + toast feedback.

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';
import { formatAddress } from '../utils/format';
import { useClipboard } from '../hooks/useClipboard';

interface AddressDisplayProps {
  address: string;
  chars?: number;
  showFull?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export function AddressDisplay({
  address,
  chars = 6,
  showFull = false,
  size = 'medium',
}: AddressDisplayProps): React.JSX.Element {
  const { copied, copyToClipboard } = useClipboard();

  const fontSize = size === 'large' ? 16 : size === 'small' ? 12 : 14;

  return (
    <TouchableOpacity
      onPress={() => copyToClipboard(address)}
      activeOpacity={0.6}
    >
      <View style={styles.container}>
        <Text
          style={[styles.address, { fontSize }]}
          numberOfLines={showFull ? undefined : 1}
        >
          {showFull ? address : formatAddress(address, chars)}
        </Text>
        <Text style={styles.copyIcon}>{copied ? '✓' : '⧉'}</Text>
      </View>
      {copied && <Text style={styles.copiedToast}>Copied!</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  address: {
    color: colors.textMuted,
    fontFamily: 'SpaceMono',
    flex: 1,
  },
  copyIcon: {
    color: colors.accentSecondary,
    fontSize: 16,
    marginLeft: 8,
  },
  copiedToast: {
    color: colors.success,
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
});
