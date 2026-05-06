# eBatwa — Production-Grade Polygon Wallet

eBatwa is a secure, self-custodial, cross-platform (iOS, Android, Web) cryptocurrency wallet built specifically for the Polygon network. Designed with a premium aesthetic and a security-first architecture, it provides users with full control over their digital assets without relying on centralized intermediaries.

## 🏗️ System Architecture

The application follows a strictly modular architecture, separating security, blockchain communication, state management, and the UI layer.

### Core Technologies
- **Framework:** React Native + Expo (SDK 52)
- **Language:** TypeScript (Strict Mode)
- **Blockchain Library:** `ethers.js` (v6)
- **State Management:** `zustand` + `immer` + `persist`
- **Navigation:** React Navigation (Stack & Bottom Tabs)
- **Local Storage:** `expo-secure-store` (Hardware-backed), `AsyncStorage` (Non-sensitive data)

### Security Model
Security is the foundational pillar of eBatwa. The app ensures that sensitive data never leaks into easily accessible storage, logs, or state memory.

1. **Keystore (`src/crypto/keystore.ts`):** 
   - Handles BIP-39 HD wallet generation and imports.
   - Private keys and mnemonics are **only** stored in `expo-secure-store` (hardware-backed keychain on iOS/Android).
   - On the web, it gracefully falls back to `localStorage` (strictly for development/testing).
   - Keys are loaded into memory *only* at the exact moment of signing a transaction and are immediately discarded.
2. **Biometric Gate (`src/crypto/biometric.ts`):**
   - Wraps `expo-local-authentication`.
   - Every sensitive action (viewing recovery phrases, signing transactions) requires explicit Face ID, Touch ID, or device passcode authentication.
3. **Environment Security:**
   - API keys (Infura, Alchemy) are injected via `app.config.js` and `.env` and are strictly git-ignored.

### State Management
State is managed globally using Zustand, segmented into distinct logical updates:
- **Persisted State:** User preferences (currency, selected network) and cached transaction history are saved via `AsyncStorage` to provide a fast initial load.
- **Volatile State:** Balances, current gas prices, and token prices are refreshed dynamically and kept in memory.
- **Immutability:** State mutations are handled predictably using the `immer` middleware.

### Blockchain & External Services
- **RPC Providers (`src/services/provider.ts`):** Singleton patterns for connecting to Polygon Mainnet and Amoy Testnet.
- **Transaction Handling (`src/services/blockchain.ts`):** Abstracts `ethers.js` logic for fetching balances and sending both Native (MATIC) and ERC-20 tokens.
- **Gas Oracle (`src/services/gas.ts`):** Fetches real-time Polygon gas prices, calculating Slow, Standard, and Fast tiers.
- **Price Feeds (`src/services/prices.ts`):** Integrates with CoinGecko for real-time USD value conversion of portfolio assets.
- **History (`src/services/alchemy.ts`):** Leverages Alchemy APIs to construct a robust, historical transaction feed.

---

## 🛠️ Approach & Methodology

### 1. Security-First Implementation
Rather than building features and adding security later, eBatwa was architected around the Keystore. The state store does not know the user's private key. Instead, the store asks the Keystore to sign payloads, which in turn triggers the Biometric module.

### 2. Platform-Aware Design
The application is built to run flawlessly across Mobile (iOS/Android) and Web.
- **Storage:** Automatically switches between SecureStore (Native) and LocalStorage (Web).
- **Authentication:** Skips hardware-level biometrics on the web while enforcing them strictly on native devices.
- **UI/UX:** Uses custom CSS injection on the web (for cursors, scrollbars, and fonts) while relying on native Animated API drivers on mobile.

### 3. Premium, Dynamic UI
The design system avoids generic mobile aesthetics.
- **Theme:** A strict dark mode palette featuring deep blacks (`#0a0a0a`), sleek surfaces, and vibrant orange/red accents (`#e8360a`, `#ff8c42`).
- **Animations:** Extensive use of `Animated.spring` and `Animated.timing` for micro-interactions (button presses, screen entrances, glowing orbs, and layout transitions).
- **Typography:** Purposeful pairing of Space Mono (for addresses and hashes) and modern sans-serifs (Inter/Syne) for readability and style.

---

## 📂 Project Structure

```text
eBatwa/
├── App.tsx                     # Root entry point & Web styles injection
├── app.config.js               # Expo configuration & env variable mapping
├── src/
│   ├── components/             # Reusable UI elements (GradientButton, TokenRow, etc.)
│   ├── config/                 # Static configs (Networks, ERC-20 Token lists)
│   ├── crypto/                 # Core security (Keystore, Biometrics)
│   ├── hooks/                  # Custom React hooks (useWalletSync, useClipboard)
│   ├── navigation/             # React Navigation stacks & Custom Tab Bar
│   ├── screens/                # Main application screens (Home, Send, Settings, etc.)
│   ├── services/               # API & Blockchain interactions (Ethers, CoinGecko, Alchemy)
│   ├── store/                  # Zustand global state definition
│   ├── theme/                  # Design system tokens (colors, spacing)
│   ├── types/                  # Global TypeScript interfaces
│   └── utils/                  # Helper functions (Formatting, Validation)
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js (v18+)
- Expo CLI (`npm install -g expo-cli`)

### 1. Install Dependencies
```bash
npm install --legacy-peer-deps
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory based on `.env.example`:
```env
POLYGON_MAINNET_RPC_URL="https://polygon-mainnet.infura.io/v3/YOUR_INFURA_KEY"
POLYGON_AMOY_RPC_URL="https://polygon-amoy.infura.io/v3/YOUR_INFURA_KEY"
ALCHEMY_API_KEY="YOUR_ALCHEMY_KEY"
COINGECKO_API_KEY="YOUR_COINGECKO_KEY"
```

### 3. Run the Application
**For Web:**
```bash
npx expo start --web
```

**For iOS/Android:**
```bash
npx expo start
# Use Expo Go app or a simulator to run
```

---

## ⚠️ Disclaimer
This application deals with real cryptographic keys and mainnet assets. While built with security best practices, the developers assume no liability for lost funds. Always test thoroughly on Testnets (like Polygon Amoy) before interacting with Mainnet funds. Ensure you safeguard your 12-word recovery phrase.
