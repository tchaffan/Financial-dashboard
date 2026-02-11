"use client";

import { useState } from "react";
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
  Copy,
  ExternalLink,
} from "lucide-react";

// Provider configurations
const CRYPTO_WALLET_PROVIDERS = [
  { id: "metamask", name: "MetaMask", icon: "🦊", networks: ["ethereum", "polygon", "arbitrum", "optimism", "bsc", "avalanche"] },
  { id: "phantom", name: "Phantom", icon: "👻", networks: ["solana"] },
  { id: "trust_wallet", name: "Trust Wallet", icon: "🛡️", networks: ["ethereum", "bsc", "polygon"] },
  { id: "coinbase_wallet", name: "Coinbase Wallet", icon: "🔵", networks: ["ethereum", "polygon", "arbitrum", "optimism"] },
  { id: "rabby", name: "Rabby", icon: "🐰", networks: ["ethereum", "polygon", "arbitrum", "optimism", "bsc"] },
  { id: "okx_wallet", name: "OKX Wallet", icon: "🟧", networks: ["ethereum", "bsc", "polygon", "arbitrum", "optimism", "solana"] },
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

interface PortfolioConnection {
  id: number;
  connectionType: "crypto_wallet" | "broker_api";
  provider: string;
  name: string;
  network?: string;
  isEnabled: boolean;
  lastSyncedAt?: string;
}

interface PortfolioConnectionsProps {
  connections?: PortfolioConnection[];
  onAddConnection?: (type: "crypto_wallet" | "broker_api", provider: string, name: string, credentials: Record<string, string>, network?: string) => void;
  onRemoveConnection?: (id: number) => void;
  onSyncConnection?: (id: number) => void;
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
  const [selectedNetwork, setSelectedNetwork] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const handleAddConnection = () => {
    if (!selectedProvider || !connectionName) return;

    const credentials: Record<string, string> = {};
    if (apiKey) credentials.apiKey = apiKey;
    if (apiSecret) credentials.apiSecret = apiSecret;

    onAddConnection?.(addConnectionType, selectedProvider, connectionName, credentials, selectedNetwork || undefined);

    // Reset form
    setShowAddModal(false);
    setSelectedProvider("");
    setConnectionName("");
    setSelectedNetwork("");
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

  return (
    <div className="glass-card rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <Wallet className="w-6 h-6 text-[#3b82f6]" />
            Portfolio Connections
          </h3>
          <p className="text-[#6b7280] text-sm mt-1">
            Connect your crypto wallets and broker accounts to track all your holdings in one place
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
                {connections.filter(c => c.connectionType === "crypto_wallet").length} connected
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
            {connections.filter(c => c.connectionType === "crypto_wallet").length === 0 ? (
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
                .filter(c => c.connectionType === "crypto_wallet")
                .map(connection => {
                  const provider = getProviderInfo(connection.provider, "crypto");
                  return (
                    <div
                      key={connection.id}
                      className="flex items-center justify-between p-4 bg-[#12121a] rounded-lg border border-[#2a2a3a]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{provider?.icon}</span>
                        <div>
                          <p className="text-white font-medium">{connection.name}</p>
                          <p className="text-[#6b7280] text-sm">
                            {provider?.name} {connection.network && `• ${connection.network}`}
                          </p>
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

      {/* Connected Brokers Section */}
      <div>
        <button
          onClick={() => setExpandedSection(expandedSection === "brokers" ? null : "brokers")}
          className="w-full flex items-center justify-between p-4 bg-[#12121a] rounded-lg border border-[#2a2a3a] hover:border-[#3b82f6]/30 transition-smooth"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#8b5cf6]/20 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-[#8b5cf6]" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium">Broker Accounts</p>
              <p className="text-[#6b7280] text-sm">
                {connections.filter(c => c.connectionType === "broker_api").length} connected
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
            {connections.filter(c => c.connectionType === "broker_api").length === 0 ? (
              <div className="p-6 text-center border border-dashed border-[#2a2a3a] rounded-lg">
                <Building2 className="w-12 h-12 mx-auto mb-3 text-[#6b7280] opacity-50" />
                <p className="text-[#6b7280]">No broker accounts connected yet</p>
                <button
                  onClick={() => {
                    setAddConnectionType("broker_api");
                    setShowAddModal(true);
                  }}
                  className="mt-3 text-[#3b82f6] hover:text-[#60a5fa] text-sm font-medium"
                >
                  Connect your first broker
                </button>
              </div>
            ) : (
              connections
                .filter(c => c.connectionType === "broker_api")
                .map(connection => {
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
                {(addConnectionType === "crypto_wallet" ? CRYPTO_WALLET_PROVIDERS : BROKER_PROVIDERS).map(provider => (
                  <button
                    key={provider.id}
                    onClick={() => {
                      setSelectedProvider(provider.id);
                      if (addConnectionType === "crypto_wallet" && provider.networks?.length === 1) {
                        setSelectedNetwork(provider.networks[0]);
                      }
                    }}
                    className={`p-3 rounded-lg border transition-smooth flex items-center gap-2 ${
                      selectedProvider === provider.id
                        ? "bg-[#3b82f6]/10 border-[#3b82f6] text-white"
                        : "bg-[#12121a] border-[#2a2a3a] text-[#6b7280] hover:border-[#3b82f6]/30"
                    }`}
                  >
                    <span className="text-xl">{provider.icon}</span>
                    <span className="text-sm font-medium">{provider.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Network Selection (for wallets) */}
            {addConnectionType === "crypto_wallet" && selectedProvider && (
              <div className="mb-4">
                <label className="text-[#6b7280] text-sm mb-2 block">Network</label>
                <select
                  value={selectedNetwork}
                  onChange={(e) => setSelectedNetwork(e.target.value)}
                  className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#3b82f6]"
                >
                  <option value="">Select network</option>
                  {CRYPTO_WALLET_PROVIDERS.find(p => p.id === selectedProvider)?.networks.map(network => (
                    <option key={network} value={network}>
                      {network.charAt(0).toUpperCase() + network.slice(1)}
                    </option>
                  ))}
                </select>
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
                  <strong>How to connect:</strong> After adding, you'll be able to connect your wallet directly in the app.
                  Make sure you have the wallet extension installed.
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
