// eBatwa — Secure Key Storage
// All private key and mnemonic operations.
// Keys ONLY live in expo-secure-store on native, localStorage fallback on web.
// NEVER log, console.log, or stringify a private key or mnemonic.

import { Platform } from 'react-native';
import { HDNodeWallet, Mnemonic } from 'ethers';

const SECURE_KEY_PK = 'ebatwa_pk';
const SECURE_KEY_MNEMONIC = 'ebatwa_mnemonic';
const SECURE_KEY_WALLET_EXISTS = 'ebatwa_wallet_exists';

export class KeystoreError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'KeystoreError';
  }
}

// ── Platform-aware secure storage abstraction ──
// On native: uses expo-secure-store (hardware-backed)
// On web: uses localStorage (for development only — NOT production-secure)

async function secureSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try { localStorage.setItem(key, value); } catch { throw new Error('localStorage unavailable'); }
    return;
  }
  const SecureStore = await import('expo-secure-store');
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    requireAuthentication: false,
  });
}

async function secureGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  const SecureStore = await import('expo-secure-store');
  return SecureStore.getItemAsync(key);
}

async function secureDelete(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try { localStorage.removeItem(key); } catch { /* noop */ }
    return;
  }
  const SecureStore = await import('expo-secure-store');
  await SecureStore.deleteItemAsync(key);
}

// ── Wallet Generation ──

/**
 * Generates a new HD wallet from a BIP-39 mnemonic (128-bit entropy).
 * Returns the mnemonic phrase, private key, and derived address.
 * Does NOT store anything — caller must explicitly save.
 */
export async function generateWallet(): Promise<{
  mnemonic: string;
  privateKey: string;
  address: string;
}> {
  try {
    const wallet = HDNodeWallet.createRandom();
    const mnemonic = wallet.mnemonic;

    if (!mnemonic) {
      throw new KeystoreError('Failed to generate mnemonic');
    }

    // Derive at standard path m/44'/60'/0'/0/0
    const hdNode = HDNodeWallet.fromMnemonic(mnemonic, "m/44'/60'/0'/0/0");

    return {
      mnemonic: mnemonic.phrase,
      privateKey: hdNode.privateKey,
      address: hdNode.address,
    };
  } catch (error) {
    if (error instanceof KeystoreError) throw error;
    throw new KeystoreError('Wallet generation failed', error);
  }
}

/**
 * Imports a wallet from a BIP-39 mnemonic phrase.
 */
export async function importFromMnemonic(phrase: string): Promise<{
  privateKey: string;
  address: string;
}> {
  try {
    const mnemonic = Mnemonic.fromPhrase(phrase.trim().toLowerCase());
    const hdNode = HDNodeWallet.fromMnemonic(mnemonic, "m/44'/60'/0'/0/0");

    return {
      privateKey: hdNode.privateKey,
      address: hdNode.address,
    };
  } catch (error) {
    throw new KeystoreError('Invalid mnemonic phrase', error);
  }
}

/**
 * Imports a wallet from a raw private key hex string.
 */
export async function importFromPrivateKey(privateKeyHex: string): Promise<{
  privateKey: string;
  address: string;
}> {
  try {
    const key = privateKeyHex.startsWith('0x') ? privateKeyHex : `0x${privateKeyHex}`;
    const { ethers } = await import('ethers');
    const wallet = new ethers.Wallet(key);

    return {
      privateKey: wallet.privateKey,
      address: wallet.address,
    };
  } catch (error) {
    throw new KeystoreError('Invalid private key', error);
  }
}

// ── Storage Operations ──

export async function savePrivateKey(privateKey: string): Promise<void> {
  try {
    await secureSet(SECURE_KEY_PK, privateKey);
  } catch (error) {
    throw new KeystoreError('Failed to save private key to secure store', error);
  }
}

export async function saveMnemonic(mnemonic: string): Promise<void> {
  try {
    await secureSet(SECURE_KEY_MNEMONIC, mnemonic);
  } catch (error) {
    throw new KeystoreError('Failed to save mnemonic to secure store', error);
  }
}

export async function markWalletExists(): Promise<void> {
  try {
    await secureSet(SECURE_KEY_WALLET_EXISTS, 'true');
  } catch (error) {
    throw new KeystoreError('Failed to mark wallet existence', error);
  }
}

export async function walletExists(): Promise<boolean> {
  try {
    const value = await secureGet(SECURE_KEY_WALLET_EXISTS);
    return value === 'true';
  } catch {
    return false;
  }
}

export async function loadPrivateKey(): Promise<string> {
  try {
    const key = await secureGet(SECURE_KEY_PK);
    if (!key) {
      throw new KeystoreError('No private key found in secure store');
    }
    return key;
  } catch (error) {
    if (error instanceof KeystoreError) throw error;
    throw new KeystoreError('Failed to load private key', error);
  }
}

export async function loadMnemonic(): Promise<string> {
  try {
    const mnemonic = await secureGet(SECURE_KEY_MNEMONIC);
    if (!mnemonic) {
      throw new KeystoreError('No mnemonic found in secure store');
    }
    return mnemonic;
  } catch (error) {
    if (error instanceof KeystoreError) throw error;
    throw new KeystoreError('Failed to load mnemonic', error);
  }
}

export async function loadAddress(): Promise<string> {
  try {
    const key = await secureGet(SECURE_KEY_PK);
    if (!key) {
      throw new KeystoreError('No wallet found');
    }
    const { ethers } = await import('ethers');
    const wallet = new ethers.Wallet(key);
    return wallet.address;
  } catch (error) {
    if (error instanceof KeystoreError) throw error;
    throw new KeystoreError('Failed to load address', error);
  }
}

export async function deleteWallet(): Promise<void> {
  try {
    await secureDelete(SECURE_KEY_PK);
    await secureDelete(SECURE_KEY_MNEMONIC);
    await secureDelete(SECURE_KEY_WALLET_EXISTS);
  } catch (error) {
    throw new KeystoreError('Failed to delete wallet from secure store', error);
  }
}
