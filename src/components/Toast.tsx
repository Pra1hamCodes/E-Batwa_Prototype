// eBatwa — Toast Component
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme/colors';

type ToastType = 'success' | 'error' | 'info';
interface ToastProps { visible: boolean; message: string; type?: ToastType; onHide: () => void; duration?: number; }

const typeColors: Record<ToastType, string> = { success: colors.success, error: colors.danger, info: colors.accentSecondary };

export function Toast({ visible, message, type = 'info', onHide, duration = 3000 }: ToastProps): React.JSX.Element | null {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      const timer = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => onHide());
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration, onHide, opacity]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.container, { opacity, borderLeftColor: typeColors[type] }]}>
      <Text style={styles.message}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', bottom: 100, left: 20, right: 20, backgroundColor: colors.surfaceLight, borderRadius: 12, padding: 16, borderLeftWidth: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  message: { color: colors.textPrimary, fontSize: 14 },
});
