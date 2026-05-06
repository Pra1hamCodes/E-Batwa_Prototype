import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { useIsFocused } from '@react-navigation/native';
import { colors } from '../theme/colors';

export function ScanQRCodeScreen({ navigation, route }: { navigation: any; route: any }) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    (async () => {
      try {
        const { status } = await BarCodeScanner.requestPermissionsAsync();
        setHasPermission(status === 'granted');
      } catch (e) {
        setHasPermission(false);
      }
    })();
  }, []);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);

    const onScan = route?.params?.onScan;
    if (onScan && typeof onScan === 'function') {
      try {
        onScan(data);
      } catch (e) {
        // swallow
      }
    }

    Alert.alert('Scanned', data, [
      { text: 'Use', onPress: () => navigation.goBack() },
      { text: 'Cancel', onPress: () => { setScanned(false); } }
    ]);
  };

  if (hasPermission === null) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>No access to camera</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.button}>
          <Text style={styles.buttonText}>Close</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isFocused && (
        <BarCodeScanner
          onBarCodeScanned={handleBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
        />
      )}

      <View style={styles.overlayTop} />
      <View style={styles.middleRow}>
        <View style={styles.overlaySide} />
        <View style={styles.scanBox} />
        <View style={styles.overlaySide} />
      </View>
      <View style={styles.overlayBottom}>
        <Text style={styles.instruction}>Point the camera at a wallet QR code or address</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.button, { marginTop: 12 }]}> 
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  text: { color: colors.textPrimary },
  overlayTop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  middleRow: { flexDirection: 'row', height: 260 },
  overlaySide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  scanBox: { width: 260, height: 260, borderWidth: 2, borderColor: colors.accentSecondary, borderRadius: 12, backgroundColor: 'transparent' },
  overlayBottom: { flex: 1, alignItems: 'center', paddingTop: 16, backgroundColor: 'rgba(0,0,0,0.6)' },
  instruction: { color: colors.textMuted, fontSize: 13, textAlign: 'center', paddingHorizontal: 24 },
  button: { marginTop: 8, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: colors.surface, borderRadius: 8 },
  buttonText: { color: colors.textPrimary, fontWeight: '700' },
});

export default ScanQRCodeScreen;
