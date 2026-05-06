// eBatwa — CreateWalletScreen — Premium Mnemonic Display
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Animated, Platform,
} from 'react-native';
import { colors } from '../theme/colors';
import { GradientButton } from '../components/GradientButton';
import { generateWallet, savePrivateKey, saveMnemonic, markWalletExists } from '../crypto/keystore';

export function CreateWalletScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const [mnemonic, setMnemonic] = useState<string[]>([]);
  const [privateKey, setPrivateKey] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Animations
  const headerFade = useRef(new Animated.Value(0)).current;
  const gridFade = useRef(new Animated.Value(0)).current;
  const gridSlide = useRef(new Animated.Value(20)).current;
  const bottomFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    generateWallet().then((wallet) => {
      setMnemonic(wallet.mnemonic.split(' '));
      setPrivateKey(wallet.privateKey);
      setLoading(false);
      // Animate in
      Animated.sequence([
        Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.parallel([
          Animated.timing(gridFade, { toValue: 1, duration: 600, useNativeDriver: true }),
          Animated.timing(gridSlide, { toValue: 0, duration: 600, useNativeDriver: true }),
        ]),
        Animated.timing(bottomFade, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]).start();
    }).catch((e) => {
      setError(e?.message || 'Failed to generate wallet');
      setLoading(false);
    });
  }, [headerFade, gridFade, gridSlide, bottomFade]);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      setError(null);
      await savePrivateKey(privateKey);
      await saveMnemonic(mnemonic.join(' '));
      await markWalletExists();
      navigation.reset({ index: 0, routes: [{ name: 'BiometricSetup' }] });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to save wallet');
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" />

      {/* Back nav */}
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      {/* Header */}
      <Animated.View style={[styles.headerSection, { opacity: headerFade }]}>
        <Text style={styles.stepLabel}>STEP 1 OF 2</Text>
        <Text style={styles.title}>Your Recovery{'\n'}Phrase</Text>
        <Text style={styles.subtitle}>
          Write down these 12 words in order and store them somewhere safe. This is the only way to recover your wallet.
        </Text>
      </Animated.View>

      {/* Warning */}
      <Animated.View style={[styles.warning, { opacity: headerFade }]}>
        <View style={styles.warningDot} />
        <Text style={styles.warningText}>
          Never share your seed phrase. eBatwa will never ask for it.
        </Text>
      </Animated.View>

      {/* Mnemonic Grid */}
      <Animated.View style={[styles.grid, { opacity: gridFade, transform: [{ translateY: gridSlide }] }]}>
        {mnemonic.map((word, i) => (
          <View key={i} style={styles.wordPill}>
            <Text style={styles.wordNumber}>{String(i + 1).padStart(2, '0')}</Text>
            <Text style={styles.wordText}>{word}</Text>
          </View>
        ))}
      </Animated.View>

      {/* Confirmation */}
      <Animated.View style={[styles.bottomSection, { opacity: bottomFade }]}>
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setConfirmed(!confirmed)}
          activeOpacity={0.7}
        >
          <View style={[styles.checkBox, confirmed && styles.checkBoxChecked]}>
            {confirmed && <Text style={styles.checkMark}>✓</Text>}
          </View>
          <Text style={styles.checkLabel}>
            I have written these down and stored them safely
          </Text>
        </TouchableOpacity>

        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <GradientButton
          title="Continue to Security Setup"
          onPress={handleConfirm}
          disabled={!confirmed || loading}
          loading={loading}
          style={{ width: '100%', marginTop: 20 }}
        />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: 24,
    paddingTop: Platform.OS === 'web' ? 40 : 56,
    maxWidth: 520,
    alignSelf: 'center',
    width: '100%',
  },

  backBtn: { marginBottom: 24 },
  backText: { color: colors.accentSecondary, fontSize: 15, fontWeight: '600' },

  headerSection: { marginBottom: 24 },
  stepLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentSecondary,
    letterSpacing: 3,
    marginBottom: 12,
  },
  title: {
    fontSize: Platform.OS === 'web' ? 40 : 32,
    fontWeight: '900',
    color: colors.textPrimary,
    lineHeight: Platform.OS === 'web' ? 48 : 40,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textMuted,
    lineHeight: 24,
  },

  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,45,45,0.06)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,45,45,0.15)',
  },
  warningDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    marginRight: 12,
  },
  warningText: {
    color: colors.danger,
    fontSize: 13,
    flex: 1,
    lineHeight: 20,
    fontWeight: '500',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 28,
  },
  wordPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    width: '47%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  wordNumber: {
    color: colors.accentSecondary,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
    width: 24,
    opacity: 0.7,
  },
  wordText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  bottomSection: {},
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,90,31,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  checkBoxChecked: {
    backgroundColor: colors.accentSecondary,
    borderColor: colors.accentSecondary,
  },
  checkMark: { color: '#fff', fontSize: 14, fontWeight: '800' },
  checkLabel: {
    color: colors.textMuted,
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },

  errorBox: {
    backgroundColor: 'rgba(255,45,45,0.08)',
    borderRadius: 10,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,45,45,0.2)',
  },
  errorText: { color: colors.danger, fontSize: 13, textAlign: 'center' },
});
