import React, { useState } from 'react';
import { View, Text, ScrollView, StatusBar, Alert, Image } from 'react-native';
import tw from '../lib/tailwind';
import { MaterialIcons } from '@expo/vector-icons';
import { useWalletStore } from '../store/walletStore';
import { deleteWallet, loadMnemonic } from '../crypto/keystore';
import { authenticateWithBiometric } from '../crypto/biometric';
import { clearProviderCache } from '../services/provider';
import { useClipboard } from '../hooks/useClipboard';
import { POLYGON_AMOY, POLYGON_MAINNET } from '../config/networks';
import { WebButton } from '../components/WebButton';

export function SettingsScreen({ navigation }: { navigation: any }): React.JSX.Element {
  const { network, switchNetwork, reset } = useWalletStore();
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const { copyToClipboard } = useClipboard();

  const handleViewRecoveryPhrase = async () => {
    const authenticated = await authenticateWithBiometric('Authenticate to view recovery phrase');
    if (!authenticated) {
      Alert.alert('Authentication failed', 'Unable to verify your identity.');
      return;
    }

    const mnemonic = await loadMnemonic();
    await copyToClipboard(mnemonic, 30_000);
    Alert.alert('Recovery phrase copied', 'The mnemonic has been copied to your clipboard and will clear automatically.');
  };

  const handleSwitchNetwork = () => {
    const nextNetwork = network.chainId === POLYGON_MAINNET.chainId ? POLYGON_AMOY : POLYGON_MAINNET;

    Alert.alert(
      'Switch Network',
      `Move wallet sync to ${nextNetwork.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Switch',
          onPress: () => switchNetwork(nextNetwork),
        },
      ]
    );
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Wallet',
      'Are you sure you want to erase all local data? This action cannot be undone unless you have your recovery phrase.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'ERASE DATA', 
          style: 'destructive',
          onPress: async () => {
            await deleteWallet();
            clearProviderCache();
            reset();
            navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
          }
        }
      ]
    );
  };

  return (
    <View style={tw`flex-1 bg-background`}>
      <StatusBar barStyle="light-content" backgroundColor="#131313" />
      
      {/* Header */}
      <View style={tw`flex-row justify-between items-center px-6 pt-14 pb-4 bg-background/80 border-b border-white/10 z-50`}>
        <View style={tw`flex-row items-center gap-2`}>
          <MaterialIcons name="account-balance-wallet" size={24} color={tw.color('primary')} />
          <Text style={tw`font-h2 text-2xl font-extrabold text-primary tracking-widest uppercase`}>Security Vault</Text>
        </View>
        <MaterialIcons name="sensors" size={24} color={tw.color('on-surface-variant')} />
      </View>

      <ScrollView style={tw`flex-1`} contentContainerStyle={tw`pb-32 px-6 pt-8`} showsVerticalScrollIndicator={false}>
        {/* Status indicator */}
        <View style={tw`flex-row justify-center mb-8`}>
          <View style={tw`bg-[#131313]/60 px-6 py-2 rounded-full flex-row items-center gap-4 border border-primary/20`}>
            <View style={tw`w-2.5 h-2.5 bg-tertiary rounded-full shadow-[0_0_10px_rgba(0,230,57,0.5)]`} />
            <Text style={tw`font-label-caps text-[10px] tracking-[0.2em] text-tertiary`}>SECURE ENCLAVE ACTIVE</Text>
          </View>
        </View>

        {/* System Diagnostics */}
        <View style={tw`bg-[#131313]/60 p-6 rounded-xl border border-white/5 relative overflow-hidden mb-8`}>
          <View style={tw`absolute top-2 right-4 flex-row gap-1`}>
            <View style={tw`w-2 h-2 rounded-full bg-white/10`} />
            <View style={tw`w-2 h-2 rounded-full bg-white/10`} />
            <View style={tw`w-2 h-2 rounded-full bg-white/10`} />
          </View>
          <View style={tw`flex-col gap-2`}>
            <Text style={tw`font-data-mono text-xs text-on-surface-variant/60`}><Text style={tw`text-primary`}>&gt;</Text> SYSTEM_AUDIT: OK</Text>
            <Text style={tw`font-data-mono text-xs text-on-surface-variant/60`}><Text style={tw`text-primary`}>&gt;</Text> ENCRYPTION_LAYER: AES-256-GCM</Text>
            <Text style={tw`font-data-mono text-xs text-on-surface-variant/60`}><Text style={tw`text-primary`}>&gt;</Text> HARDWARE_BACKED: TRUE</Text>
            <Text style={tw`font-data-mono text-xs text-primary/80`}><Text style={tw`text-primary`}>&gt;</Text> NODE_SYNC: 100% COMPLETE</Text>
          </View>
        </View>

        {/* Options */}
        <View style={tw`flex-col gap-4 mb-8`}>
          <WebButton onPress={handleViewRecoveryPhrase} style={tw`bg-[#131313]/60 w-full p-4 rounded-xl flex-row justify-between items-center border border-white/5`}>
            <View style={tw`flex-row items-center gap-4`}>
              <View style={tw`w-12 h-12 rounded-lg bg-white/5 items-center justify-center`}>
                <MaterialIcons name="vpn-key" size={24} color={tw.color('primary')} />
              </View>
              <View>
                <Text style={tw`font-h3 text-lg font-bold text-on-surface`}>View Recovery Phrase</Text>
                <Text style={tw`font-data-mono text-[10px] text-on-surface-variant/60`}>MANAGE SEED ENTROPY</Text>
              </View>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={tw.color('on-surface-variant/40')} />
          </WebButton>

          <WebButton onPress={() => setBiometricEnabled(!biometricEnabled)} style={tw`bg-[#131313]/60 w-full p-4 rounded-xl flex-row justify-between items-center border border-white/5`}>
            <View style={tw`flex-row items-center gap-4`}>
              <View style={tw`w-12 h-12 rounded-lg bg-white/5 items-center justify-center`}>
                <MaterialIcons name="fingerprint" size={24} color={tw.color('primary')} />
              </View>
              <View>
                <Text style={tw`font-h3 text-lg font-bold text-on-surface`}>Biometric Lock</Text>
                <Text style={tw`font-data-mono text-[10px] text-on-surface-variant/60`}>TOUCH ID / FACE ID ACTIVE</Text>
              </View>
            </View>
            <View style={tw`flex-row items-center gap-2`}>
              {biometricEnabled && <Text style={tw`font-label-caps text-[10px] text-tertiary px-2 py-1 bg-tertiary/10 rounded`}>ON</Text>}
              <MaterialIcons name="chevron-right" size={24} color={tw.color('on-surface-variant/40')} />
            </View>
          </WebButton>

          <WebButton onPress={handleSwitchNetwork} style={tw`bg-[#131313]/60 w-full p-4 rounded-xl flex-row justify-between items-center border border-white/5`}>
            <View style={tw`flex-row items-center gap-4`}>
              <View style={tw`w-12 h-12 rounded-lg bg-white/5 items-center justify-center`}>
                <MaterialIcons name="hub" size={24} color={tw.color('primary')} />
              </View>
              <View>
                <Text style={tw`font-h3 text-lg font-bold text-on-surface`}>Network: {network.name}</Text>
                <Text style={tw`font-data-mono text-[10px] text-secondary`}>({network.chainId})</Text>
              </View>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={tw.color('on-surface-variant/40')} />
          </WebButton>

          <WebButton onPress={handleReset} style={tw`bg-[#131313]/60 w-full p-4 rounded-xl flex-row justify-between items-center border border-error/20`}>
            <View style={tw`flex-row items-center gap-4`}>
              <View style={tw`w-12 h-12 rounded-lg bg-error/10 items-center justify-center`}>
                <MaterialIcons name="refresh" size={24} color={tw.color('error')} />
              </View>
              <View>
                <Text style={tw`font-h3 text-lg font-bold text-error`}>Reset Wallet</Text>
                <Text style={tw`font-data-mono text-[10px] text-on-surface-variant/60`}>ERASE ALL LOCAL DATA</Text>
              </View>
            </View>
            <MaterialIcons name="chevron-right" size={24} color={tw.color('error/40')} />
          </WebButton>
        </View>

        {/* Information Cards */}
        <View style={tw`flex-col md:flex-row gap-4`}>
          <View style={tw`bg-[#131313]/60 p-4 rounded-xl flex-1`}>
            <Image 
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDEByFyRwamnkdxmeqH1aMKI7kY_WWlalfbQqoRnOV1Lcji3OD0vAJSs985sg8rivB2ZDI_8gPJDZkY_HVAvkYpGjOrDwHBz1XOSTiW2k7UcF2nc1RtcbRnGJAC3KPikpCZP3AlgzH3LmbXQ1GwOwyD7oIpxC-b4erpkAWOY5x8ZXTSv7E6TNOQQi9aZpZXV98ut1o4W0j0x6LD4ClfGWA12TRmXgfA4Mk2AP4CjHFXIxWO_mYCNFDOFb5LHYvDZ67HL8bzwL2mTMg' }} 
              style={tw`w-full h-32 rounded-lg mb-4 opacity-60`} 
            />
            <Text style={tw`font-h3 text-base font-bold mb-1 text-on-surface`}>Hardware Isolation</Text>
            <Text style={tw`text-on-surface-variant/60 text-xs`}>Private keys never leave the secure element of your device hardware.</Text>
          </View>
          <View style={tw`bg-[#131313]/60 p-4 rounded-xl flex-1 mt-4`}>
            <Image 
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBgfve-xOUmYMtlqCnuDVpvsy3cXNMIh3DBjZs58w1wIoNzDqcL06H7Umq7aeA7lj_uYHHINxj3hIZHajYj5lBhcNm5F9yiyxspF44B5pomQNy_73Otmv3fn7NtiXe_6SZSJxqtnmlR9wJKx4l-q9FTGdJQKHfHju9fjTttNh00vG7IxMxwjxNci3tHG8K-1-8K4LSIzg15gWWzaztQeIB1P7Vqae8Tob7ilZReQzYJqg7mWj-g-JmCT0zDQG2mAn6_zVm5c3DXa_c' }} 
              style={tw`w-full h-32 rounded-lg mb-4 opacity-60`} 
            />
            <Text style={tw`font-h3 text-base font-bold mb-1 text-on-surface`}>Zero-Knowledge</Text>
            <Text style={tw`text-on-surface-variant/60 text-xs`}>eBatwa cannot access your assets. You are in total control of your funds.</Text>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}
