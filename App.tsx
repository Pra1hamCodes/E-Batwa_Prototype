// eBatwa — Root App Entry with Web Font Loading
import 'react-native-get-random-values';
import React, { useEffect } from 'react';
import { StatusBar, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { colors } from './src/theme/colors';

// Inject global styles and fonts on web
function useWebStyles() {
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    // Inject Google Fonts
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&family=Space+Grotesk:wght@300;400;500;600&display=swap';
    document.head.appendChild(link);

    // Inject global CSS
    const style = document.createElement('style');
    style.textContent = `
      * {
        box-sizing: border-box;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
      html, body, #root {
        margin: 0;
        padding: 0;
        background-color: ${colors.background};
        font-family: 'Space Grotesk', 'Syne', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        scroll-behavior: smooth;
        overflow-x: hidden;
      }
      body {
        color: ${colors.textPrimary};
      }
      /* Custom scrollbar */
      ::-webkit-scrollbar {
        width: 6px;
      }
      ::-webkit-scrollbar-track {
        background: ${colors.background};
      }
      ::-webkit-scrollbar-thumb {
        background: ${colors.surfaceLight};
        border-radius: 3px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: ${colors.textDimmed};
      }
      /* Selection color */
      ::selection {
        background: rgba(255,90,31,0.3);
        color: ${colors.textPrimary};
      }
    `;
    document.head.appendChild(style);

    // Set page title
    document.title = 'eBatwa — Self-Custodial Polygon Wallet';

    // Set meta theme color
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = colors.background;
    document.head.appendChild(meta);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(style);
      document.head.removeChild(meta);
    };
  }, []);
}

export default function App(): React.JSX.Element {
  useWebStyles();

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} translucent />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
