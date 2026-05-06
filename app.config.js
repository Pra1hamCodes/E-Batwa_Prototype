// Load environment variables from .env
require('dotenv').config();

module.exports = {
  expo: {
    name: 'eBatwa',
    slug: 'ebatwa',
    version: '2.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'dark',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#0a0a0a',
    },
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTablet: false,
      bundleIdentifier: 'com.ebatwa.wallet',
      infoPlist: {
        NSFaceIDUsageDescription: 'eBatwa uses Face ID to secure your wallet.',
        NSCameraUsageDescription: 'eBatwa uses the camera to scan QR codes for wallet addresses.',
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#0a0a0a',
      },
      package: 'com.ebatwa.wallet',
      permissions: ['USE_BIOMETRIC', 'USE_FINGERPRINT', 'CAMERA'],
    },
    web: {
      favicon: './assets/favicon.png',
    },
    extra: {
      polygonAmoyRpcUrl: process.env.POLYGON_AMOY_RPC_URL || '',
      polygonMainnetRpcUrl: process.env.POLYGON_MAINNET_RPC_URL || '',
      alchemyApiKey: process.env.ALCHEMY_API_KEY || '',
      coingeckoApiKey: process.env.COINGECKO_API_KEY || '',
    },
    plugins: [
      'expo-secure-store',
      'expo-local-authentication',
    ],
  },
};
