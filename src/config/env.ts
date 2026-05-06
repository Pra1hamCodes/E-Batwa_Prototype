// eBatwa — Environment Configuration
// Reads values from app.config.js extras — never inline secrets

import Constants from 'expo-constants';

interface EnvConfig {
  polygonAmoyRpcUrl: string;
  polygonMainnetRpcUrl: string;
  alchemyApiKey: string;
  coingeckoApiKey: string;
}

const extras = Constants.expirationDate ? {} : (Constants.expoConfig?.extra ?? {});

export const env: EnvConfig = {
  polygonAmoyRpcUrl: (extras as Record<string, string>).polygonAmoyRpcUrl || '',
  polygonMainnetRpcUrl: (extras as Record<string, string>).polygonMainnetRpcUrl || '',
  alchemyApiKey: (extras as Record<string, string>).alchemyApiKey || '',
  coingeckoApiKey: (extras as Record<string, string>).coingeckoApiKey || '',
};

/**
 * Validates that all required env vars are set.
 * Call this at app startup to fail fast.
 */
export function validateEnv(): { valid: boolean; missing: string[] } {
  const required: (keyof EnvConfig)[] = ['polygonAmoyRpcUrl'];
  const missing = required.filter((key) => !env[key]);
  return { valid: missing.length === 0, missing };
}
