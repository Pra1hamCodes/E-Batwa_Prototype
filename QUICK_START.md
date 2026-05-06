# eBatwa Quick Start Guide

## Get Started in 5 Minutes

### 1. Install Dependencies
```bash
cd eBatwa-main
npm install
```

### 2. Set Environment Variables
```bash
# Copy example to local config
cp .env.example .env.local

# Edit .env.local and add your keys:
# - POLYGON_AMOY_RPC_URL
# - POLYGON_MAINNET_RPC_URL  
# - ALCHEMY_API_KEY
# - COINGECKO_API_KEY
```

### 3. Start Development Server

**Web Browser**
```bash
npm start -- --web
```
Opens at `http://localhost:8081`

**iOS**
```bash
npm start -- --ios
```

**Android**
```bash
npm start -- --android
```

## Quick Test Flow

1. **Create Wallet** → Welcome screen → "Create New Wallet" or "Import Wallet"
2. **Set Biometric** → Confirm fingerprint/face
3. **View Balance** → HomeScreen shows real balance from blockchain
4. **Scan QR** → Send screen → tap QR icon → scan another wallet address
5. **Send MATIC** → Enter amount → Select gas fee → Sign with biometric
6. **View History** → Activity screen → See transactions with filters
7. **Export Phrase** → Settings → View Recovery Phrase → Biometric auth

## Key Features Tested

- ✅ **Real Balance**: Pulls from blockchain, updates every 30s
- ✅ **QR Scanning**: Camera-based address capture
- ✅ **Transaction Send**: Full flow with gas selection + biometric signing
- ✅ **History Filtering**: All/Sent/Received/Swapped/Pending
- ✅ **Recovery Phrase**: Biometric-gated, auto-clears clipboard
- ✅ **Network Switch**: Toggle between testnet (Amoy) and mainnet
- ✅ **Offline Mode**: Uses cached data if API fails

## Debugging

### Enable Verbose Logging
```bash
# In terminal where you ran npm start, press 'j' to open debugger
```

### Check Redux Store
Open browser DevTools → React DevTools → Zustand store state

### TypeScript Errors
```bash
npx tsc --noEmit
```

### Common Issues

**"No wallet found"**
- Create a new wallet first or import existing mnemonic

**"Biometric not available on web"**
- This is expected; biometric auto-passes in browser for development

**"RPC URL not configured"**
- Check `.env.local` has valid RPC URLs

**"Transaction fails silently"**
- Check DevTools console for error messages

## Production Build

### For Testing (EAS)
```bash
eas build --platform ios
eas build --platform android
```

### For App Stores
```bash
# First: Create EAS account at https://expo.dev
eas login

# Then:
eas build --platform ios --auto-submit
eas build --platform android --auto-submit
```

## File Structure

```
src/
├── screens/              # All UI screens
├── components/           # Reusable UI components
├── services/             # Backend API calls (blockchain, prices, etc)
├── store/                # Zustand state management
├── crypto/               # Wallet generation, signing, secure storage
├── hooks/                # Custom React hooks
├── navigation/           # Navigation config
├── config/               # Networks, tokens, environment
├── types/                # TypeScript types
├── theme/                # Colors and styling
└── utils/                # Helpers (format, validate, etc)
```

## Configuration Files

- `app.json` — Expo app metadata
- `tsconfig.json` — TypeScript config
- `.env.example` — Environment variables template
- `tailwind.config.js` — Tailwind CSS config
- `babel.config.js` — Babel transpiler config

## Support

For issues:
1. Check `PRODUCTION_READY.md` for feature details
2. Check `FILES_MODIFIED.md` for what changed
3. Review TypeScript errors: `npx tsc --noEmit`
4. Check browser console for runtime errors

## Performance Tips

- Balance polling: 30 seconds (configurable in `useWalletSync`)
- Gas polling: 15 seconds
- Pending txn polling: 10 seconds (stops after 30 mins)
- All data cached in AsyncStorage for offline access
- Chart data calculated from last 9 transactions

---

**Status**: ✅ Production Ready
**Last Updated**: May 6, 2026
**Frontend**: Connected ✅ | Backend Services: Connected ✅ | Security: Biometric-gated ✅
