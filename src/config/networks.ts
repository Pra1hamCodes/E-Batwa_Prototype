// eBatwa — Network Definitions

import { Network } from '../types';
import { env } from './env';

export const POLYGON_AMOY: Network = {
  name: 'Polygon Amoy',
  chainId: 80002,
  rpcUrl: env.polygonAmoyRpcUrl || 'https://rpc-amoy.polygon.technology',
  explorerUrl: 'https://amoy.polygonscan.com',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18,
  },
};

export const POLYGON_MAINNET: Network = {
  name: 'Polygon Mainnet',
  chainId: 137,
  rpcUrl: env.polygonMainnetRpcUrl || 'https://polygon-rpc.com',
  explorerUrl: 'https://polygonscan.com',
  nativeCurrency: {
    name: 'POL',
    symbol: 'POL',
    decimals: 18,
  },
};

export const NETWORKS: Record<string, Network> = {
  amoy: POLYGON_AMOY,
  mainnet: POLYGON_MAINNET,
};

export const DEFAULT_NETWORK = POLYGON_AMOY;

export function getNetworkByChainId(chainId: number): Network | undefined {
  return Object.values(NETWORKS).find((n) => n.chainId === chainId);
}
