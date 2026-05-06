// eBatwa — Clipboard Hook
// Copy text to clipboard with optional auto-clear.

import { useState, useCallback, useRef } from 'react';
import * as Clipboard from 'expo-clipboard';

interface UseClipboardReturn {
  copied: boolean;
  copyToClipboard: (text: string, autoClearMs?: number) => Promise<void>;
}

export function useClipboard(): UseClipboardReturn {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copyToClipboard = useCallback(
    async (text: string, autoClearMs?: number): Promise<void> => {
      await Clipboard.setStringAsync(text);
      setCopied(true);

      // Clear the "copied" indicator after 2 seconds
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);

      // Auto-clear clipboard after specified time (for sensitive data)
      if (autoClearMs) {
        setTimeout(async () => {
          await Clipboard.setStringAsync('');
        }, autoClearMs);
      }
    },
    []
  );

  return { copied, copyToClipboard };
}
