// eBatwa — BalanceText Component
// Large mono balance display with currency switcher.

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { formatBalance, formatUSD } from '../utils/format';

interface BalanceTextProps {
  balance: string;
  balanceUSD: number;
  symbol: string;
}

export function BalanceText({
  balance,
  balanceUSD,
  symbol,
}: BalanceTextProps): React.JSX.Element {
  const [showUSD, setShowUSD] = useState(false);

  return (
    <TouchableOpacity
      onPress={() => setShowUSD(!showUSD)}
      activeOpacity={0.8}
    >
      <View style={styles.container}>
        {showUSD ? (
          <>
            <Text style={styles.balance}>{formatUSD(balanceUSD)}</Text>
            <Text style={styles.subtitle}>
              {formatBalance(balance, 4)} {symbol}
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.balance}>
              {formatBalance(balance, 6)} <Text style={styles.symbol}>{symbol}</Text>
            </Text>
            <Text style={styles.subtitle}>≈ {formatUSD(balanceUSD)}</Text>
          </>
        )}
        <Text style={styles.toggleHint}>Tap to switch</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  balance: {
    color: colors.textPrimary,
    fontSize: 38,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
    letterSpacing: -1,
  },
  symbol: {
    fontSize: 24,
    color: colors.textMuted,
    fontWeight: '400',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 16,
    marginTop: 4,
    fontFamily: 'SpaceMono',
  },
  toggleHint: {
    color: colors.textDimmed,
    fontSize: 10,
    marginTop: 6,
  },
});
