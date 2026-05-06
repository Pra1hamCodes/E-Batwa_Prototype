import React, { useCallback, useState, useEffect } from 'react';
import {
  View, Text, ScrollView, RefreshControl,
  TouchableOpacity, StatusBar, Image, Alert
} from 'react-native';
import tw from '../lib/tailwind';
import { useWalletStore } from '../store/walletStore';
import { useWalletSync } from '../hooks/useWalletSync';
import { MaterialIcons } from '@expo/vector-icons';
import { AddressDisplay } from '../components/AddressDisplay';
import { BalanceText } from '../components/BalanceText';
import { NetworkBadge } from '../components/NetworkBadge';
import { TokenRow } from '../components/TokenRow';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { formatUSD } from '../utils/format';

export function HomeScreen({ navigation }: { navigation: any }): React.JSX.Element {
  useWalletSync();
  const { address, balance, balanceUSD, tokens, network, isLoading, refreshBalance, refreshTokens, transactions } = useWalletStore();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.allSettled([refreshBalance(), refreshTokens()]);
    setRefreshing(false);
  }, [refreshBalance, refreshTokens]);

  const handleQuickAction = (action: 'Send' | 'Receive' | 'Activity' | 'Settings') => {
    navigation.navigate(action);
  };

  const nativeBalance = balance;

  // Build a simple chart from recent transactions if available, otherwise fallback to placeholder static data
  const chartHeights: number[] = React.useMemo(() => {
    try {
      if (!transactions || transactions.length === 0) {
        return [30, 45, 40, 60, 55, 80, 75, 90, 95];
      }

      const last = transactions.slice(0, 9).reverse();
      const vals = last.map((t) => Math.abs(parseFloat(String(t.value)) || 0));
      const max = Math.max(...vals, 1);

      return vals.map((v) => Math.max(6, Math.round((v / max) * 100)));
    } catch {
      return [30, 45, 40, 60, 55, 80, 75, 90, 95];
    }
  }, [transactions]);

  const chartLabels: string[] = React.useMemo(() => {
    if (!transactions || transactions.length === 0) return ['08:00', '12:00', '16:00', '20:00', 'LIVE'];
    const last = transactions.slice(0, 5).reverse();
    return last.map((t) => new Date(t.timestamp).toLocaleTimeString().replace(/:\\d+ /, ' '));
  }, [transactions]);

  if (isLoading && !address) {
    return <LoadingOverlay visible message="Loading wallet data..." />;
  }

  return (
    <View style={tw`flex-1 bg-background`}>
      <StatusBar barStyle="light-content" backgroundColor="#131313" />
      
      {/* Header */}
      <View style={tw`flex-row justify-between items-center px-6 pt-14 pb-4 bg-background/80 border-b border-white/10 z-50`}>
        <View style={tw`flex-row items-center gap-2`}>
          <MaterialIcons name="account-balance-wallet" size={24} color={tw.color('primary')} />
          <Text style={tw`font-h2 text-2xl font-extrabold text-primary tracking-widest uppercase`}>EBATWA</Text>
        </View>
        <NetworkBadge networkName={network.name} />
      </View>

      <ScrollView
        style={tw`flex-1`}
        contentContainerStyle={tw`pb-32 px-6`}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tw.color('primary')} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={tw`mt-6 mb-2`}>{address ? <AddressDisplay address={address} chars={6} size="small" /> : <Text style={tw`font-data-mono text-xs text-on-surface-variant`}>No wallet loaded</Text>}</View>

        {/* Portfolio Balance */}
        <View style={tw`items-center text-center mt-8 mb-4`}>
          <Text style={tw`font-label-caps text-xs text-on-surface-variant opacity-60 uppercase tracking-widest`}>Available Portfolio</Text>
          <View style={tw`mt-2 mb-2`}>
            <BalanceText balance={nativeBalance} balanceUSD={balanceUSD} symbol={network.nativeCurrency.symbol} />
          </View>
          <Text style={tw`font-data-mono text-sm text-tertiary`}>{formatUSD(balanceUSD)} total value</Text>
        </View>

        {/* Chart / Graph Placeholder */}
        <View style={tw`mt-6 bg-[#131313]/60 rounded-xl p-6 border border-white/10 relative overflow-hidden mb-8`}>
          <View style={tw`absolute top-4 right-4 flex-row items-center gap-2`}>
            <View style={tw`w-2 h-2 rounded-full bg-tertiary shadow-[0_0_8px_#00e639]`} />
            <Text style={tw`font-data-mono text-[10px] text-on-surface-variant uppercase`}>Live MATIC/USD</Text>
          </View>
          <View style={tw`flex-row justify-between items-end h-[120px] gap-1 px-2 mt-4`}>
            {chartHeights.map((h, i) => (
              <View key={i} style={[tw`flex-1 rounded-t-sm`, { height: `${h}%`, backgroundColor: i === chartHeights.length - 1 ? tw.color('primary') : tw.color('primary') + '33' }]} />
            ))}
          </View>
          <View style={tw`flex-row justify-between mt-4 border-t border-white/5 pt-2`}>
            {(chartLabels.length ? chartLabels : ['08:00', '12:00', '16:00', '20:00', 'LIVE']).map((t, i) => (
              <Text key={`${t}-${i}`} style={tw`font-data-mono text-[10px] text-on-surface-variant`}>{t}</Text>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={tw`flex-row flex-wrap justify-between gap-4 mb-8`}>
          {[
            { icon: 'north-east', label: 'Send', route: 'Send' as const },
            { icon: 'south-west', label: 'Receive', route: 'Receive' as const },
            { icon: 'history', label: 'History', route: 'Activity' as const },
            { icon: 'security', label: 'Vault', route: 'Settings' as const }
          ].map(action => (
            <TouchableOpacity
              key={action.label}
              onPress={() => handleQuickAction(action.route as 'Send' | 'Receive' | 'Activity' | 'Settings')}
              style={tw`w-[47%] flex-col items-center justify-center gap-2 p-6 bg-[#131313]/60 rounded-xl border border-white/5`}
            >
              <MaterialIcons name={action.icon as any} size={32} color={tw.color('primary')} />
              <Text style={tw`font-label-caps text-xs text-on-surface uppercase`}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Digital Assets */}
        <View style={tw`space-y-4`}>
          <View style={tw`flex-row justify-between items-center px-1 mb-4`}>
            <Text style={tw`font-h3 text-2xl font-bold text-on-surface`}>Digital Assets</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Activity')}>
              <Text style={tw`font-data-mono text-xs text-primary`}>View All</Text>
            </TouchableOpacity>
          </View>

          {tokens.map((token) => (
            <View key={token.symbol} style={tw`bg-[#131313]/60 rounded-xl overflow-hidden border border-white/5 mt-2`}>
              <TokenRow token={token} />
            </View>
          ))}

          {tokens.length === 0 && (
            <View style={tw`bg-[#131313]/60 p-4 rounded-xl border border-white/5 items-center`}>
              <Text style={tw`font-data-mono text-xs text-on-surface-variant uppercase`}>No tokens found on {network.name}</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}
