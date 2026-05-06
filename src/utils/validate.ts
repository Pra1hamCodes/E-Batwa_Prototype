// eBatwa — Validation Utilities

import { ethers } from 'ethers';

/**
 * Validates an Ethereum address.
 */
export function isValidAddress(address: string): boolean {
  try {
    return ethers.isAddress(address);
  } catch {
    return false;
  }
}

/**
 * Validates a private key hex string.
 */
export function isValidPrivateKey(key: string): boolean {
  const hex = key.startsWith('0x') ? key.slice(2) : key;
  if (hex.length !== 64) return false;
  return /^[0-9a-fA-F]{64}$/.test(hex);
}

/**
 * Validates a BIP-39 mnemonic phrase.
 */
export function isValidMnemonic(phrase: string): boolean {
  try {
    const words = phrase.trim().toLowerCase().split(/\s+/);
    if (words.length !== 12 && words.length !== 24) return false;
    return ethers.Mnemonic.isValidMnemonic(phrase.trim().toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Validates a transaction amount string.
 * Must be a positive number, not exceeding max balance.
 */
export function isValidAmount(amount: string, maxBalance?: string): boolean {
  try {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return false;

    if (maxBalance) {
      const max = parseFloat(maxBalance);
      if (num > max) return false;
    }

    // Ensure it can be parsed by ethers
    ethers.parseEther(amount);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates a scanned QR code value as an Ethereum address.
 * Supports both raw addresses and EIP-681 URIs (ethereum:0x...).
 */
export function parseQRAddress(value: string): string | null {
  // Raw address
  if (ethers.isAddress(value)) {
    return ethers.getAddress(value); // checksummed
  }

  // EIP-681 format: ethereum:0x1234...
  const match = value.match(/^ethereum:(0x[0-9a-fA-F]{40})/);
  if (match && ethers.isAddress(match[1])) {
    return ethers.getAddress(match[1]);
  }

  return null;
}
