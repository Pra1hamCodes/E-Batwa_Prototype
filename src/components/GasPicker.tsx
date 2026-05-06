// eBatwa — GasPicker Component
// Three-tier gas selector: Slow / Standard / Fast.

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { GasTier } from '../types';
import { colors } from '../theme/colors';

interface GasPickerProps {
  tiers: GasTier[];
  selectedTier: 'Slow' | 'Standard' | 'Fast';
  onSelect: (tier: GasTier) => void;
}

export function GasPicker({
  tiers,
  selectedTier,
  onSelect,
}: GasPickerProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Gas Fee</Text>
      <View style={styles.tiers}>
        {tiers.map((tier) => {
          const isSelected = tier.label === selectedTier;
          return (
            <TouchableOpacity
              key={tier.label}
              style={[styles.tier, isSelected && styles.tierSelected]}
              onPress={() => onSelect(tier)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.tierLabel,
                  isSelected && styles.tierLabelSelected,
                ]}
              >
                {tier.label}
              </Text>
              <Text style={styles.tierGwei}>{tier.gwei} Gwei</Text>
              <Text style={styles.tierTime}>{tier.estimatedTime}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  label: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  tiers: {
    flexDirection: 'row',
    gap: 10,
  },
  tier: {
    flex: 1,
    backgroundColor: colors.surfaceLight,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tierSelected: {
    borderColor: colors.accentSecondary,
    backgroundColor: 'rgba(255,90,31,0.08)',
  },
  tierLabel: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  tierLabelSelected: {
    color: colors.accentSecondary,
  },
  tierGwei: {
    color: colors.textMuted,
    fontSize: 12,
    fontFamily: 'SpaceMono',
  },
  tierTime: {
    color: colors.textDimmed,
    fontSize: 11,
    marginTop: 2,
  },
});
