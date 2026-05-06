// eBatwa — TransactionRow Component
// Displays a single transaction in the activity list.

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Transaction } from '../types';
import { colors } from '../theme/colors';
import { formatAddress, formatBalance, timeAgo } from '../utils/format';

interface TransactionRowProps {
  transaction: Transaction;
  onPress?: () => void;
}

export function TransactionRow({
  transaction,
  onPress,
}: TransactionRowProps): React.JSX.Element {
  const isSend = transaction.type === 'send';
  const isSwap = transaction.type === 'swap';
  const isPending = transaction.status === 'pending';

  const typeIcon = isSend ? '↑' : isSwap ? '⇄' : '↓';
  const typeColor = isSend
    ? colors.danger
    : isSwap
    ? colors.accentTertiary
    : colors.success;
  const typeLabel = isSend ? 'Sent' : isSwap ? 'Swapped' : 'Received';
  const amountColor = isSend ? colors.danger : colors.success;
  const amountPrefix = isSend ? '-' : '+';
  const displayAddress = isSend ? transaction.to : transaction.from;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      {/* Type icon */}
      <View style={[styles.iconContainer, { backgroundColor: `${typeColor}15` }]}>
        <Text style={[styles.icon, { color: typeColor }]}>{typeIcon}</Text>
      </View>

      {/* Transaction info */}
      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={styles.typeLabel}>{typeLabel}</Text>
          {isPending && <View style={styles.pendingDot} />}
          {isPending && (
            <Text style={styles.pendingText}>Pending</Text>
          )}
          {!isPending && (
            <Text style={styles.statusBadge}>
              {transaction.status === 'confirmed' ? '✓' : '✗'}
            </Text>
          )}
        </View>
        <Text style={styles.address}>{formatAddress(displayAddress, 6)}</Text>
      </View>

      {/* Amount */}
      <View style={styles.amountContainer}>
        <Text style={[styles.amount, { color: amountColor }]}>
          {amountPrefix}{formatBalance(transaction.value, 4)} {transaction.tokenSymbol}
        </Text>
        <Text style={styles.time}>{timeAgo(transaction.timestamp)}</Text>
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
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  address: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
    fontFamily: 'SpaceMono',
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'SpaceMono',
  },
  time: {
    color: colors.textDimmed,
    fontSize: 12,
    marginTop: 2,
  },
  pendingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accentTertiary,
    marginLeft: 8,
  },
  pendingText: {
    color: colors.accentTertiary,
    fontSize: 12,
    marginLeft: 4,
  },
  statusBadge: {
    color: colors.success,
    fontSize: 12,
    marginLeft: 6,
  },
});
