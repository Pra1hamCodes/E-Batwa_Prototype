// eBatwa — Biometric Authentication Gate
// Wraps expo-local-authentication for biometric/PIN authentication.
// On web: auto-passes (biometrics not available).
// On native: every sensitive operation MUST call requireBiometric() first.

import { Platform } from 'react-native';
import { BiometricInfo } from '../types';

export class BiometricError extends Error {
  constructor(message: string, public readonly reason?: string) {
    super(message);
    this.name = 'BiometricError';
  }
}

/**
 * Checks if biometric authentication is available on this device.
 */
export async function checkBiometricSupport(): Promise<BiometricInfo> {
  if (Platform.OS === 'web') {
    return { available: false, type: 'none' };
  }

  try {
    const LocalAuthentication = await import('expo-local-authentication');
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      return { available: false, type: 'none' };
    }

    const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

    if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      return { available: true, type: 'face' };
    }

    if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      return { available: true, type: 'fingerprint' };
    }

    return { available: true, type: 'fingerprint' };
  } catch {
    return { available: false, type: 'none' };
  }
}

/**
 * Prompts the user for biometric authentication.
 * Returns true if authentication succeeded, false otherwise.
 * On web: always returns true (no biometric hardware).
 */
export async function authenticateWithBiometric(reason: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return true; // Web has no biometric — auto-pass for dev
  }

  try {
    const LocalAuthentication = await import('expo-local-authentication');
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
      fallbackLabel: 'Use Passcode',
    });

    return result.success;
  } catch {
    return false;
  }
}

/**
 * Requires biometric authentication — throws BiometricError if it fails.
 * On web: auto-passes.
 */
export async function requireBiometric(reason: string): Promise<void> {
  if (Platform.OS === 'web') {
    return; // Web: no biometric hardware, auto-pass
  }

  const support = await checkBiometricSupport();

  if (!support.available) {
    const LocalAuthentication = await import('expo-local-authentication');
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      disableDeviceFallback: false,
    });

    if (!result.success) {
      throw new BiometricError(
        'Authentication required',
        result.error || 'Device authentication failed'
      );
    }
    return;
  }

  const success = await authenticateWithBiometric(reason);

  if (!success) {
    throw new BiometricError('Biometric authentication failed', 'User cancelled or failed');
  }
}
