// eBatwa — Transaction Storage
// Persists transaction history using AsyncStorage.
// Stores last 100 transactions per address.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, PendingTransaction } from '../types';

const TX_KEY_PREFIX = 'ebatwa_txns_';
const PENDING_KEY_PREFIX = 'ebatwa_pending_';
const MAX_STORED_TXNS = 100;

/**
 * Saves transactions for a wallet address (keeps last 100).
 */
export async function saveTransactions(
  address: string,
  txns: Transaction[]
): Promise<void> {
  try {
    const key = `${TX_KEY_PREFIX}${address.toLowerCase()}`;
    const trimmed = txns.slice(0, MAX_STORED_TXNS);
    await AsyncStorage.setItem(key, JSON.stringify(trimmed));
  } catch (error) {
    throw new Error(`Failed to save transactions: ${error}`);
  }
}

/**
 * Loads cached transactions for a wallet address.
 */
export async function loadTransactions(address: string): Promise<Transaction[]> {
  try {
    const key = `${TX_KEY_PREFIX}${address.toLowerCase()}`;
    const data = await AsyncStorage.getItem(key);
    if (!data) return [];
    return JSON.parse(data) as Transaction[];
  } catch {
    return [];
  }
}

/**
 * Adds a pending transaction to the queue.
 */
export async function addPendingTransaction(
  address: string,
  txn: PendingTransaction
): Promise<void> {
  try {
    const key = `${PENDING_KEY_PREFIX}${address.toLowerCase()}`;
    const existing = await loadPendingTransactions(address);
    existing.push(txn);
    await AsyncStorage.setItem(key, JSON.stringify(existing));
  } catch (error) {
    throw new Error(`Failed to add pending transaction: ${error}`);
  }
}

/**
 * Loads pending transactions for a wallet address.
 */
export async function loadPendingTransactions(
  address: string
): Promise<PendingTransaction[]> {
  try {
    const key = `${PENDING_KEY_PREFIX}${address.toLowerCase()}`;
    const data = await AsyncStorage.getItem(key);
    if (!data) return [];
    return JSON.parse(data) as PendingTransaction[];
  } catch {
    return [];
  }
}

/**
 * Updates a transaction's status (pending → confirmed/failed).
 */
export async function updateTransactionStatus(
  address: string,
  hash: string,
  status: 'confirmed' | 'failed',
  additionalData?: Partial<Transaction>
): Promise<void> {
  try {
    // Remove from pending
    const pendingKey = `${PENDING_KEY_PREFIX}${address.toLowerCase()}`;
    const pending = await loadPendingTransactions(address);
    const updatedPending = pending.filter((t) => t.hash !== hash);
    await AsyncStorage.setItem(pendingKey, JSON.stringify(updatedPending));

    // If confirmed/failed, add to transaction history
    const found = pending.find((t) => t.hash === hash);
    if (found) {
      const txns = await loadTransactions(address);
      const fullTx: Transaction = {
        hash: found.hash,
        type: found.type,
        from: found.from,
        to: found.to,
        value: found.value,
        valueUSD: 0,
        tokenSymbol: found.tokenSymbol,
        gasUsed: '0',
        gasFeeUSD: 0,
        blockNumber: 0,
        timestamp: found.timestamp,
        status,
        ...additionalData,
      };
      txns.unshift(fullTx);
      await saveTransactions(address, txns);
    }
  } catch (error) {
    throw new Error(`Failed to update transaction status: ${error}`);
  }
}

/**
 * Gets unique recent recipient addresses from transaction history.
 */
export async function getRecentRecipients(
  address: string,
  limit: number = 5
): Promise<string[]> {
  const txns = await loadTransactions(address);
  const sent = txns.filter((t) => t.type === 'send');
  const unique = [...new Set(sent.map((t) => t.to))];
  return unique.slice(0, limit);
}

/**
 * Clears all transaction data for a wallet address.
 */
export async function clearTransactionData(address: string): Promise<void> {
  const txKey = `${TX_KEY_PREFIX}${address.toLowerCase()}`;
  const pendingKey = `${PENDING_KEY_PREFIX}${address.toLowerCase()}`;
  await AsyncStorage.multiRemove([txKey, pendingKey]);
}
