// eBatwa — Token Registry
// ERC-20 tokens supported on Polygon Amoy testnet and Polygon mainnet

import { Token } from '../types';

// Polygon Mainnet tokens
const MAINNET_TOKENS: Omit<Token, 'balance' | 'balanceUSD' | 'change24h'>[] = [
  {
    symbol: 'USDC',
    name: 'USD Coin (PoS)',
    address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
    decimals: 6,
    logoColor: '#2775ca',
  },
  {
    symbol: 'USDT',
    name: 'Tether USD (PoS)',
    address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
    decimals: 6,
    logoColor: '#26a17b',
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ether',
    address: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
    decimals: 18,
    logoColor: '#627eea',
  },
  {
    symbol: 'DAI',
    name: 'Dai Stablecoin',
    address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
    decimals: 18,
    logoColor: '#f5ac37',
  },
];

// Polygon Amoy testnet tokens (these are test token addresses)
const AMOY_TOKENS: Omit<Token, 'balance' | 'balanceUSD' | 'change24h'>[] = [
  {
    symbol: 'USDC',
    name: 'USD Coin (Test)',
    address: '0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582',
    decimals: 6,
    logoColor: '#2775ca',
  },
  {
    symbol: 'USDT',
    name: 'Tether USD (Test)',
    address: '0x1616d425Cd540B256475cBfb604586C8598eC0FB',
    decimals: 6,
    logoColor: '#26a17b',
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ether (Test)',
    address: '0xc199807AF4fEDB02EE567Ed0FeB814A077de4802',
    decimals: 18,
    logoColor: '#627eea',
  },
  {
    symbol: 'DAI',
    name: 'Dai Stablecoin (Test)',
    address: '0xF14f9596430931E177469715c591513308244e8F',
    decimals: 18,
    logoColor: '#f5ac37',
  },
];

/**
 * Returns token list for a given network, initialized with zero balances.
 */
export function getTokensByNetwork(networkName: string): Token[] {
  const registry = networkName === 'Polygon Mainnet' ? MAINNET_TOKENS : AMOY_TOKENS;
  return registry.map((t) => ({
    ...t,
    balance: '0',
    balanceUSD: 0,
    change24h: 0,
  }));
}

/**
 * Returns a specific token definition by symbol for a given network.
 */
export function getTokenBySymbol(
  networkName: string,
  symbol: string
): Omit<Token, 'balance' | 'balanceUSD' | 'change24h'> | undefined {
  const registry = networkName === 'Polygon Mainnet' ? MAINNET_TOKENS : AMOY_TOKENS;
  return registry.find((t) => t.symbol === symbol);
}
