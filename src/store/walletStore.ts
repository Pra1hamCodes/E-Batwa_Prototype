// eBatwa — Zustand Wallet Store
// Central state management. Persists non-sensitive data only.
// Private keys and mnemonics NEVER enter this store.

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Token, Transaction, Network, GasData, Currency } from '../types';
import { DEFAULT_NETWORK } from '../config/networks';
import { getTokensByNetwork } from '../config/tokens';
import { getNativeBalance, getERC20Balance } from '../services/blockchain';
import { getTokenPricesUSD } from '../services/prices';
import { getGasPrices, toGwei } from '../services/gas';
import { sendNativeTransaction, sendERC20Transaction } from '../services/blockchain';
import { fetchTransactionHistory } from '../services/alchemy';
import { saveTransactions, loadTransactions, addPendingTransaction } from '../services/storage';
import { loadAddress } from '../crypto/keystore';

interface WalletState {
  // Wallet data
  address: string | null;
  balance: string;
  balanceUSD: number;
  tokens: Token[];
  transactions: Transaction[];
  network: Network;
  gasData: GasData;
  currency: Currency;

  // UI state
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;

  // Actions
  initWallet: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  refreshTokens: () => Promise<void>;
  fetchTransactions: () => Promise<void>;
  fetchGasPrices: () => Promise<void>;
  sendTransaction: (to: string, amount: string, gasPrice: bigint) => Promise<string>;
  switchNetwork: (network: Network) => void;
  setCurrency: (currency: Currency) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  address: null,
  balance: '0',
  balanceUSD: 0,
  tokens: [],
  transactions: [],
  network: DEFAULT_NETWORK,
  gasData: { slow: '0', standard: '0', fast: '0', updatedAt: 0 },
  currency: 'USD' as Currency,
  isLoading: false,
  isRefreshing: false,
  error: null,
};

export const useWalletStore = create<WalletState>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      initWallet: async () => {
        set((state) => {
          state.isLoading = true;
          state.error = null;
        });

        try {
          const address = await loadAddress();
          const network = get().network;
          const tokens = getTokensByNetwork(network.name);

          set((state) => {
            state.address = address;
            state.tokens = tokens;
            state.isLoading = false;
          });

          // Fire off parallel refreshes
          const store = get();
          await Promise.allSettled([
            store.refreshBalance(),
            store.refreshTokens(),
            store.fetchTransactions(),
            store.fetchGasPrices(),
          ]);
        } catch (error) {
          set((state) => {
            state.isLoading = false;
            state.error = error instanceof Error ? error.message : 'Failed to initialize wallet';
          });
        }
      },

      refreshBalance: async () => {
        const { address, network } = get();
        if (!address) return;

        try {
          const balance = await getNativeBalance(address, network);
          const prices = await getTokenPricesUSD(['MATIC']);
          const maticPrice = prices['MATIC'] ?? 0;
          const balanceUSD = parseFloat(balance) * maticPrice;

          set((state) => {
            state.balance = balance;
            state.balanceUSD = balanceUSD;
          });
        } catch (error) {
          set((state) => {
            state.error = error instanceof Error ? error.message : 'Failed to refresh balance';
          });
        }
      },

      refreshTokens: async () => {
        const { address, network, tokens } = get();
        if (!address) return;

        try {
          const symbols = tokens.map((t) => t.symbol);
          const prices = await getTokenPricesUSD(symbols);

          const updatedTokens = await Promise.all(
            tokens.map(async (token) => {
              try {
                const balance = await getERC20Balance(
                  address,
                  token.address,
                  token.decimals,
                  network
                );
                const price = prices[token.symbol] ?? 0;
                const change = prices[`${token.symbol}_change`] ?? 0;

                return {
                  ...token,
                  balance,
                  balanceUSD: parseFloat(balance) * price,
                  change24h: change,
                };
              } catch {
                return token;
              }
            })
          );

          set((state) => {
            state.tokens = updatedTokens;
          });
        } catch {
          // Silently fail — token balances will show last known values
        }
      },

      fetchTransactions: async () => {
        const { address, network } = get();
        if (!address) return;

        try {
          // Try Alchemy first, fall back to cached
          const txns = await fetchTransactionHistory(address, network.name);

          if (txns.length > 0) {
            await saveTransactions(address, txns);
            set((state) => {
              state.transactions = txns;
            });
          } else {
            // Load from cache
            const cached = await loadTransactions(address);
            set((state) => {
              state.transactions = cached;
            });
          }
        } catch {
          // Load from cache on failure
          if (address) {
            const cached = await loadTransactions(address);
            set((state) => {
              state.transactions = cached;
            });
          }
        }
      },

      fetchGasPrices: async () => {
        const { network } = get();
        try {
          const prices = await getGasPrices(network);
          set((state) => {
            state.gasData = {
              slow: toGwei(prices.slow),
              standard: toGwei(prices.standard),
              fast: toGwei(prices.fast),
              updatedAt: Date.now(),
            };
          });
        } catch {
          // Keep last known gas data
        }
      },

      sendTransaction: async (to: string, amount: string, gasPrice: bigint) => {
        const { address, network } = get();
        if (!address) throw new Error('No wallet loaded');

        set((state) => {
          state.isLoading = true;
        });

        try {
          const hash = await sendNativeTransaction(to, amount, gasPrice, network);

          // Add to pending transactions
          await addPendingTransaction(address, {
            hash,
            type: 'send',
            from: address,
            to,
            value: amount,
            tokenSymbol: network.nativeCurrency.symbol,
            timestamp: Date.now(),
            status: 'pending',
          });

          set((state) => {
            state.isLoading = false;
          });

          return hash;
        } catch (error) {
          set((state) => {
            state.isLoading = false;
            state.error = error instanceof Error ? error.message : 'Transaction failed';
          });
          throw error;
        }
      },

      switchNetwork: (network: Network) => {
        set((state) => {
          state.network = network;
          state.tokens = getTokensByNetwork(network.name);
          state.balance = '0';
          state.balanceUSD = 0;
          state.transactions = [];
        });

        // Refresh everything for new network
        const store = get();
        store.initWallet();
      },

      setCurrency: (currency: Currency) => {
        set((state) => {
          state.currency = currency;
        });
      },

      setError: (error: string | null) => {
        set((state) => {
          state.error = error;
        });
      },

      reset: () => {
        set(initialState);
      },
    })),
    {
      name: 'ebatwa-wallet-store',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist non-sensitive state
      partialize: (state) => ({
        address: state.address,
        network: state.network,
        currency: state.currency,
        tokens: state.tokens.map((t) => ({
          ...t,
          balance: '0',
          balanceUSD: 0,
        })),
      }),
    }
  )
);
