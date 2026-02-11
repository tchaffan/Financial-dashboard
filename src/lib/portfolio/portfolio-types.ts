// Portfolio integration types and interfaces

export type ConnectionType = "crypto_wallet" | "broker_api";
export type AssetType = "crypto" | "stock" | "etf" | "forex" | "commodity";
export type Network = "ethereum" | "bitcoin" | "solana" | "polygon" | "arbitrum" | "optimism" | "bsc" | "avalanche";

export interface PortfolioConnection {
  id: number;
  userId: string;
  connectionType: ConnectionType;
  provider: string;
  name: string;
  credentials: Record<string, string>;
  network?: Network;
  isEnabled: boolean;
  lastSyncedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PortfolioPosition {
  id: number;
  userId: string;
  connectionId: number;
  symbol: string;
  assetType: AssetType;
  quantity: number;
  averagePrice: number;
  currentPrice?: number;
  currentValue?: number;
  profitLoss?: number;
  profitLossPercent?: number;
  currency: string;
  lastSyncedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface WalletBalance {
  address: string;
  balance: number;
  balanceUsd: number;
  tokens: TokenBalance[];
}

export interface TokenBalance {
  symbol: string;
  name: string;
  balance: number;
  balanceUsd: number;
  price: number;
  decimals: number;
  contractAddress?: string;
}

export interface BrokerPosition {
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercent: number;
  currency: string;
}

// ============================================================================
// Crypto Wallet Providers
// ============================================================================

export interface CryptoWalletProvider {
  name: string;
  networks: Network[];
  fetchBalance: (address: string, network: Network) => Promise<WalletBalance>;
  fetchTransactions?: (address: string, network: Network) => Promise<any[]>;
}

// ============================================================================
// Broker API Providers
// ============================================================================

export interface BrokerProvider {
  name: string;
  baseUrl: string;
  authenticate: (apiKey: string, apiSecret?: string) => Promise<boolean>;
  fetchPositions: () => Promise<BrokerPosition[]>;
  fetchAccountSummary?: () => Promise<any>;
  placeOrder?: (order: any) => Promise<any>;
}

// ============================================================================
// Supported Providers
// ============================================================================

export const CRYPTO_WALLET_PROVIDERS: Record<string, CryptoWalletProvider> = {
  metamask: {
    name: "MetaMask",
    networks: ["ethereum", "polygon", "arbitrum", "optimism", "bsc", "avalanche"],
    fetchBalance: async (address: string, network: Network) => {
      // Implementation would use Web3.js or Ethers.js
      return {
        address,
        balance: 0,
        balanceUsd: 0,
        tokens: [],
      };
    },
  },
  phantom: {
    name: "Phantom",
    networks: ["solana"],
    fetchBalance: async (address: string, network: Network) => {
      // Implementation would use Solana Web3.js
      return {
        address,
        balance: 0,
        balanceUsd: 0,
        tokens: [],
      };
    },
  },
  trustwallet: {
    name: "Trust Wallet",
    networks: ["ethereum", "bitcoin", "solana", "polygon", "bsc", "avalanche"],
    fetchBalance: async (address: string, network: Network) => {
      return {
        address,
        balance: 0,
        balanceUsd: 0,
        tokens: [],
      };
    },
  },
  coinbase_wallet: {
    name: "Coinbase Wallet",
    networks: ["ethereum", "polygon", "arbitrum", "optimism", "bsc"],
    fetchBalance: async (address: string, network: Network) => {
      return {
        address,
        balance: 0,
        balanceUsd: 0,
        tokens: [],
      };
    },
  },
};

export const BROKER_API_PROVIDERS: Record<string, BrokerProvider> = {
  trading212: {
    name: "Trading212",
    baseUrl: "https://www.trading212.com/api/v0",
    authenticate: async (apiKey: string) => {
      // Trading212 API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from Trading212 API
      return [];
    },
  },
  binance: {
    name: "Binance",
    baseUrl: "https://api.binance.com",
    authenticate: async (apiKey: string, apiSecret?: string) => {
      // Binance API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from Binance API
      return [];
    },
  },
  coinbase: {
    name: "Coinbase",
    baseUrl: "https://api.coinbase.com",
    authenticate: async (apiKey: string, apiSecret?: string) => {
      // Coinbase API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from Coinbase API
      return [];
    },
  },
  kraken: {
    name: "Kraken",
    baseUrl: "https://api.kraken.com",
    authenticate: async (apiKey: string, apiSecret?: string) => {
      // Kraken API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from Kraken API
      return [];
    },
  },
  interactive_brokers: {
    name: "Interactive Brokers",
    baseUrl: "https://api.ibkr.com",
    authenticate: async (apiKey: string, apiSecret?: string) => {
      // Interactive Brokers API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from IBKR API
      return [];
    },
  },
  alpaca: {
    name: "Alpaca",
    baseUrl: "https://api.alpaca.markets",
    authenticate: async (apiKey: string, apiSecret?: string) => {
      // Alpaca API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from Alpaca API
      return [];
    },
  },
  degiro: {
    name: "DEGIRO",
    baseUrl: "https://api.degiro.nl",
    authenticate: async (apiKey: string, apiSecret?: string) => {
      // DEGIRO API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from DEGIRO API
      return [];
    },
  },
  etoro: {
    name: "eToro",
    baseUrl: "https://api.etoro.com",
    authenticate: async (apiKey: string, apiSecret?: string) => {
      // eToro API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from eToro API
      return [];
    },
  },
  tastytrade: {
    name: "Tastytrade",
    baseUrl: "https://api.tastytrade.com",
    authenticate: async (apiKey: string, apiSecret?: string) => {
      // Tastytrade API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from Tastytrade API
      return [];
    },
  },
  webull: {
    name: "Webull",
    baseUrl: "https://api.webull.com",
    authenticate: async (apiKey: string, apiSecret?: string) => {
      // Webull API authentication
      return true;
    },
    fetchPositions: async () => {
      // Implementation would fetch from Webull API
      return [];
    },
  },
};

// ============================================================================
// Network Configuration
// ============================================================================

export const NETWORK_CONFIG: Record<Network, { name: string; chainId: number; rpcUrl: string; explorerUrl: string }> = {
  ethereum: {
    name: "Ethereum",
    chainId: 1,
    rpcUrl: "https://eth.llamarpc.com",
    explorerUrl: "https://etherscan.io",
  },
  bitcoin: {
    name: "Bitcoin",
    chainId: 0,
    rpcUrl: "https://blockstream.info/api",
    explorerUrl: "https://blockstream.info",
  },
  solana: {
    name: "Solana",
    chainId: 0,
    rpcUrl: "https://api.mainnet-beta.solana.com",
    explorerUrl: "https://explorer.solana.com",
  },
  polygon: {
    name: "Polygon",
    chainId: 137,
    rpcUrl: "https://polygon.llamarpc.com",
    explorerUrl: "https://polygonscan.com",
  },
  arbitrum: {
    name: "Arbitrum",
    chainId: 42161,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    explorerUrl: "https://arbiscan.io",
  },
  optimism: {
    name: "Optimism",
    chainId: 10,
    rpcUrl: "https://mainnet.optimism.io",
    explorerUrl: "https://optimistic.etherscan.io",
  },
  bsc: {
    name: "BNB Smart Chain",
    chainId: 56,
    rpcUrl: "https://bsc-dataseed.binance.org",
    explorerUrl: "https://bscscan.com",
  },
  avalanche: {
    name: "Avalanche",
    chainId: 43114,
    rpcUrl: "https://api.avax.network/ext/bc/C/rpc",
    explorerUrl: "https://snowtrace.io",
  },
};
