import React, { useState } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Alert } from 'react-native';
import tw from '../lib/tailwind';
import { useWalletStore } from '../store/walletStore';
import { useWalletSync } from '../hooks/useWalletSync';
import { MaterialIcons } from '@expo/vector-icons';
import { TransactionRow } from '../components/TransactionRow';
import { TokenRow } from '../components/TokenRow';
import { useClipboard } from '../hooks/useClipboard';
import { formatUSD } from '../utils/format';
import { TransactionFilter } from '../types';

export function ActivityScreen({ navigation }: { navigation: any }): React.JSX.Element {
  useWalletSync();
  const { transactions, fetchTransactions, tokens, balanceUSD } = useWalletStore();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<TransactionFilter>('all');
  const { copyToClipboard } = useClipboard();

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTransactions();
    setRefreshing(false);
  };

  const filteredTransactions = transactions.filter((tx) => {
    if (filter === 'all') return true;
    if (filter === 'sent') return tx.type === 'send';
    if (filter === 'received') return tx.type === 'receive';
    if (filter === 'swapped') return tx.type === 'swap';
    if (filter === 'pending') return tx.status === 'pending';
    return true;
  });

  const cycleFilter = () => {
    const order: TransactionFilter[] = ['all', 'sent', 'received', 'swapped', 'pending'];
    const next = order[(order.indexOf(filter) + 1) % order.length];
    setFilter(next);
  };

  const exportHistory = async () => {
    const snapshot = filteredTransactions.slice(0, 20).map((tx) => `${tx.type.toUpperCase()} ${tx.value} ${tx.tokenSymbol} ${tx.hash}`).join('\n');
    await copyToClipboard(snapshot || 'No transactions found', 20_000);
    Alert.alert('Copied', 'Transaction summary copied to your clipboard.');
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
        <MaterialIcons name="sensors" size={24} color={tw.color('primary')} />
      </View>

      <ScrollView
        style={tw`flex-1`}
        contentContainerStyle={tw`pb-32 px-6 pt-6`}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tw.color('primary')} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Portfolio Assets Overview */}
        <View style={tw`mb-8`}>
          <View style={tw`flex-row justify-between items-end mb-4`}>
            <Text style={tw`font-h3 text-xl text-primary uppercase`}>Portfolio Assets</Text>
            <Text style={tw`font-data-mono text-[10px] uppercase opacity-60 text-white`}>Total: {formatUSD(balanceUSD)}</Text>
          </View>

          <View style={tw`space-y-2`}>
            {tokens.map((token) => (
              <View key={token.symbol} style={tw`bg-[#131313]/60 rounded-xl overflow-hidden border border-white/5`}>
                <TokenRow token={token} />
              </View>
            ))}
          </View>
        </View>

        {/* Technical Ledger */}
        <View style={tw`flex-row justify-between items-center mb-4`}>
          <Text style={tw`font-h3 text-xl text-primary uppercase`}>Technical Ledger</Text>
          <View style={tw`flex-row gap-2`}>
              <TouchableOpacity onPress={cycleFilter} style={tw`px-2 py-1 bg-surface-container text-[10px] font-bold text-white border border-white/10 rounded`}>
                <Text style={tw`text-[10px] font-bold text-white uppercase`}>FILTER: {filter}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={exportHistory} style={tw`px-2 py-1 bg-surface-container text-[10px] font-bold text-white border border-white/10 rounded`}>
                <Text style={tw`text-[10px] font-bold text-white uppercase`}>EXPORT</Text>
              </TouchableOpacity>
          </View>
        </View>

        <View style={tw`bg-[#131313]/60 rounded-xl overflow-hidden border border-white/5 mb-8`}>
            <View style={tw`divide-y divide-white/5`}>
              {filteredTransactions.map((tx) => (
                <TransactionRow
                  key={tx.hash}
                  transaction={tx}
                  onPress={() => copyToClipboard(tx.hash, 60_000)}
                />
              ))}
              {filteredTransactions.length === 0 && (
                <View style={tw`p-8 items-center`}>
                  <Text style={tw`font-data-mono text-xs opacity-40 text-white`}>NO TRANSACTIONS FOUND</Text>
                </View>
              )}
          </View>
          
          <View style={tw`p-4 items-center border-t border-white/5`}>
              <TouchableOpacity onPress={onRefresh}>
                <Text style={tw`font-data-mono text-[10px] font-bold text-primary uppercase`}>Load Full History &gt;</Text>
              </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </View>
  );
}
