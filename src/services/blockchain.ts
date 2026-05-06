// eBatwa — Blockchain Operations
// All on-chain read/write operations. Uses ethers.js v6.

import { ethers } from 'ethers';
import { Network } from '../types';
import { getProvider, getWalletSigner } from './provider';

// Minimal ERC-20 ABI for balance + transfer
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
];

/**
 * Gets the native token (MATIC/POL) balance for an address.
 * Returns formatted string with up to 6 decimal places.
 */
export async function getNativeBalance(
  address: string,
  network: Network
): Promise<string> {
  if (!ethers.isAddress(address)) {
    throw new Error(`Invalid address: ${address}`);
  }

  const provider = getProvider(network);
  const balance = await provider.getBalance(address);
  const formatted = ethers.formatEther(balance);

  // Limit to 6 decimal places
  const parts = formatted.split('.');
  if (parts.length === 2 && parts[1].length > 6) {
    return `${parts[0]}.${parts[1].slice(0, 6)}`;
  }
  return formatted;
}

/**
 * Gets an ERC-20 token balance for an address.
 */
export async function getERC20Balance(
  address: string,
  tokenAddress: string,
  decimals: number,
  network: Network
): Promise<string> {
  if (!ethers.isAddress(address)) {
    throw new Error(`Invalid wallet address: ${address}`);
  }
  if (!ethers.isAddress(tokenAddress)) {
    throw new Error(`Invalid token address: ${tokenAddress}`);
  }

  const provider = getProvider(network);
  const contract = new ethers.Contract(tokenAddress, ERC20_ABI, provider);
  const balance: bigint = await contract.balanceOf(address);
  const formatted = ethers.formatUnits(balance, decimals);

  const parts = formatted.split('.');
  if (parts.length === 2 && parts[1].length > 6) {
    return `${parts[0]}.${parts[1].slice(0, 6)}`;
  }
  return formatted;
}

/**
 * Estimates gas for a transaction.
 */
export async function estimateGas(
  tx: ethers.TransactionRequest,
  network: Network
): Promise<bigint> {
  const provider = getProvider(network);
  return provider.estimateGas(tx);
}

/**
 * Gets current fee data from the network.
 */
export async function getFeeData(network: Network): Promise<ethers.FeeData> {
  const provider = getProvider(network);
  return provider.getFeeData();
}

/**
 * Sends a native token (MATIC/POL) transaction.
 * Caller MUST have already authenticated via biometric.
 * Returns the transaction hash.
 */
export async function sendNativeTransaction(
  to: string,
  amount: string,
  gasPrice: bigint,
  network: Network
): Promise<string> {
  if (!ethers.isAddress(to)) {
    throw new Error(`Invalid recipient address: ${to}`);
  }

  const signer = await getWalletSigner(network);
  const value = ethers.parseEther(amount);

  const tx = await signer.sendTransaction({
    to,
    value,
    gasPrice,
  });

  return tx.hash;
}

/**
 * Sends an ERC-20 token transfer.
 * Caller MUST have already authenticated via biometric.
 * Returns the transaction hash.
 */
export async function sendERC20Transaction(
  tokenAddress: string,
  to: string,
  amount: string,
  decimals: number,
  gasPrice: bigint,
  network: Network
): Promise<string> {
  if (!ethers.isAddress(to)) {
    throw new Error(`Invalid recipient address: ${to}`);
  }
  if (!ethers.isAddress(tokenAddress)) {
    throw new Error(`Invalid token address: ${tokenAddress}`);
  }

  const signer = await getWalletSigner(network);
  const contract = new ethers.Contract(tokenAddress, ERC20_ABI, signer);
  const parsedAmount = ethers.parseUnits(amount, decimals);

  const tx = await contract.transfer(to, parsedAmount, { gasPrice });
  return tx.hash;
}

/**
 * Gets the transaction receipt for a given hash.
 */
export async function getTransactionReceipt(
  hash: string,
  network: Network
): Promise<ethers.TransactionReceipt | null> {
  const provider = getProvider(network);
  return provider.getTransactionReceipt(hash);
}
