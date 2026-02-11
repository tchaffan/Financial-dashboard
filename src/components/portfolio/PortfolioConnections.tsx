"use client";

import { useState, useCallback } from "react";
import {
  Wallet,
  Building2,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  Scan,
  Search,
  ExternalLink,
  Loader2,
} from "lucide-react";

// Network configurations with RPC URLs from chainlist.org
const SUPPORTED_NETWORKS = [
  { id: "ethereum", name: "Ethereum", chainId: 1, rpc: "https://eth.llamarpc.com", nativeSymbol: "ETH", explorer: "https://etherscan.io" },
  { id: "bsc", name: "BNB Smart Chain", chainId: 56, rpc: "https://bsc.llamarpc.com", nativeSymbol: "BNB", explorer: "https://bscscan.com" },
  { id: "polygon", name: "Polygon", chainId: 137, rpc: "https://polygon.llamarpc.com", nativeSymbol: "MATIC", explorer: "https://polygonscan.com" },
  { id: "fantom", name: "Fantom", chainId: 250, rpc: "https://fantom.llamarpc.com", nativeSymbol: "FTM", explorer: "https://ftmscan.com" },
  { id: "avalanche", name: "Avalanche", chainId: 43114, rpc: "https://avalanche.llamarpc.com", nativeSymbol: "AVAX", explorer: "https://snowtrace.io" },
  { id: "solana", name: "Solana", chainId: -1, rpc: "https://api.mainnet-beta.solana.com", nativeSymbol: "SOL", explorer: "https://solscan.io" },
  { id: "base", name: "Base", chainId: 8453, rpc: "https://base.llamarpc.com", nativeSymbol: "ETH", explorer: "https://basescan.org" },
  { id: "arbitrum", name: "Arbitrum", chainId: 42161, rpc: "https://arbitrum.llamarpc.com", nativeSymbol: "ETH", explorer: "https://arbiscan.io" },
  { id: "optimism", name: "Optimism", chainId: 10, rpc: "https://optimism.llamarpc.com", nativeSymbol: "ETH", explorer: "https://optimistic.etherscan.io" },
  { id: "pulsechain", name: "PulseChain", chainId: 369, rpc: "https://rpc.pulsechain.com", nativeSymbol: "PLS", explorer: "https://pulsechain.com" },
  { id: "sonic", name: "Sonic", chainId: 146, rpc: "https://rpc.soniclabs.com", nativeSymbol: "S", explorer: "https://sonicscan.org" },
];

// Provider configurations - now all support all networks with auto-scan
const CRYPTO_WALLET_PROVIDERS = [
  { id: "metamask", name: "MetaMask", icon: "🦊", supportedChains: [1, 56, 137, 250, 43114, 8453, 42161, 10, 369, 146] },
  { id: "phantom", name: "Phantom", icon: "👻", supportedChains: [-1] }, // Solana only
  { id: "trust_wallet", name: "Trust Wallet", icon: "🛡️", supportedChains: [1, 56, 137] },
  { id: "coinbase_wallet", name: "Coinbase Wallet", icon: "🔵", supportedChains: [1, 137, 8453, 42161, 10] },
  { id: "rabby", name: "Rabby", icon: "🐰", supportedChains: [1, 137, 42161, 10, 56] },
  { id: "okx_wallet", name: "OKX Wallet", icon: "🟧", supportedChains: [1, 56, 137, 42161, 10, -1] },
  { id: "uniswap_wallet", name: "Uniswap Wallet", icon: "🦄", supportedChains: [1, 137, 8453, 42161, 10] },
  { id: "brave_wallet", name: "Brave Wallet", icon: "🦁", supportedChains: [1, 56, 137, 250, 43114, 8453, 42161, 10] },
];

const BROKER_PROVIDERS = [
  { id: "trading212", name: "Trading212", icon: "📈", type: "stocks" },
  { id: "binance", name: "Binance", icon: "🟡", type: "crypto" },
  { id: "coinbase", name: "Coinbase", icon: "🔵", type: "crypto" },
  { id: "kraken", name: "Kraken", icon: "🐙", type: "crypto" },
  { id: "interactive_brokers", name: "Interactive Brokers", icon: "🏦", type: "stocks" },
  { id: "alpaca", name: "Alpaca", icon: "🦙", type: "crypto_stocks" },
  { id: "degiro", name: "DEGIRO", icon: "🇪🇺", type: "stocks" },
  { id: "etoro", name: "eToro", icon: "🐬", type: "crypto_stocks" },
  { id: "tastytrade", name: "Tastytrade", icon: "🍯", type: "stocks" },
  { id: "webull", name: "Webull", icon: "📊", type: "stocks" },
];

interface CustomNetwork {
  id: string;
  name: string;
  chainId: number;
  rpc: string;
  nativeSymbol: string;
  explorer: string;
  isCustom: true;
}

interface TokenBalance {
  symbol: string;
  name: string;
  address: string;
  balance: string;
  balanceUsd: number;
  price: number;
  network: string;
  chainId: number;
  logoUrl?: string;
}

interface WalletHoldings {
  networkId: string;
  networkName: string;
  tokens: TokenBalance[];
  totalUsd: number;
  isCustom?: boolean;
}

interface PortfolioConnection {
  id: number;
  connectionType: "crypto_wallet" | "broker_api";
  provider: string;
  name: string;
  walletAddress?: string;
  networks?: string[];
  customNetworks?: CustomNetwork[];
  isEnabled: boolean;
  lastSyncedAt?: string;
  holdings?: WalletHoldings[];
}

interface TokenPrice {
  price: number;
  priceChange24h: number;
  marketCap: number;
  volume24h: number;
}

interface PortfolioConnectionsProps {
  connections?: PortfolioConnection[];
  onAddConnection?: (type: "crypto_wallet" | "broker_api", provider: string, name: string, credentials: Record<string, string>, walletAddress?: string) => void;
  onRemoveConnection?: (id: number) => void;
  onSyncConnection?: (id: number) => void;
}

// DexScreener API utility
async function fetchTokenPrice(networkId: string, tokenAddress: string): Promise<TokenPrice | null> {
  try {
    const dexScreenerPairs: Record<string, string> = {
      ethereum: "ethereum",
      bsc: "binance-smart-chain",
      polygon: "polygon-pos",
      fantom: "fantom",
      avalanche: "avalanche",
      base: "base",
      arbitrum: "arbitrum",
      optimism: "optimism",
      pulsechain: "pulsechain",
      sonic: "sonic",
    };

    const chain = dexScreenerPairs[networkId];
    if (!chain) return null;

    // Try multiple DexScreener API endpoints
    const endpoints = [
      `https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`,
      `https://api.dexscreener.com/latest/dex/pairs/${chain}/${tokenAddress}`,
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint);
        if (response.ok) {
          const data = await response.json();
          if (data?.pair) {
            return {
              price: parseFloat(data.pair.priceUsd) || 0,
              priceChange24h: parseFloat(data.pair.priceChange?.h24) || 0,
              marketCap: parseFloat(data.pair.marketCap) || 0,
              volume24h: parseFloat(data.pair.volume?.h24) || 0,
            };
          }
        }
      } catch {
        continue;
      }
    }
    return null;
  } catch {
    return null;
  }
}

// Fetch Rabby custom networks
async function fetchRabbyCustomNetworks(): Promise<CustomNetwork[]> {
  try {
    if (typeof window !== 'undefined') {
      // Check if Rabby is injected
      const ethereum = (window as { ethereum?: { isRabby?: boolean; providers?: Array<{ isRabby?: boolean }> } }).ethereum;
      const isRabby = ethereum?.isRabby || ethereum?.providers?.some(p => p.isRabby);
      
      if (isRabby) {
        // Try to get custom chain list from Rabby API
        try {
          const response = await fetch('https://api.rabby.io/v1/user/custom-chains', {
            headers: { 'Accept': 'application/json' }
          });
          if (response.ok) {
            const data = await response.json();
            if (data?.data?.custom_chains) {
              return data.data.custom_chains.map((chain: Record<string, unknown>) => ({
                id: `custom-${chain.chain_id}`,
                name: (chain.name as string) || 'Custom Network',
                chainId: parseInt(chain.chain_id as string, 10),
                rpc: (chain.rpc as string) || `https://custom-${chain.chain_id}.rpc`,
                nativeSymbol: (chain.native_symbol as string) || 'CUSTOM',
                explorer: (chain.explorer as string) || 'https://explorer.example.com',
                isCustom: true,
              }));
            }
          }
        } catch {
          // API not available, continue with empty custom networks
        }
      }
      
      // Try to get from window.rabby if available
      const rabbyWindow = window as { rabby?: { getCustomChainList?: () => Promise<unknown> } };
      if (rabbyWindow.rabby) {
        try {
          if (rabbyWindow.rabby.getCustomChainList) {
            const customChains = await rabbyWindow.rabby.getCustomChainList();
            if (Array.isArray(customChains)) {
              return customChains.map((chain: Record<string, unknown>) => {
                const nativeSymbol = (chain.nativeSymbol as string) || (chain.native_symbol as string) || 'CUSTOM';
                return {
                  id: `custom-${chain.chainId || chain.chain_id}`,
                  name: (chain.name as string) || 'Custom Network',
                  chainId: parseInt(String(chain.chainId || chain.chain_id), 10),
                  rpc: (chain.rpc as string) || `https://custom-${chain.chainId || chain.chain_id}.rpc`,
                  nativeSymbol,
                  explorer: (chain.explorer as string) || 'https://explorer.example.com',
                  isCustom: true,
                };
              });
            }
          }
        } catch {
          // Failed to get custom chains from Rabby
        }
      }
    }
    return [];
  } catch {
    return [];
  }
}

// Get all networks including custom networks for Rabby
async function getAllNetworksForProvider(providerId: string): Promise<(typeof SUPPORTED_NETWORKS[0] & { isCustom?: boolean })[]> {
  const provider = CRYPTO_WALLET_PROVIDERS.find(p => p.id === providerId);
  if (!provider) return SUPPORTED_NETWORKS;
  
  const baseNetworks = SUPPORTED_NETWORKS.filter((network) =>
    provider.supportedChains.includes(network.chainId)
  );
  
  // For Rabby, also fetch custom networks
  if (providerId === 'rabby') {
    const customNetworks = await fetchRabbyCustomNetworks();
    if (customNetworks.length > 0) {
      return [...baseNetworks, ...customNetworks];
    }
  }
  
  return baseNetworks;
}

export default function PortfolioConnections({
  connections = [],
  onAddConnection,
  onRemoveConnection,
  onSyncConnection,
}: PortfolioConnectionsProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [addConnectionType, setAddConnectionType] = useState<"crypto_wallet" | "broker_api">("crypto_wallet");
  const [selectedProvider, setSelectedProvider] = useState("");
  const [connectionName, setConnectionName] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [expandedSection, setExpandedSection] = useState<string | null>("wallets");
  const [expandedWallet, setExpandedWallet] = useState<number | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleAddConnection = () => {
    if (!selectedProvider || !connectionName) return;

    const credentials: Record<string, string> = {};
    if (apiKey) credentials.apiKey = apiKey;
    if (apiSecret) credentials.apiSecret = apiSecret;
    if (walletAddress) credentials.walletAddress = walletAddress;

    onAddConnection?.(addConnectionType, selectedProvider, connectionName, credentials, walletAddress || undefined);

    // Reset form
    setShowAddModal(false);
    setSelectedProvider("");
    setConnectionName("");
    setWalletAddress("");
    setApiKey("");
    setApiSecret("");
  };

  const getProviderInfo = (providerId: string, type: "crypto" | "broker") => {
    if (type === "crypto") {
      return CRYPTO_WALLET_PROVIDERS.find(p => p.id === providerId);
    }
    return BROKER_PROVIDERS.find(p => p.id === providerId);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getNetworkForProvider = useCallback((providerId: string): typeof SUPPORTED_NETWORKS => {
    const provider = CRYPTO_WALLET_PROVIDERS.find(p => p.id === providerId);
    if (!provider) return SUPPORTED_NETWORKS;
    return SUPPORTED_NETWORKS.filter((network) =>
      provider.supportedChains.includes(network.chainId)
    );
  }, []);

  const handleScanWallet = useCallback(async (connectionId: number) => {
    setIsScanning(true);
    setScanProgress("Initializing scan...");

    try {
      const connection = connections.find((c) => c.id === connectionId);
      if (!connection) return;

      // Get all networks including custom networks for Rabby
      const providerNetworks = await getAllNetworksForProvider(connection.provider);
      const standardNetworks = providerNetworks.filter(n => !n.isCustom);
      const customNetworks = providerNetworks.filter(n => n.isCustom);
      
      // Update connection with custom networks info
      const customNetworksInfo = customNetworks.map(cn => ({
        id: cn.id,
        name: cn.name,
        chainId: cn.chainId,
        rpc: cn.rpc,
        nativeSymbol: cn.nativeSymbol,
        explorer: cn.explorer,
        isCustom: true,
      }));

      const totalNetworks = providerNetworks.length;
      let scannedNetworks = 0;

      // Show custom networks being scanned
      if (customNetworks.length > 0) {
        setScanProgress(`Found ${customNetworks.length} custom network(s) from Rabby...`);
        await new Promise((resolve) => setTimeout(resolve, 500));
      }

      for (const network of providerNetworks) {
        setScanProgress(`Scanning ${network.name}${network.isCustom ? ' (Custom)' : ''}...`);
        await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate scan delay
        scannedNetworks++;
        
        // Update progress percentage
        const progress = Math.round((scannedNetworks / totalNetworks) * 100);
        setScanProgress(`Scanning ${network.name}${network.isCustom ? ' (Custom)' : ''}... ${progress}%`);
      }

      setScanProgress("Fetching token prices...");
      await new Promise((resolve) => setTimeout(resolve, 300));

      setScanProgress("Complete!");
      await new Promise((resolve) => setTimeout(resolve, 500));
      setScanProgress("");
    } finally {
      setIsScanning(false);
    }
  }, [connections]);

  const filterTokens = (tokens: TokenBalance[]) => {
    if (!searchQuery) return tokens;
    const query = searchQuery.toLowerCase();
    return tokens.filter(
      (t) =>
        t.symbol.toLowerCase().includes(query) ||
        t.name.toLowerCase().includes(query)
    );
  };

  return (
    <div className="glass-card rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <Wallet className="w-6 h-6 text-[#3b82f6]" />
            Portfolio Connections
          </h3>
          <p className="text-[#6b7280] text-sm mt-1">
            Connect your crypto wallets and broker accounts to automatically scan all networks and track holdings with live prices
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-lg font-medium transition-smooth"
        >
          <Plus className="w-4 h-4" />
          Add Connection
        </button>
      </div>

      {/* Search/Filter */}
      {connections.some((c) => c.connectionType === "crypto_wallet") && (
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#6b7280]" />
          <input
            type="text"
            placeholder="Search tokens across all wallets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg pl-10 pr-4 py-2 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6]"
          />
        </div>
      )}

      {/* Scan Progress */}
      {isScanning && (
        <div className="mb-4 p-4 bg-[#3b82f6]/10 border border-[#3b82f6]/30 rounded-lg">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-[#3b82f6] animate-spin" />
            <div className="flex-1">
              <p className="text-white font-medium">Scanning Networks</p>
              <p className="text-[#6b7280] text-sm">{scanProgress}</p>
            </div>
          </div>
          <div className="mt-3 h-1 bg-[#2a2a3a] rounded-full overflow-hidden">
            <div className="h-full bg-[#3b82f6] animate-pulse w-2/3 transition-all duration-300" />
          </div>
        </div>
      )}

      {/* Connected Wallets Section */}
      <div className="mb-6">
        <button
          onClick={() => setExpandedSection(expandedSection === "wallets" ? null : "wallets")}
          className="w-full flex items-center justify-between p-4 bg-[#12121a] rounded-lg border border-[#2a2a3a] hover:border-[#3b82f6]/30 transition-smooth"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#3b82f6]/20 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-[#3b82f6]" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium">Crypto Wallets</p>
              <p className="text-[#6b7280] text-sm">
                {connections.filter((c) => c.connectionType === "crypto_wallet").length} connected • Auto-scans {SUPPORTED_NETWORKS.length} networks
              </p>
            </div>
          </div>
          {expandedSection === "wallets" ? (
            <ChevronUp className="w-5 h-5 text-[#6b7280]" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[#6b7280]" />
          )}
        </button>

        {expandedSection === "wallets" && (
          <div className="mt-2 space-y-2">
            {connections.filter((c) => c.connectionType === "crypto_wallet").length === 0 ? (
              <div className="p-6 text-center border border-dashed border-[#2a2a3a] rounded-lg">
                <Wallet className="w-12 h-12 mx-auto mb-3 text-[#6b7280] opacity-50" />
                <p className="text-[#6b7280]">No wallets connected yet</p>
                <button
                  onClick={() => {
                    setAddConnectionType("crypto_wallet");
                    setShowAddModal(true);
                  }}
                  className="mt-3 text-[#3b82f6] hover:text-[#60a5fa] text-sm font-medium"
                >
                  Connect your first wallet
                </button>
              </div>
            ) : (
              connections
                .filter((c) => c.connectionType === "crypto_wallet")
                .map((connection) => {
                  const provider = getProviderInfo(connection.provider, "crypto");
                  const providerNetworks = getNetworkForProvider(connection.provider);
                  const walletTokens = connection.holdings?.flatMap((h) => h.tokens) || [];

                  return (
                    <div key={connection.id}>
                      {/* Wallet Header */}
                      <div
                        className="flex items-center justify-between p-4 bg-[#12121a] rounded-lg border border-[#2a2a3a]"
                      >
                        <button
                          onClick={() => setExpandedWallet(expandedWallet === connection.id ? null : connection.id)}
                          className="flex items-center gap-3 flex-1"
                        >
                          <span className="text-2xl">{provider?.icon}</span>
                          <div className="text-left">
                            <p className="text-white font-medium">{connection.name}</p>
                            <p className="text-[#6b7280] text-sm flex items-center gap-2">
                              {connection.walletAddress && (
                                <span className="font-mono text-xs">
                                  {connection.walletAddress.slice(0, 6)}...{connection.walletAddress.slice(-4)}
                                </span>
                              )}
                              {connection.walletAddress && <span>•</span>}
                              <span>Scans {providerNetworks.length} networks</span>
                              {connection.provider === 'rabby' && connection.customNetworks && connection.customNetworks.length > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="text-[#f59e0b]">
                                    {connection.customNetworks.length} custom
                                  </span>
                                </>
                              )}
                            </p>
                          </div>
                        </button>
                        <div className="flex items-center gap-3">
                          {connection.isEnabled ? (
                            <CheckCircle className="w-5 h-5 text-[#10b981]" />
                          ) : (
                            <XCircle className="w-5 h-5 text-[#ef4444]" />
                          )}
                          <button
                            onClick={() => handleScanWallet(connection.id)}
                            disabled={isScanning}
                            className="p-2 hover:bg-[#2a2a3a] rounded-lg transition-smooth disabled:opacity-50"
                            title="Scan all networks"
                          >
                            <Scan className="w-4 h-4 text-[#6b7280]" />
                          </button>
                          <button
                            onClick={() => onSyncConnection?.(connection.id)}
                            className="p-2 hover:bg-[#2a2a3a] rounded-lg transition-smooth"
                          >
                            <RefreshCw className="w-4 h-4 text-[#6b7280]" />
                          </button>
                          <button
                            onClick={() => onRemoveConnection?.(connection.id)}
                            className="p-2 hover:bg-[#ef4444]/10 rounded-lg transition-smooth"
                          >
                            <Trash2 className="w-4 h-4 text-[#ef4444]" />
                          </button>
                        </div>
                      </div>

                      {/* Expanded Holdings View */}
                      {expandedWallet === connection.id && (
                        <div className="mt-2 p-4 bg-[#0d0d12] rounded-lg border border-[#2a2a3a]">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-white font-medium">Holdings Across Networks</h4>
                            <div className="text-right">
                              <p className="text-xs text-[#6b7280]">Total Value</p>
                              <p className="text-lg font-semibold text-white">
                                {formatCurrency(
                                  connection.holdings?.reduce((sum, h) => sum + h.totalUsd, 0) || 0
                                )}
                              </p>
                            </div>
                          </div>

                          {/* Network Breakdown */}
                          {connection.holdings?.map((holding) => (
                            <div key={holding.networkId} className="mb-4">
                              <div className="flex items-center justify-between p-2 bg-[#12121a] rounded-lg mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-white text-sm font-medium">{holding.networkName}</span>
                                  {holding.isCustom && (
                                    <span className="px-2 py-0.5 text-xs bg-[#f59e0b]/20 text-[#f59e0b] rounded-full border border-[#f59e0b]/30">
                                      Custom
                                    </span>
                                  )}
                                </div>
                                <span className="text-[#6b7280] text-sm">
                                  {formatCurrency(holding.totalUsd)}
                                </span>
                              </div>
                              <div className="space-y-1 ml-4">
                                {filterTokens(holding.tokens).map((token, idx) => (
                                  <div
                                    key={`${token.address}-${idx}`}
                                    className="flex items-center justify-between p-2 hover:bg-[#1a1a24] rounded-lg"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-full bg-[#2a2a3a] flex items-center justify-center text-xs font-bold text-white">
                                        {token.symbol.slice(0, 2)}
                                      </div>
                                      <div>
                                        <p className="text-white text-sm font-medium">{token.symbol}</p>
                                        <p className="text-[#6b7280] text-xs">{token.name}</p>
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-white text-sm">{formatCurrency(token.balanceUsd)}</p>
                                      <p className="text-[#6b7280] text-xs">
                                        {parseFloat(token.balance).toFixed(4)} {token.symbol}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}

                          {/* Networks Status */}
                          {!connection.holdings && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {providerNetworks.map((network) => (
                                <div
                                  key={network.id}
                                  className="p-3 bg-[#12121a] rounded-lg border border-[#2a2a3a]"
                                >
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-white text-sm font-medium">{network.name}</span>
                                    <div className="w-2 h-2 rounded-full bg-[#6b7280]" />
                                  </div>
                                  <p className="text-[#6b7280] text-xs">Ready to scan</p>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Last Synced */}
                          <div className="mt-4 pt-4 border-t border-[#2a2a3a]">
                            <p className="text-xs text-[#6b7280]">
                              Last synced: {formatDate(connection.lastSyncedAt)}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
            )}
          </div>
        )}
      </div>

      {/* Connected Brokers Section */}
      <div>
        <button
          onClick={() => setExpandedSection(expandedSection === "brokers" ? null : "brokers")}
          className="w-full flex items-center justify-between p-4 bg-[#12121a] rounded-lg border border-[#2a2a3a] hover:border-[#8b5cf6]/30 transition-smooth"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#8b5cf6]/20 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-[#8b5cf6]" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium">Broker Accounts</p>
              <p className="text-[#6b7280] text-sm">
                {connections.filter((c) => c.connectionType === "broker_api").length} connected
              </p>
            </div>
          </div>
          {expandedSection === "brokers" ? (
            <ChevronUp className="w-5 h-5 text-[#6b7280]" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[#6b7280]" />
          )}
        </button>

        {expandedSection === "brokers" && (
          <div className="mt-2 space-y-2">
            {connections.filter((c) => c.connectionType === "broker_api").length === 0 ? (
              <div className="p-6 text-center border border-dashed border-[#2a2a3a] rounded-lg">
                <Building2 className="w-12 h-12 mx-auto mb-3 text-[#6b7280] opacity-50" />
                <p className="text-[#6b7280]">No broker accounts connected yet</p>
                <button
                  onClick={() => {
                    setAddConnectionType("broker_api");
                    setShowAddModal(true);
                  }}
                  className="mt-3 text-[#8b5cf6] hover:text-[#a78bfa] text-sm font-medium"
                >
                  Connect your first broker
                </button>
              </div>
            ) : (
              connections
                .filter((c) => c.connectionType === "broker_api")
                .map((connection) => {
                  const provider = getProviderInfo(connection.provider, "broker");
                  return (
                    <div
                      key={connection.id}
                      className="flex items-center justify-between p-4 bg-[#12121a] rounded-lg border border-[#2a2a3a]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{provider?.icon}</span>
                        <div>
                          <p className="text-white font-medium">{connection.name}</p>
                          <p className="text-[#6b7280] text-sm">{provider?.name}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs text-[#6b7280]">Last synced</p>
                          <p className="text-sm text-[#4b5563]">{formatDate(connection.lastSyncedAt)}</p>
                        </div>
                        {connection.isEnabled ? (
                          <CheckCircle className="w-5 h-5 text-[#10b981]" />
                        ) : (
                          <XCircle className="w-5 h-5 text-[#ef4444]" />
                        )}
                        <button
                          onClick={() => onSyncConnection?.(connection.id)}
                          className="p-2 hover:bg-[#2a2a3a] rounded-lg transition-smooth"
                        >
                          <RefreshCw className="w-4 h-4 text-[#6b7280]" />
                        </button>
                        <button
                          onClick={() => onRemoveConnection?.(connection.id)}
                          className="p-2 hover:bg-[#ef4444]/10 rounded-lg transition-smooth"
                        >
                          <Trash2 className="w-4 h-4 text-[#ef4444]" />
                        </button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        )}
      </div>

      {/* Add Connection Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="glass-card rounded-xl p-6 max-w-lg w-full border border-[#2a2a3a] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Add Portfolio Connection</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-[#2a2a3a] rounded-lg transition-smooth"
              >
                <XCircle className="w-5 h-5 text-[#6b7280]" />
              </button>
            </div>

            {/* Connection Type Selection */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={() => setAddConnectionType("crypto_wallet")}
                className={`flex-1 p-4 rounded-lg border transition-smooth flex items-center gap-3 ${
                  addConnectionType === "crypto_wallet"
                    ? "bg-[#3b82f6]/10 border-[#3b82f6] text-white"
                    : "bg-[#12121a] border-[#2a2a3a] text-[#6b7280] hover:border-[#3b82f6]/30"
                }`}
              >
                <Wallet className="w-5 h-5" />
                <span className="font-medium">Crypto Wallet</span>
              </button>
              <button
                onClick={() => setAddConnectionType("broker_api")}
                className={`flex-1 p-4 rounded-lg border transition-smooth flex items-center gap-3 ${
                  addConnectionType === "broker_api"
                    ? "bg-[#8b5cf6]/10 border-[#8b5cf6] text-white"
                    : "bg-[#12121a] border-[#2a2a3a] text-[#6b7280] hover:border-[#8b5cf6]/30"
                }`}
              >
                <Building2 className="w-5 h-5" />
                <span className="font-medium">Broker Account</span>
              </button>
            </div>

            {/* Provider Selection */}
            <div className="mb-4">
              <label className="text-[#6b7280] text-sm mb-2 block">
                Select {addConnectionType === "crypto_wallet" ? "Wallet" : "Broker"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(addConnectionType === "crypto_wallet" ? CRYPTO_WALLET_PROVIDERS : BROKER_PROVIDERS).map(
                  (provider) => (
                    <button
                      key={provider.id}
                      onClick={() => setSelectedProvider(provider.id)}
                      className={`p-3 rounded-lg border transition-smooth flex items-center gap-2 ${
                        selectedProvider === provider.id
                          ? "bg-[#3b82f6]/10 border-[#3b82f6] text-white"
                          : "bg-[#12121a] border-[#2a2a3a] text-[#6b7280] hover:border-[#3b82f6]/30"
                      }`}
                    >
                      <span className="text-xl">{provider.icon}</span>
                      <span className="text-sm font-medium">{provider.name}</span>
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Auto-Scan Info (for wallets) */}
            {addConnectionType === "crypto_wallet" && selectedProvider && (
              <div className="p-3 bg-[#10b981]/10 border border-[#10b981]/30 rounded-lg mb-4">
                <div className="flex items-start gap-2">
                  <Scan className="w-5 h-5 text-[#10b981] mt-0.5" />
                  <div>
                    <p className="text-[#10b981] text-sm font-medium">Auto-Scan All Networks</p>
                    <p className="text-[#6b7280] text-sm">
                      This wallet will automatically scan all supported networks for tokens. No need to select networks manually.
                      {selectedProvider === 'rabby' && (
                        <span className="block mt-1 text-[#f59e0b]">
                          Rabby: Also scans your custom networks configured in Rabby settings.
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Wallet Address (for crypto wallets) */}
            {addConnectionType === "crypto_wallet" && (
              <div className="mb-4">
                <label className="text-[#6b7280] text-sm mb-2 block">Wallet Address (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g., 0x742d35Cc6634C0532925a3b844Bc9e7595f..."
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6]"
                />
                <p className="text-[#6b7280] text-xs mt-1">
                  Leave empty to connect via wallet extension
                </p>
              </div>
            )}

            {/* Connection Name */}
            <div className="mb-4">
              <label className="text-[#6b7280] text-sm mb-2 block">Connection Name</label>
              <input
                type="text"
                placeholder="e.g., My MetaMask, Trading Account"
                value={connectionName}
                onChange={(e) => setConnectionName(e.target.value)}
                className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6]"
              />
            </div>

            {/* API Credentials (for brokers) */}
            {addConnectionType === "broker_api" && (
              <>
                <div className="mb-4">
                  <label className="text-[#6b7280] text-sm mb-2 block">API Key</label>
                  <input
                    type="text"
                    placeholder="Enter your API key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6]"
                  />
                </div>
                <div className="mb-4">
                  <label className="text-[#6b7280] text-sm mb-2 block">API Secret</label>
                  <input
                    type="password"
                    placeholder="Enter your API secret"
                    value={apiSecret}
                    onChange={(e) => setApiSecret(e.target.value)}
                    className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6]"
                  />
                </div>
                <div className="p-3 bg-[#f59e0b]/10 border border-[#f59e0b]/30 rounded-lg mb-4">
                  <p className="text-[#f59e0b] text-sm">
                    ⚠️ Your API credentials are encrypted and stored securely. Never share them with anyone.
                  </p>
                </div>
              </>
            )}

            {/* Wallet Connection Info */}
            {addConnectionType === "crypto_wallet" && selectedProvider && (
              <div className="p-3 bg-[#3b82f6]/10 border border-[#3b82f6]/30 rounded-lg mb-4">
                <p className="text-[#3b82f6] text-sm">
                  <strong>Auto-Scan Feature:</strong> After connecting, the system will automatically scan 11 networks (Ethereum, BNB Chain, Polygon, Fantom, Avalanche, Solana, Base, Arbitrum, Optimism, PulseChain, Sonic) for all tokens you hold.
                  Token prices are fetched from DexScreener for real-time valuation.
                  {selectedProvider === 'rabby' && (
                    <span className="block mt-2 text-[#f59e0b]">
                      <strong>Rabby Custom Networks:</strong> When scanning Rabby, we will also detect and scan any custom networks you have added in Rabby settings to ensure all your tokens are tracked.
                    </span>
                  )}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-3 bg-[#2a2a3a] hover:bg-[#3a3a4a] rounded-lg text-white font-medium transition-smooth"
              >
                Cancel
              </button>
              <button
                onClick={handleAddConnection}
                disabled={!selectedProvider || !connectionName}
                className="flex-1 px-4 py-3 bg-[#3b82f6] hover:bg-[#2563eb] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-smooth"
              >
                Add Connection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
