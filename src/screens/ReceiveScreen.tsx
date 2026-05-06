// eBatwa — ReceiveScreen
import React from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { colors } from '../theme/colors';
import { useWalletStore } from '../store/walletStore';
import { AddressDisplay } from '../components/AddressDisplay';
import { NetworkBadge } from '../components/NetworkBadge';
import { GradientButton } from '../components/GradientButton';

export function ReceiveScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const { address, network } = useWalletStore();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Text style={styles.title}>Receive</Text>
      <View style={styles.qrContainer}>
        {address ? (
          <View style={styles.qrBox}>
            <QRCode value={address} size={200} backgroundColor={colors.surface} color={colors.accentSecondary} />
            <Text style={styles.qrNote}>Scan to send {network.nativeCurrency.symbol}</Text>
          </View>
        ) : (
          <View style={styles.qrBox}>
            <Text style={styles.qrPlaceholder}>No address</Text>
            <Text style={styles.qrNote}>Load a wallet to display QR</Text>
          </View>
        )}
      </View>
      <View style={styles.addressSection}>
        <Text style={styles.label}>Your Address</Text>
        {address && <AddressDisplay address={address} showFull size="small" />}
      </View>
      <View style={styles.networkSection}><NetworkBadge networkName={network.name} /></View>
      <GradientButton title="Done" onPress={() => navigation.goBack()} style={{ marginTop: 32 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, paddingTop: 60, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, marginBottom: 32 },
  qrContainer: { marginBottom: 32 },
  qrBox: { width: 220, height: 220, backgroundColor: colors.surface, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.accentSecondary },
  qrPlaceholder: { color: colors.accentSecondary, fontSize: 48, fontWeight: '900' },
  qrNote: { color: colors.textMuted, fontSize: 12, marginTop: 8 },
  addressSection: { width: '100%' },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600', marginBottom: 8 },
  networkSection: { marginTop: 20 },
});
