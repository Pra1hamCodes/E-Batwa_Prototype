// eBatwa — Biometric Hook
// React hook wrapper around biometric authentication.

import { useState, useCallback } from 'react';
import { checkBiometricSupport, requireBiometric, BiometricError } from '../crypto/biometric';
import { BiometricInfo } from '../types';

interface UseBiometricReturn {
  biometricInfo: BiometricInfo | null;
  isAuthenticating: boolean;
  error: string | null;
  checkSupport: () => Promise<BiometricInfo>;
  authenticate: (reason: string) => Promise<boolean>;
}

export function useBiometric(): UseBiometricReturn {
  const [biometricInfo, setBiometricInfo] = useState<BiometricInfo | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkSupport = useCallback(async (): Promise<BiometricInfo> => {
    const info = await checkBiometricSupport();
    setBiometricInfo(info);
    return info;
  }, []);

  const authenticate = useCallback(async (reason: string): Promise<boolean> => {
    setIsAuthenticating(true);
    setError(null);

    try {
      await requireBiometric(reason);
      setIsAuthenticating(false);
      return true;
    } catch (err) {
      setIsAuthenticating(false);
      if (err instanceof BiometricError) {
        setError(err.message);
      } else {
        setError('Authentication failed');
      }
      return false;
    }
  }, []);

  return {
    biometricInfo,
    isAuthenticating,
    error,
    checkSupport,
    authenticate,
  };
}
