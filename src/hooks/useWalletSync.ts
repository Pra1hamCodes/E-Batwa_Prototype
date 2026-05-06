// eBatwa — Wallet Sync Hook
// Polls balance, gas, and pending transactions when the app is foregrounded.

import { useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useWalletStore } from '../store/walletStore';

const BALANCE_POLL_MS = 30_000;   // 30 seconds
const GAS_POLL_MS = 15_000;       // 15 seconds
const PENDING_POLL_MS = 10_000;   // 10 seconds
const PENDING_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export function useWalletSync(): void {
  const balanceRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const gasRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pendingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appState = useRef(AppState.currentState);
  const pendingStart = useRef<number>(Date.now());

  const refreshBalance = useWalletStore((s) => s.refreshBalance);
  const refreshTokens = useWalletStore((s) => s.refreshTokens);
  const fetchGasPrices = useWalletStore((s) => s.fetchGasPrices);
  const fetchTransactions = useWalletStore((s) => s.fetchTransactions);
  const address = useWalletStore((s) => s.address);

  const startPolling = useCallback(() => {
    // Balance polling
    balanceRef.current = setInterval(() => {
      refreshBalance();
      refreshTokens();
    }, BALANCE_POLL_MS);

    // Gas polling
    gasRef.current = setInterval(() => {
      fetchGasPrices();
    }, GAS_POLL_MS);

    // Pending transaction polling
    pendingStart.current = Date.now();
    pendingRef.current = setInterval(() => {
      // Stop polling pending txns after 30 minutes
      if (Date.now() - pendingStart.current > PENDING_TIMEOUT_MS) {
        if (pendingRef.current) {
          clearInterval(pendingRef.current);
          pendingRef.current = null;
        }
        return;
      }
      fetchTransactions();
    }, PENDING_POLL_MS);
  }, [refreshBalance, refreshTokens, fetchGasPrices, fetchTransactions]);

  const stopPolling = useCallback(() => {
    if (balanceRef.current) {
      clearInterval(balanceRef.current);
      balanceRef.current = null;
    }
    if (gasRef.current) {
      clearInterval(gasRef.current);
      gasRef.current = null;
    }
    if (pendingRef.current) {
      clearInterval(pendingRef.current);
      pendingRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!address) return;

    // Handle app state changes
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextState === 'active'
      ) {
        // App came to foreground — start polling
        startPolling();
      } else if (nextState.match(/inactive|background/)) {
        // App went to background — stop polling
        stopPolling();
      }
      appState.current = nextState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    // Start polling immediately
    startPolling();

    return () => {
      stopPolling();
      subscription.remove();
    };
  }, [address, startPolling, stopPolling]);
}
