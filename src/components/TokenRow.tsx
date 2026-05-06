// eBatwa — TokenRow Component
// Displays a token with logo, name, balance, and 24h change.

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Token } from '../types';
import { colors } from '../theme/colors';
import { formatBalance, formatUSD, formatChange } from '../utils/format';

interface TokenRowProps {
  token: Token;
  onPress?: () => void;
}

export function TokenRow({ token, onPress }: TokenRowProps): React.JSX.Element {
  const changeColor = token.change24h >= 0 ? colors.success : colors.danger;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      {/* Token logo circle */}
      <View style={[styles.logo, { backgroundColor: token.logoColor }]}>
        <Text style={styles.logoText}>{token.symbol.charAt(0)}</Text>
      </View>

      {/* Token info */}
      <View style={styles.info}>
        <Text style={styles.name}>{token.name}</Text>
        <Text style={styles.symbol}>{token.symbol}</Text>
      </View>

      {/* Balance */}
      <View style={styles.balanceContainer}>
        <Text style={styles.balance}>
          {formatBalance(token.balance)} {token.symbol}
        </Text>
        <View style={styles.valueRow}>
          <Text style={styles.usdValue}>{formatUSD(token.balanceUSD)}</Text>
          <Text style={[styles.change, { color: changeColor }]}>
            {formatChange(token.change24h)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  symbol: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  balanceContainer: {
    alignItems: 'flex-end',
  },
  balance: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'SpaceMono',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  usdValue: {
    color: colors.textMuted,
    fontSize: 13,
    marginRight: 6,
  },
  change: {
    fontSize: 12,
    fontWeight: '600',
  },
});
