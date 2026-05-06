// eBatwa — Blockchain Provider
// Manages ethers.js provider instances and wallet signer creation.

import { ethers } from 'ethers';
import { Network } from '../types';
import { loadPrivateKey } from '../crypto/keystore';

// Provider cache — one per network
const providerCache = new Map<number, ethers.JsonRpcProvider>();

/**
 * Returns a cached JsonRpcProvider for the given network.
 */
export function getProvider(network: Network): ethers.JsonRpcProvider {
  const existing = providerCache.get(network.chainId);
  if (existing) return existing;

  const provider = new ethers.JsonRpcProvider(network.rpcUrl, {
    name: network.name,
    chainId: network.chainId,
  });

  providerCache.set(network.chainId, provider);
  return provider;
}

/**
 * Clears the provider cache (used when switching networks or resetting).
 */
export function clearProviderCache(): void {
  providerCache.clear();
}

/**
 * Creates a Wallet signer connected to the given network's provider.
 * Caller MUST ensure biometric auth has passed before calling this
 * (since loadPrivateKey is called internally).
 */
export async function getWalletSigner(network: Network): Promise<ethers.Wallet> {
  const privateKey = await loadPrivateKey();
  const provider = getProvider(network);
  return new ethers.Wallet(privateKey, provider);
}
