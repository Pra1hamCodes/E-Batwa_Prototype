/**
 * eBatwa — Backend Bridge (Web)
 * Connects the static HTML pages to the same blockchain services
 * used by the React Native app: ethers.js v6, CoinGecko, Alchemy.
 * 
 * This module mirrors the logic in:
 *   src/services/blockchain.ts
 *   src/services/provider.ts
 *   src/services/prices.ts
 *   src/services/gas.ts
 *   src/services/alchemy.ts
 *   src/crypto/keystore.ts
 *   src/store/walletStore.ts
 */

// ── CONFIG ──
const CONFIG = {
  POLYGON_AMOY: {
    name: 'Polygon Amoy',
    chainId: 80002,
    rpcUrl: 'https://rpc-amoy.polygon.technology',
    explorerUrl: 'https://amoy.polygonscan.com',
    symbol: 'MATIC',
  },
  POLYGON_MAINNET: {
    name: 'Polygon Mainnet',
    chainId: 137,
    rpcUrl: 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com',
    symbol: 'POL',
  },
  COINGECKO_BASE: 'https://api.coingecko.com/api/v3',
  SYMBOL_TO_COINGECKO: {
    MATIC: 'matic-network', POL: 'matic-network',
    USDC: 'usd-coin', USDT: 'tether',
    WETH: 'weth', DAI: 'dai', ETH: 'ethereum',
    BTC: 'bitcoin', SOL: 'solana',
  },
};

// ── STORAGE (localStorage — mirrors expo-secure-store on web) ──
const KEYS = {
  PK: 'ebatwa_pk',
  MNEMONIC: 'ebatwa_mnemonic',
  EXISTS: 'ebatwa_wallet_exists',
  NETWORK: 'ebatwa_network',
  TXNS: 'ebatwa_txns_',
};

const Storage = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { } },
  del: (k) => { try { localStorage.removeItem(k); } catch { } },
};

// ── WALLET CORE ──
const Wallet = {
  exists() { return Storage.get(KEYS.EXISTS) === 'true'; },

  async generate() {
    if (typeof ethers === 'undefined') throw new Error('ethers.js not loaded');
    const wallet = ethers.Wallet.createRandom();
    const mnemonic = wallet.mnemonic;
    return {
      mnemonic: mnemonic.phrase,
      privateKey: wallet.privateKey,
      address: wallet.address,
    };
  },

  async importFromMnemonic(phrase) {
    const mnemonic = ethers.Mnemonic.fromPhrase(phrase.trim().toLowerCase());
    const hd = ethers.HDNodeWallet.fromMnemonic(mnemonic, "m/44'/60'/0'/0/0");
    return { privateKey: hd.privateKey, address: hd.address };
  },

  async importFromPrivateKey(pk) {
    const key = pk.startsWith('0x') ? pk : `0x${pk}`;
    const w = new ethers.Wallet(key);
    return { privateKey: w.privateKey, address: w.address };
  },

  save(privateKey, mnemonic) {
    Storage.set(KEYS.PK, privateKey);
    if (mnemonic) Storage.set(KEYS.MNEMONIC, mnemonic);
    Storage.set(KEYS.EXISTS, 'true');
  },

  getAddress() {
    const pk = Storage.get(KEYS.PK);
    if (!pk) return null;
    try {
      return new ethers.Wallet(pk).address;
    } catch { return null; }
  },

  getPrivateKey() { return Storage.get(KEYS.PK); },
  getMnemonic() { return Storage.get(KEYS.MNEMONIC); },

  delete() {
    Storage.del(KEYS.PK);
    Storage.del(KEYS.MNEMONIC);
    Storage.del(KEYS.EXISTS);
  },
};

// ── NETWORK ──
let currentNetwork = CONFIG.POLYGON_AMOY;
const Network = {
  get() { return currentNetwork; },
  set(net) { currentNetwork = net; Storage.set(KEYS.NETWORK, JSON.stringify(net)); },
  toggle() {
    currentNetwork = currentNetwork.chainId === 80002 ? CONFIG.POLYGON_MAINNET : CONFIG.POLYGON_AMOY;
    Storage.set(KEYS.NETWORK, JSON.stringify(currentNetwork));
    return currentNetwork;
  },
  init() {
    try {
      const saved = Storage.get(KEYS.NETWORK);
      if (saved) currentNetwork = JSON.parse(saved);
    } catch { }
  },
};

// ── PROVIDER ──
const providerCache = {};
function getProvider(network) {
  network = network || currentNetwork;
  if (providerCache[network.chainId]) return providerCache[network.chainId];
  const p = new ethers.JsonRpcProvider(network.rpcUrl, {
    name: network.name, chainId: network.chainId,
  });
  providerCache[network.chainId] = p;
  return p;
}

function getSigner(network) {
  const pk = Wallet.getPrivateKey();
  if (!pk) throw new Error('No wallet loaded');
  return new ethers.Wallet(pk, getProvider(network));
}

// ── BLOCKCHAIN ──
const Blockchain = {
  async getNativeBalance(address, network) {
    const provider = getProvider(network);
    const bal = await provider.getBalance(address);
    const formatted = ethers.formatEther(bal);
    const parts = formatted.split('.');
    if (parts.length === 2 && parts[1].length > 6) return `${parts[0]}.${parts[1].slice(0, 6)}`;
    return formatted;
  },

  async getERC20Balance(address, tokenAddress, decimals, network) {
    const provider = getProvider(network);
    const abi = ['function balanceOf(address) view returns (uint256)'];
    const contract = new ethers.Contract(tokenAddress, abi, provider);
    const bal = await contract.balanceOf(address);
    return ethers.formatUnits(bal, decimals);
  },

  async sendNativeTransaction(to, amount, gasPrice, network) {
    const signer = getSigner(network);
    const tx = await signer.sendTransaction({
      to, value: ethers.parseEther(amount), gasPrice,
    });
    return tx.hash;
  },

  async getGasPrices(network) {
    const provider = getProvider(network);
    const feeData = await provider.getFeeData();
    const base = feeData.gasPrice || BigInt(30_000_000_000);
    return {
      slow: (base * 110n) / 100n,
      standard: (base * 130n) / 100n,
      fast: (base * 160n) / 100n,
    };
  },
};

// ── PRICES ──
let priceCache = { prices: {}, ts: 0 };
const Prices = {
  async getUSD(symbols) {
    if (Date.now() - priceCache.ts < 60000) return priceCache.prices;
    const ids = symbols.map(s => CONFIG.SYMBOL_TO_COINGECKO[s.toUpperCase()]).filter(Boolean);
    if (!ids.length) return priceCache.prices;
    try {
      const r = await fetch(`${CONFIG.COINGECKO_BASE}/simple/price?ids=${ids.join(',')}&vs_currencies=usd&include_24hr_change=true`);
      if (!r.ok) return priceCache.prices;
      const data = await r.json();
      const prices = {};
      symbols.forEach(s => {
        const id = CONFIG.SYMBOL_TO_COINGECKO[s.toUpperCase()];
        if (id && data[id]) {
          prices[s] = data[id].usd || 0;
          prices[`${s}_change`] = data[id].usd_24h_change || 0;
        }
      });
      priceCache = { prices, ts: Date.now() };
      return prices;
    } catch { return priceCache.prices; }
  },
};

// ── TRANSACTION STORAGE ──
const TxStorage = {
  save(address, txns) {
    Storage.set(`${KEYS.TXNS}${address.toLowerCase()}`, JSON.stringify(txns.slice(0, 100)));
  },
  load(address) {
    try {
      const d = Storage.get(`${KEYS.TXNS}${address.toLowerCase()}`);
      return d ? JSON.parse(d) : [];
    } catch { return []; }
  },
  addPending(address, tx) {
    const all = this.load(address);
    all.unshift(tx);
    this.save(address, all);
  },
};

// ── NAV HELPER ──
const Nav = {
  pages: {
    index: { path: 'index.html', label: 'Home' },
    dashboard: { path: 'dashboard.html', label: 'Dashboard' },
    'assets-history': { path: 'assets-history.html', label: 'Assets' },
    'send-assets': { path: 'send-assets.html', label: 'Send' },
    'security-vault': { path: 'security-vault.html', label: 'Vault' },
    architecture: { path: 'architecture.html', label: 'Architecture' },
    'technical-deep-dive': { path: 'technical-deep-dive.html', label: 'Deep Dive' },
    'cta-footer': { path: 'cta-footer.html', label: 'CTA' },
  },
  go(page) {
    const p = this.pages[page];
    if (p) window.location.href = p.path;
  },
  getCurrentPage() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    return path.replace('.html', '');
  },
};

// ── STATUS INDICATOR ──
function updateConnectionStatus(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const address = Wallet.getAddress();
  if (address) {
    el.textContent = `${address.slice(0, 6)}...${address.slice(-4)}`;
    el.style.color = '#00e639';
  } else {
    el.textContent = 'Not Connected';
    el.style.color = '#ffb4ab';
  }
}

// ── INIT ──
function initBackend() {
  Network.init();
  console.log('[eBatwa] Backend initialized | Network:', currentNetwork.name,
    '| Wallet:', Wallet.exists() ? 'EXISTS' : 'NONE');
}

// Auto-init on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBackend);
} else {
  initBackend();
}

// ── EXPORT (global) ──
window.eBatwa = {
  CONFIG, Storage, Wallet, Network, Blockchain, Prices, TxStorage, Nav,
  getProvider, getSigner, updateConnectionStatus,
};
