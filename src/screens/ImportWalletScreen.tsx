// eBatwa — ImportWalletScreen
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Alert, TouchableOpacity, StatusBar } from 'react-native';
import { colors } from '../theme/colors';
import { GradientButton } from '../components/GradientButton';
import { OutlineButton } from '../components/OutlineButton';
import { importFromMnemonic, importFromPrivateKey, savePrivateKey, saveMnemonic, markWalletExists } from '../crypto/keystore';
import { isValidMnemonic, isValidPrivateKey } from '../utils/validate';

type Mode = 'seed' | 'key';

export function ImportWalletScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const [mode, setMode] = useState<Mode>('seed');
  const [words, setWords] = useState<string[]>(Array(12).fill(''));
  const [privateKeyInput, setPrivateKeyInput] = useState('');
  const [loading, setLoading] = useState(false);

  const isSeedValid = isValidMnemonic(words.join(' '));
  const isKeyValid = isValidPrivateKey(privateKeyInput);
  const canProceed = mode === 'seed' ? isSeedValid : isKeyValid;

  const handleWordChange = (index: number, value: string) => {
    const updated = [...words];
    if (value.includes(' ')) {
      const split = value.trim().split(/\s+/);
      split.forEach((w, i) => { if (index + i < 12) updated[index + i] = w.toLowerCase(); });
    } else {
      updated[index] = value.toLowerCase();
    }
    setWords(updated);
  };

  const handleImport = async () => {
    setLoading(true);
    try {
      if (mode === 'seed') {
        const phrase = words.join(' ');
        const result = await importFromMnemonic(phrase);
        await savePrivateKey(result.privateKey);
        await saveMnemonic(phrase);
      } else {
        const result = await importFromPrivateKey(privateKeyInput);
        await savePrivateKey(result.privateKey);
      }
      await markWalletExists();
      navigation.reset({ index: 0, routes: [{ name: 'BiometricSetup' }] });
    } catch (e) {
      Alert.alert('Import Failed', e instanceof Error ? e.message : 'Invalid input');
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <StatusBar barStyle="light-content" />
      <Text style={styles.title}>Import Wallet</Text>
      <View style={styles.modeToggle}>
        <TouchableOpacity style={[styles.modeBtn, mode === 'seed' && styles.modeBtnActive]} onPress={() => setMode('seed')}><Text style={[styles.modeBtnText, mode === 'seed' && styles.modeBtnTextActive]}>Seed Phrase</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.modeBtn, mode === 'key' && styles.modeBtnActive]} onPress={() => setMode('key')}><Text style={[styles.modeBtnText, mode === 'key' && styles.modeBtnTextActive]}>Private Key</Text></TouchableOpacity>
      </View>

      {mode === 'seed' ? (
        <View style={styles.grid}>
          {words.map((word, i) => (
            <View key={i} style={styles.wordInput}>
              <Text style={styles.wordNum}>{i + 1}</Text>
              <TextInput style={styles.input} value={word} onChangeText={(v) => handleWordChange(i, v)} autoCapitalize="none" autoCorrect={false} placeholder="..." placeholderTextColor={colors.textDimmed} />
            </View>
          ))}
        </View>
      ) : (
        <TextInput style={styles.keyInput} value={privateKeyInput} onChangeText={setPrivateKeyInput} placeholder="Enter private key (0x...)" placeholderTextColor={colors.textDimmed} autoCapitalize="none" autoCorrect={false} secureTextEntry multiline={false} />
      )}

      <GradientButton title="Import Wallet" onPress={handleImport} disabled={!canProceed || loading} loading={loading} style={{ marginTop: 32, width: '100%' }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, marginBottom: 20 },
  modeToggle: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 12, padding: 4, marginBottom: 24 },
  modeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  modeBtnActive: { backgroundColor: colors.surfaceLight },
  modeBtnText: { color: colors.textDimmed, fontSize: 14, fontWeight: '600' },
  modeBtnTextActive: { color: colors.accentSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  wordInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceLight, borderRadius: 10, width: '31%', paddingHorizontal: 8, paddingVertical: 10, borderWidth: 1, borderColor: colors.border },
  wordNum: { color: colors.accentSecondary, fontSize: 11, fontWeight: '700', marginRight: 4, width: 16 },
  input: { flex: 1, color: colors.textPrimary, fontSize: 13, padding: 0 },
  keyInput: { backgroundColor: colors.surfaceLight, borderRadius: 12, padding: 16, color: colors.textPrimary, fontSize: 14, fontFamily: 'SpaceMono', borderWidth: 1, borderColor: colors.border },
});
