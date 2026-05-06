// Web-compatible button wrapper
// Fixes TouchableOpacity not responding to clicks on React Native Web

import React from 'react';
import { TouchableOpacity, Platform, ViewProps } from 'react-native';

interface WebButtonProps extends ViewProps {
  onPress?: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
}

export function WebButton({ onPress, disabled, children, style, ...props }: WebButtonProps) {
  const handleClick = (e: any) => {
    if (!disabled && onPress) {
      onPress();
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      {...(Platform.OS === 'web' ? { onClick: handleClick } : {})}
      style={style}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
}
