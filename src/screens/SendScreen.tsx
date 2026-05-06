import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import tw from '../lib/tailwind';
import { useWalletStore } from '../store/walletStore';
import { MaterialIcons } from '@expo/vector-icons';
import { authenticateWithBiometric } from '../crypto/biometric';
import { parseUnits } from 'ethers';
import { formatUSD } from '../utils/format';
import { WebButton } from '../components/WebButton';

export function SendScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const { gasData, sendTransaction, network, balance, balanceUSD } = useWalletStore();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [gasTier, setGasTier] = useState<'slow' | 'standard' | 'fast'>('standard');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!recipient || !amount) {
      Alert.alert('Error', 'Please enter recipient and amount');
      return;
    }
    setLoading(true);
    try {
      const auth = await authenticateWithBiometric('Authenticate to sign transaction');
      if (!auth) throw new Error('Biometric authentication failed');
      
      const gasPrice = parseUnits(gasData[gasTier] || '0', 'gwei');
      const txHash = await sendTransaction(recipient, amount, gasPrice);
      Alert.alert('Transaction Sent', `Hash: ${txHash}`);
      navigation.navigate('Home');
    } catch (e) {
      Alert.alert('Transaction Failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={tw`flex-1 bg-background`}>
      <StatusBar barStyle="light-content" backgroundColor="#131313" />
      
      {/* Header */}
      <View style={tw`flex-row justify-between items-center px-6 pt-14 pb-4 bg-background/80 border-b border-white/10 z-50`}>
        <View style={tw`flex-row items-center gap-2`}>
          <TouchableOpacity onPress={() => navigation.navigate('Home')}>
            <MaterialIcons name="arrow-back" size={24} color={tw.color('primary')} />
          </TouchableOpacity>
          <Text style={tw`font-h2 text-2xl font-extrabold text-primary tracking-widest uppercase`}>EBATWA</Text>
        </View>
        <View style={tw`flex-row items-center gap-2`}>
          <Text style={tw`font-label-caps text-xs text-on-surface-variant`}>SEND ASSETS</Text>
          <MaterialIcons name="sensors" size={20} color={tw.color('primary')} />
        </View>
      </View>

      <ScrollView style={tw`flex-1`} contentContainerStyle={tw`pb-32 px-6 pt-8`} showsVerticalScrollIndicator={false}>
        {/* Recipient */}
        <View style={tw`mb-6`}>
          <Text style={tw`font-label-caps text-[10px] text-on-surface-variant mb-2 opacity-60 uppercase`}>Recipient Address</Text>
          <View style={tw`bg-[#131313]/60 rounded-lg p-4 flex-row items-center gap-2 border border-white/5 focus:border-primary/50`}>
            <Text style={tw`font-data-mono text-primary`}>&gt;</Text>
            <TextInput
              style={tw`flex-1 font-data-mono text-base text-on-surface p-0 m-0`}
              placeholder="0x..."
              placeholderTextColor="#5d4039"
              value={recipient}
              onChangeText={setRecipient}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity onPress={() => navigation.navigate('Scan', { onScan: (addr: string) => setRecipient(addr) })}>
              <MaterialIcons name="qr-code-scanner" size={20} color={tw.color('primary')} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Amount */}
        <View style={tw`mb-6`}>
          <Text style={tw`font-label-caps text-[10px] text-on-surface-variant mb-2 opacity-60 uppercase`}>Amount ({network.nativeCurrency.symbol})</Text>
          <View style={tw`bg-[#131313]/60 rounded-lg p-4 flex-row items-center gap-2 border border-white/5 focus:border-primary/50`}>
            <Text style={tw`font-data-mono text-primary`}>&gt;</Text>
            <TextInput
              style={tw`flex-1 font-data-mono text-3xl text-on-surface p-0 m-0`}
              placeholder="0.00"
              placeholderTextColor="#5d4039"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />
            <TouchableOpacity onPress={() => setAmount(balance)} style={tw`items-end`}>
              <Text style={tw`font-label-caps text-[10px] text-primary`}>MAX</Text>
              <Text style={tw`font-data-mono text-[10px] opacity-40 text-white`}>~{formatUSD(balanceUSD)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Gas */}
        <View style={tw`mb-8`}>
          <Text style={tw`font-label-caps text-[10px] text-on-surface-variant mb-4 opacity-60 uppercase`}>Network Speed (Gas Fee)</Text>
          <View style={tw`flex-row justify-between gap-2`}>
            {(['slow', 'standard', 'fast'] as const).map((tier) => {
              const isSelected = gasTier === tier;
              const values = {
                slow: { val: gasData.slow, time: '~5 MIN' },
                standard: { val: gasData.standard, time: '~30 SEC' },
                fast: { val: gasData.fast, time: '~10 SEC' }
              };
              
              return (
                <TouchableOpacity
                  key={tier}
                  onPress={() => setGasTier(tier)}
                  style={[
                    tw`flex-1 p-4 rounded-lg flex-col items-start gap-1`,
                    isSelected ? tw`bg-primary-container/10 border border-primary/40` : tw`bg-[#131313]/60 border border-white/5`
                  ]}
                >
                  <View style={tw`flex-row justify-between w-full`}>
                    <Text style={[tw`font-label-caps text-[10px]`, isSelected ? tw`text-primary` : tw`text-on-surface-variant`]}>{tier.toUpperCase()}</Text>
                    {isSelected && <View style={tw`w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_#ff5631]`} />}
                  </View>
                  <Text style={[tw`font-data-mono text-sm`, isSelected ? tw`text-primary` : tw`text-on-surface`]}>{values[tier].val}</Text>
                  <Text style={[tw`font-data-mono text-[10px]`, isSelected ? tw`text-primary/60` : tw`opacity-40 text-white`]}>{values[tier].time}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Biometric Disclaimer */}
        <View style={tw`mb-6 p-4 rounded-xl flex-row items-center justify-between border border-tertiary/20 bg-tertiary/5`}>
          <View style={tw`flex-row items-center gap-4`}>
            <MaterialIcons name="face" size={32} color={tw.color('tertiary')} />
            <View>
              <Text style={tw`font-label-caps text-[10px] text-tertiary`}>BIOMETRIC AUTH ENABLED</Text>
              <Text style={tw`font-data-mono text-[9px] opacity-60 text-white mt-1`}>VERIFY IDENTITY BEFORE SIGNING</Text>
            </View>
          </View>
          <View style={tw`w-2 h-2 rounded-full bg-tertiary shadow-[0_0_10px_#00ff41]`} />
        </View>

        {/* Submit */}
        <WebButton
          style={tw`w-full bg-primary-container py-5 rounded-lg mb-6`}
          onPress={handleSend}
          disabled={loading}
        >
          <Text style={tw`text-center font-h3 text-xl text-on-primary-container uppercase tracking-widest`}>
            {loading ? 'SIGNING...' : 'SIGN & SEND'}
          </Text>
        </WebButton>

        {/* Footer */}
        <View style={tw`items-center px-4`}>
          <Text style={tw`font-data-mono text-[9px] opacity-30 text-white text-center leading-relaxed uppercase`}>
            Transactions on the blockchain are irreversible. Ensure recipient address and gas fees are correct before signing. Ebatwa is not responsible for loss of funds due to user error. System status: 100% Secure.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
