// eBatwa — Gas Oracle
// Fetches gas prices with slow/standard/fast tiers.

import { Network, GasTier } from '../types';
import { getProvider } from './provider';
import { ethers } from 'ethers';

/**
 * Fetches current gas prices with three tiers.
 * Uses provider.getFeeData() plus multipliers.
 */
export async function getGasPrices(
  network: Network
): Promise<{ slow: bigint; standard: bigint; fast: bigint }> {
  const provider = getProvider(network);
  const feeData = await provider.getFeeData();

  const baseFee = feeData.gasPrice ?? BigInt(30_000_000_000); // 30 Gwei fallback

  return {
    slow: (baseFee * BigInt(110)) / BigInt(100),       // baseFee * 1.1
    standard: (baseFee * BigInt(130)) / BigInt(100),    // baseFee * 1.3
    fast: (baseFee * BigInt(160)) / BigInt(100),        // baseFee * 1.6
  };
}

/**
 * Converts a bigint gas price to Gwei string for display.
 */
export function toGwei(value: bigint): string {
  return ethers.formatUnits(value, 'gwei');
}

/**
 * Returns gas tiers formatted for the GasPicker UI component.
 */
export async function getGasTiers(network: Network): Promise<GasTier[]> {
  const prices = await getGasPrices(network);

  return [
    {
      label: 'Slow',
      gwei: parseFloat(toGwei(prices.slow)).toFixed(1),
      estimatedTime: '~5 min',
      value: prices.slow,
    },
    {
      label: 'Standard',
      gwei: parseFloat(toGwei(prices.standard)).toFixed(1),
      estimatedTime: '~2 min',
      value: prices.standard,
    },
    {
      label: 'Fast',
      gwei: parseFloat(toGwei(prices.fast)).toFixed(1),
      estimatedTime: '~30 sec',
      value: prices.fast,
    },
  ];
}
