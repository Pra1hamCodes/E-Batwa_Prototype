// eBatwa — Alchemy Enhanced API Service
// Uses Alchemy's enhanced APIs for transaction history.

import { env } from '../config/env';
import { Transaction } from '../types';

const ALCHEMY_BASE_MAINNET = 'https://polygon-mainnet.g.alchemy.com/v2';
const ALCHEMY_BASE_AMOY = 'https://polygon-amoy.g.alchemy.com/v2';

interface AlchemyTransfer {
  hash: string;
  from: string;
  to: string;
  value: number | null;
  asset: string;
  category: string;
  blockNum: string;
  metadata: { blockTimestamp: string };
}

interface AlchemyResponse {
  result: {
    transfers: AlchemyTransfer[];
  };
}

/**
 * Fetches asset transfers for an address using Alchemy's alchemy_getAssetTransfers.
 */
export async function fetchTransactionHistory(
  address: string,
  networkName: string,
  pageSize: number = 50
): Promise<Transaction[]> {
  const apiKey = env.alchemyApiKey;
  if (!apiKey) {
    return [];
  }

  const base = networkName === 'Polygon Mainnet' ? ALCHEMY_BASE_MAINNET : ALCHEMY_BASE_AMOY;
  const url = `${base}/${apiKey}`;

  try {
    // Fetch sent transactions
    const sentResponse = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'alchemy_getAssetTransfers',
        params: [{
          fromAddress: address,
          category: ['external', 'erc20'],
          order: 'desc',
          maxCount: `0x${pageSize.toString(16)}`,
          withMetadata: true,
        }],
      }),
    });

    // Fetch received transactions
    const receivedResponse = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'alchemy_getAssetTransfers',
        params: [{
          toAddress: address,
          category: ['external', 'erc20'],
          order: 'desc',
          maxCount: `0x${pageSize.toString(16)}`,
          withMetadata: true,
        }],
      }),
    });

    const sentData: AlchemyResponse = await sentResponse.json();
    const receivedData: AlchemyResponse = await receivedResponse.json();

    const sentTxns = (sentData.result?.transfers ?? []).map((t) =>
      mapAlchemyTransfer(t, address, 'send')
    );

    const receivedTxns = (receivedData.result?.transfers ?? []).map((t) =>
      mapAlchemyTransfer(t, address, 'receive')
    );

    // Merge, deduplicate by hash, and sort by timestamp descending
    const all = [...sentTxns, ...receivedTxns];
    const deduped = deduplicateByHash(all);
    deduped.sort((a, b) => b.timestamp - a.timestamp);

    return deduped.slice(0, 100);
  } catch {
    return [];
  }
}

function mapAlchemyTransfer(
  transfer: AlchemyTransfer,
  myAddress: string,
  defaultType: 'send' | 'receive'
): Transaction {
  const timestamp = transfer.metadata?.blockTimestamp
    ? new Date(transfer.metadata.blockTimestamp).getTime()
    : Date.now();

  return {
    hash: transfer.hash,
    type: transfer.from.toLowerCase() === myAddress.toLowerCase() ? 'send' : 'receive',
    from: transfer.from,
    to: transfer.to ?? '',
    value: transfer.value?.toString() ?? '0',
    valueUSD: 0,
    tokenSymbol: transfer.asset ?? 'MATIC',
    gasUsed: '0',
    gasFeeUSD: 0,
    blockNumber: parseInt(transfer.blockNum, 16) || 0,
    timestamp,
    status: 'confirmed',
  };
}

function deduplicateByHash(txns: Transaction[]): Transaction[] {
  const seen = new Set<string>();
  return txns.filter((t) => {
    if (seen.has(t.hash)) return false;
    seen.add(t.hash);
    return true;
  });
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number = 10_000
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(timeout);
  }
}
