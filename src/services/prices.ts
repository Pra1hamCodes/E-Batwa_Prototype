// eBatwa — Price Feed Service
// Fetches token prices from CoinGecko with caching and graceful fallback.

import { PriceCache } from '../types';

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';
const CACHE_TTL_MS = 60_000; // 60 seconds

// CoinGecko ID mapping for our supported tokens
const SYMBOL_TO_COINGECKO_ID: Record<string, string> = {
  MATIC: 'matic-network',
  POL: 'matic-network',
  USDC: 'usd-coin',
  USDT: 'tether',
  WETH: 'wethereum',
  DAI: 'dai',
  ETH: 'ethereum',
};

let cache: PriceCache = { prices: {}, timestamp: 0 };

/**
 * Fetches USD prices for the given token symbols.
 * Caches results for 60 seconds. Returns last known prices on API failure.
 */
export async function getTokenPricesUSD(
  symbols: string[]
): Promise<Record<string, number>> {
  const now = Date.now();

  // Return cache if still fresh
  if (now - cache.timestamp < CACHE_TTL_MS) {
    return cache.prices;
  }

  const ids = symbols
    .map((s) => SYMBOL_TO_COINGECKO_ID[s.toUpperCase()])
    .filter(Boolean);

  if (ids.length === 0) {
    return cache.prices;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const response = await fetch(
      `${COINGECKO_BASE}/simple/price?ids=${ids.join(',')}&vs_currencies=usd&include_24hr_change=true`,
      { signal: controller.signal }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`CoinGecko API returned ${response.status}`);
    }

    const data = await response.json();
    const prices: Record<string, number> = {};
    const changes: Record<string, number> = {};

    for (const symbol of symbols) {
      const geckoId = SYMBOL_TO_COINGECKO_ID[symbol.toUpperCase()];
      if (geckoId && data[geckoId]) {
        prices[symbol.toUpperCase()] = data[geckoId].usd ?? 0;
        changes[`${symbol.toUpperCase()}_change`] = data[geckoId].usd_24h_change ?? 0;
      }
    }

    // Merge changes into prices object
    Object.assign(prices, changes);

    cache = { prices, timestamp: now };
    return prices;
  } catch {
    // Gracefully return last known prices — never crash the UI
    return cache.prices;
  }
}

/**
 * Fetches MATIC price history for the sparkline chart.
 * Returns array of [timestamp, price] pairs.
 */
export async function getMaticPriceHistory(
  days: number = 1
): Promise<Array<[number, number]>> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    const response = await fetch(
      `${COINGECKO_BASE}/coins/matic-network/market_chart?vs_currency=usd&days=${days}`,
      { signal: controller.signal }
    );

    clearTimeout(timeout);

    if (!response.ok) return [];

    const data = await response.json();
    return data.prices ?? [];
  } catch {
    return [];
  }
}

/**
 * Resets the price cache (used when switching currency).
 */
export function clearPriceCache(): void {
  cache = { prices: {}, timestamp: 0 };
}
