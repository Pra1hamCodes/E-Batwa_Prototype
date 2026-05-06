// eBatwa — BiometricSetupScreen
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, StatusBar, Platform } from 'react-native';
import { colors } from '../theme/colors';
import { GradientButton } from '../components/GradientButton';
import { useBiometric } from '../hooks/useBiometric';
import { useWalletStore } from '../store/walletStore';

export function BiometricSetupScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const { biometricInfo, isAuthenticating, error, checkSupport, authenticate } = useBiometric();
  const initWallet = useWalletStore((s) => s.initWallet);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const init = async () => {
      const info = await checkSupport();
      setInitializing(false);

      // On web or devices without biometrics, auto-proceed
      if (Platform.OS === 'web' || !info.available) {
        await initWallet();
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
      }
    };
    init();
  }, [checkSupport, initWallet, navigation]);

  const handleAuth = async () => {
    const success = await authenticate('Unlock eBatwa wallet');
    if (success) {
      await initWallet();
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    }
  };

  const biometricLabel = biometricInfo?.type === 'face' ? 'Face ID' : biometricInfo?.type === 'fingerprint' ? 'Fingerprint' : 'Passcode';

  // Show loading while checking biometric support
  if (initializing) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar barStyle="light-content" />
        <Text style={styles.title}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.hero}>
        <View style={styles.iconCircle}><Text style={styles.icon}>🔐</Text></View>
        <Text style={styles.title}>Secure Your Wallet</Text>
        <Text style={styles.subtitle}>Use {biometricLabel} to protect your wallet. This is required every time you send a transaction or view sensitive data.</Text>
      </View>
      {error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}
      <GradientButton title={`Enable ${biometricLabel}`} onPress={handleAuth} loading={isAuthenticating} style={{ width: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: 'center' },
  hero: { alignItems: 'center', marginBottom: 40 },
  iconCircle: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.surfaceLight, alignItems: 'center', justifyContent: 'center', marginBottom: 24, borderWidth: 1, borderColor: colors.border },
  icon: { fontSize: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 },
  subtitle: { fontSize: 15, color: colors.textMuted, textAlign: 'center', lineHeight: 22 },
  errorBox: { backgroundColor: 'rgba(255,45,45,0.1)', borderRadius: 12, padding: 14, marginBottom: 20 },
  errorText: { color: colors.danger, fontSize: 13, textAlign: 'center' },
});
