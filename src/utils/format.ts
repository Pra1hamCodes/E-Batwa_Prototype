// eBatwa — Formatting Utilities

/**
 * Truncates an Ethereum address: 0x1234…5678
 */
export function formatAddress(address: string, chars: number = 4): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, chars + 2)}…${address.slice(-chars)}`;
}

/**
 * Formats a balance string with commas and specified decimal places.
 */
export function formatBalance(balance: string, decimals: number = 4): string {
  const num = parseFloat(balance);
  if (isNaN(num)) return '0';

  // Format with locale commas
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

/**
 * Formats a USD value with $ prefix.
 */
export function formatUSD(value: number): string {
  if (isNaN(value)) return '$0.00';
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Formats Gwei value for display.
 */
export function formatGwei(gwei: string): string {
  const num = parseFloat(gwei);
  if (isNaN(num)) return '0';
  return num.toFixed(1);
}

/**
 * Returns a relative time string (e.g., "5 min ago", "2 hours ago").
 */
export function timeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;

  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Groups transactions by date label.
 */
export function groupByDate(
  items: Array<{ timestamp: number }>
): Map<string, typeof items> {
  const groups = new Map<string, typeof items>();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = today - 86400000;

  for (const item of items) {
    let label: string;
    if (item.timestamp >= today) {
      label = 'Today';
    } else if (item.timestamp >= yesterday) {
      label = 'Yesterday';
    } else {
      label = new Date(item.timestamp).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    }

    if (!groups.has(label)) {
      groups.set(label, []);
    }
    groups.get(label)!.push(item);
  }

  return groups;
}

/**
 * Formats a 24h percentage change.
 */
export function formatChange(change: number): string {
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(2)}%`;
}
