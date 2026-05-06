// eBatwa — Core Type Definitions
// All types used across the application

export interface Token {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  balance: string;
  balanceUSD: number;
  change24h: number;
  logoColor: string;
}

export interface Transaction {
  hash: string;
  type: 'send' | 'receive' | 'swap';
  from: string;
  to: string;
  value: string;
  valueUSD: number;
  tokenSymbol: string;
  gasUsed: string;
  gasFeeUSD: number;
  blockNumber: number;
  timestamp: number;
  status: 'confirmed' | 'pending' | 'failed';
}

export interface PendingTransaction {
  hash: string;
  type: 'send' | 'receive' | 'swap';
  from: string;
  to: string;
  value: string;
  tokenSymbol: string;
  timestamp: number;
  status: 'pending';
}

export interface Network {
  name: string;
  chainId: number;
  rpcUrl: string;
  explorerUrl: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
}

export interface GasData {
  slow: string;
  standard: string;
  fast: string;
  updatedAt: number;
}

export interface GasTier {
  label: 'Slow' | 'Standard' | 'Fast';
  gwei: string;
  estimatedTime: string;
  value: bigint;
}

export interface BiometricInfo {
  available: boolean;
  type: 'face' | 'fingerprint' | 'none';
}

export interface PriceCache {
  prices: Record<string, number>;
  timestamp: number;
}

export type Currency = 'USD' | 'EUR' | 'INR';

export type TransactionFilter = 'all' | 'sent' | 'received' | 'swapped' | 'pending';
