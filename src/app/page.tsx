"use client";

import { useState, useEffect } from "react";

// Types for our data
interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  price: number;
  priceChange24h: number;
  marketCap: number;
  volume24h: number;
  circulatingSupply: number;
  allTimeHigh: number;
  allTimeLow: number;
}

interface WhaleAlert {
  id: string;
  token: string;
  amount: number;
  amountUsd: number;
  from: string;
  to: string;
  transactionType: "buy" | "sell" | "transfer";
  timestamp: string;
}

interface TechnicalIndicator {
  name: string;
  value: string;
  signal: "bullish" | "bearish" | "neutral";
  timeframe: "1D" | "1W" | "1M";
}

// Popular crypto tokens for selection
const POPULAR_TOKENS = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "BNB", name: "BNB" },
  { symbol: "SOL", name: "Solana" },
  { symbol: "XRP", name: "XRP" },
  { symbol: "ADA", name: "Cardano" },
  { symbol: "DOGE", name: "Dogecoin" },
  { symbol: "AVAX", name: "Avalanche" },
  { symbol: "DOT", name: "Polkadot" },
  { symbol: "MATIC", name: "Polygon" },
];

// Mock data for demonstration
const mockCryptoData: Record<string, CryptoData> = {
  BTC: {
    id: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
    price: 67542.30,
    priceChange24h: 2.45,
    marketCap: 1325000000000,
    volume24h: 28500000000,
    circulatingSupply: 19600000,
    allTimeHigh: 73750.00,
    allTimeLow: 67.81,
  },
  ETH: {
    id: "ethereum",
    symbol: "ETH",
    name: "Ethereum",
    price: 3456.78,
    priceChange24h: -1.23,
    marketCap: 415000000000,
    volume24h: 15200000000,
    circulatingSupply: 120000000,
    allTimeHigh: 4878.26,
    allTimeLow: 0.43,
  },
  SOL: {
    id: "solana",
    symbol: "SOL",
    name: "Solana",
    price: 178.45,
    priceChange24h: 5.67,
    marketCap: 82000000000,
    volume24h: 4500000000,
    circulatingSupply: 459000000,
    allTimeHigh: 259.96,
    allTimeLow: 0.50,
  },
  BNB: {
    id: "binancecoin",
    symbol: "BNB",
    name: "BNB",
    price: 612.34,
    priceChange24h: 0.89,
    marketCap: 91000000000,
    volume24h: 1800000000,
    circulatingSupply: 148000000,
    allTimeHigh: 720.67,
    allTimeLow: 0.0398,
  },
  XRP: {
    id: "ripple",
    symbol: "XRP",
    name: "XRP",
    price: 0.5234,
    priceChange24h: -0.45,
    marketCap: 28500000000,
    volume24h: 1200000000,
    circulatingSupply: 54500000000,
    allTimeHigh: 3.40,
    allTimeLow: 0.0028,
  },
  ADA: {
    id: "cardano",
    symbol: "ADA",
    name: "Cardano",
    price: 0.4567,
    priceChange24h: 1.23,
    marketCap: 16000000000,
    volume24h: 450000000,
    circulatingSupply: 35000000000,
    allTimeHigh: 3.09,
    allTimeLow: 0.017,
  },
  DOGE: {
    id: "dogecoin",
    symbol: "DOGE",
    name: "Dogecoin",
    price: 0.1234,
    priceChange24h: 3.45,
    marketCap: 17800000000,
    volume24h: 890000000,
    circulatingSupply: 144000000000,
    allTimeHigh: 0.7316,
    allTimeLow: 0.00008,
  },
  AVAX: {
    id: "avalanche-2",
    symbol: "AVAX",
    name: "Avalanche",
    price: 35.67,
    priceChange24h: -2.34,
    marketCap: 13500000000,
    volume24h: 520000000,
    circulatingSupply: 378000000,
    allTimeHigh: 144.96,
    allTimeLow: 2.80,
  },
  DOT: {
    id: "polkadot",
    symbol: "DOT",
    name: "Polkadot",
    price: 7.23,
    priceChange24h: 0.67,
    marketCap: 10000000000,
    volume24h: 280000000,
    circulatingSupply: 1380000000,
    allTimeHigh: 54.98,
    allTimeLow: 2.70,
  },
  MATIC: {
    id: "matic-network",
    symbol: "MATIC",
    name: "Polygon",
    price: 0.5678,
    priceChange24h: 4.56,
    marketCap: 5200000000,
    volume24h: 320000000,
    circulatingSupply: 9100000000,
    allTimeHigh: 2.92,
    allTimeLow: 0.003,
  },
};

const mockWhaleAlerts: WhaleAlert[] = [
  {
    id: "1",
    token: "BTC",
    amount: 500,
    amountUsd: 33771150,
    from: "Unknown Wallet",
    to: "Binance",
    transactionType: "sell",
    timestamp: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: "2",
    token: "ETH",
    amount: 10000,
    amountUsd: 34567800,
    from: "Coinbase",
    to: "Unknown Wallet",
    transactionType: "buy",
    timestamp: new Date(Date.now() - 600000).toISOString(),
  },
  {
    id: "3",
    token: "SOL",
    amount: 50000,
    amountUsd: 8922500,
    from: "Unknown Wallet",
    to: "Unknown Wallet",
    transactionType: "transfer",
    timestamp: new Date(Date.now() - 900000).toISOString(),
  },
  {
    id: "4",
    token: "BTC",
    amount: 250,
    amountUsd: 16885575,
    from: "Kraken",
    to: "Unknown Wallet",
    transactionType: "buy",
    timestamp: new Date(Date.now() - 1200000).toISOString(),
  },
  {
    id: "5",
    token: "DOGE",
    amount: 100000000,
    amountUsd: 12340000,
    from: "Unknown Wallet",
    to: "Robinhood",
    transactionType: "sell",
    timestamp: new Date(Date.now() - 1500000).toISOString(),
  },
];

const mockTechnicalIndicators: TechnicalIndicator[] = [
  { name: "RSI (14)", value: "58.4", signal: "neutral", timeframe: "1D" },
  { name: "MACD", value: "Bullish Crossover", signal: "bullish", timeframe: "1D" },
  { name: "EMA (20)", value: "$67,234", signal: "bullish", timeframe: "1D" },
  { name: "Bollinger Bands", value: "Middle Band", signal: "neutral", timeframe: "1D" },
  { name: "Stochastic", value: "72.3", signal: "bullish", timeframe: "1D" },
  { name: "RSI (14)", value: "62.1", signal: "bullish", timeframe: "1W" },
  { name: "MACD", value: "Bullish Trend", signal: "bullish", timeframe: "1W" },
  { name: "EMA (50)", value: "$65,890", signal: "bullish", timeframe: "1W" },
  { name: "RSI (14)", value: "55.8", signal: "neutral", timeframe: "1M" },
  { name: "MACD", value: "Consolidation", signal: "neutral", timeframe: "1M" },
];

// Helper functions
const formatCurrency = (value: number): string => {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
  return `$${value.toFixed(2)}`;
};

const formatPrice = (price: number): string => {
  if (price >= 1) return `$${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${price.toFixed(6)}`;
};

const formatNumber = (num: number): string => {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
  return num.toString();
};

const formatTimeAgo = (timestamp: string): string => {
  const now = Date.now();
  const time = new Date(timestamp).getTime();
  const diff = now - time;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

// Components
function TokenSelector({ selectedToken, onSelect }: { selectedToken: string; onSelect: (token: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <label className="text-gray-400 text-sm font-medium">Select Token:</label>
      <select
        value={selectedToken}
        onChange={(e) => onSelect(e.target.value)}
        className="bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
      >
        {POPULAR_TOKENS.map((token) => (
          <option key={token.symbol} value={token.symbol}>
            {token.symbol} - {token.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function TradingViewChart({ symbol }: { symbol: string }) {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      // @ts-ignore - TradingView widget
      new TradingView.widget({
        autosize: true,
        symbol: `BINANCE:${symbol}USDT`,
        interval: "D",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        toolbar_bg: "#1a1a1a",
        enable_publishing: false,
        hide_side_toolbar: false,
        allow_symbol_change: true,
        container_id: "tradingview_chart",
        studies: [
          "MASimple@tv-basicstudies",
          "RSI@tv-basicstudies",
          "MACD@tv-basicstudies",
          "BB@tv-basicstudies",
        ],
      });
    };

    return () => {
      document.body.removeChild(script);
    };
  }, [symbol]);

  return (
    <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
      <div id="tradingview_chart" className="h-[500px]" />
    </div>
  );
}

function PriceInfo({ data }: { data: CryptoData }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
        <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Current Price</p>
        <p className="text-2xl font-bold text-white">{formatPrice(data.price)}</p>
        <p className={`text-sm mt-1 ${data.priceChange24h >= 0 ? "text-green-400" : "text-red-400"}`}>
          {data.priceChange24h >= 0 ? "+" : ""}{data.priceChange24h.toFixed(2)}% (24h)
        </p>
      </div>
      <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
        <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Market Cap</p>
        <p className="text-2xl font-bold text-white">{formatCurrency(data.marketCap)}</p>
        <p className="text-sm text-gray-500 mt-1">Rank #{data.id === "bitcoin" ? 1 : data.id === "ethereum" ? 2 : "10+"}</p>
      </div>
      <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
        <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">24h Volume</p>
        <p className="text-2xl font-bold text-white">{formatCurrency(data.volume24h)}</p>
        <p className="text-sm text-gray-500 mt-1">Vol/MCap: {((data.volume24h / data.marketCap) * 100).toFixed(2)}%</p>
      </div>
      <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
        <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Circulating Supply</p>
        <p className="text-2xl font-bold text-white">{formatNumber(data.circulatingSupply)} {data.symbol}</p>
        <p className="text-sm text-gray-500 mt-1">Max Supply: {data.symbol === "BTC" ? "21M" : "∞"}</p>
      </div>
    </div>
  );
}

function ATHInfo({ data }: { data: CryptoData }) {
  const distanceFromATH = ((data.price - data.allTimeHigh) / data.allTimeHigh) * 100;
  const distanceFromATL = ((data.price - data.allTimeLow) / data.allTimeLow) * 100;

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">All-Time High</p>
            <p className="text-xl font-bold text-white">{formatPrice(data.allTimeHigh)}</p>
          </div>
          <span className="text-red-400 text-sm font-medium">{distanceFromATH.toFixed(2)}%</span>
        </div>
        <div className="mt-2 h-2 bg-neutral-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-red-500 to-red-400" style={{ width: `${100 + distanceFromATH}%` }} />
        </div>
      </div>
      <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">All-Time Low</p>
            <p className="text-xl font-bold text-white">{formatPrice(data.allTimeLow)}</p>
          </div>
          <span className="text-green-400 text-sm font-medium">+{distanceFromATL.toFixed(0)}%</span>
        </div>
        <div className="mt-2 h-2 bg-neutral-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-green-500 to-green-400" style={{ width: "100%" }} />
        </div>
      </div>
    </div>
  );
}

function WhaleAlerts({ alerts }: { alerts: WhaleAlert[] }) {
  return (
    <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">🐋</span>
        Whale Movements
      </h3>
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="bg-neutral-900 rounded-lg p-3 border border-neutral-700 hover:border-neutral-600 transition-colors"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">{alert.token}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  alert.transactionType === "buy" ? "bg-green-500/20 text-green-400" :
                  alert.transactionType === "sell" ? "bg-red-500/20 text-red-400" :
                  "bg-blue-500/20 text-blue-400"
                }`}>
                  {alert.transactionType.toUpperCase()}
                </span>
              </div>
              <span className="text-gray-500 text-xs">{formatTimeAgo(alert.timestamp)}</span>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-white font-medium">{formatNumber(alert.amount)} {alert.token}</p>
                <p className="text-gray-400 text-sm">{formatCurrency(alert.amountUsd)}</p>
              </div>
              <div className="text-right text-xs text-gray-500">
                <p>From: {alert.from}</p>
                <p>To: {alert.to}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TechnicalAnalysis({ indicators }: { indicators: TechnicalIndicator[] }) {
  const timeframes = ["1D", "1W", "1M"] as const;

  return (
    <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">📊</span>
        Technical Analysis
      </h3>
      <div className="space-y-6">
        {timeframes.map((timeframe) => (
          <div key={timeframe}>
            <h4 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider">{timeframe} Timeframe</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {indicators
                .filter((ind) => ind.timeframe === timeframe)
                .map((indicator, idx) => (
                  <div
                    key={idx}
                    className="bg-neutral-900 rounded-lg p-3 border border-neutral-700"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-gray-400 text-sm">{indicator.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        indicator.signal === "bullish" ? "bg-green-500/20 text-green-400" :
                        indicator.signal === "bearish" ? "bg-red-500/20 text-red-400" :
                        "bg-yellow-500/20 text-yellow-400"
                      }`}>
                        {indicator.signal}
                      </span>
                    </div>
                    <p className="text-white font-medium">{indicator.value}</p>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 p-4 bg-neutral-900 rounded-lg border border-neutral-700">
        <h4 className="text-sm font-medium text-gray-400 mb-2">Overall Sentiment</h4>
        <div className="flex items-center gap-4">
          <div className="flex-1 h-3 bg-neutral-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500" />
          </div>
          <span className="text-green-400 font-bold">Bullish</span>
        </div>
        <p className="text-gray-500 text-xs mt-2">
          Based on 5+ technical indicators across multiple timeframes
        </p>
      </div>
    </div>
  );
}

function MarketOverview() {
  const topGainers = [
    { symbol: "SOL", change: 5.67, price: 178.45 },
    { symbol: "DOGE", change: 3.45, price: 0.1234 },
    { symbol: "MATIC", change: 4.56, price: 0.5678 },
  ];

  const topLosers = [
    { symbol: "ETH", change: -1.23, price: 3456.78 },
    { symbol: "AVAX", change: -2.34, price: 35.67 },
    { symbol: "XRP", change: -0.45, price: 0.5234 },
  ];

  return (
    <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">📈</span>
        Market Overview
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h4 className="text-sm font-medium text-green-400 mb-3">Top Gainers (24h)</h4>
          <div className="space-y-2">
            {topGainers.map((coin) => (
              <div key={coin.symbol} className="flex justify-between items-center bg-neutral-900 rounded-lg p-3">
                <span className="text-white font-medium">{coin.symbol}</span>
                <div className="text-right">
                  <p className="text-white">{formatPrice(coin.price)}</p>
                  <p className="text-green-400 text-sm">+{coin.change.toFixed(2)}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-medium text-red-400 mb-3">Top Losers (24h)</h4>
          <div className="space-y-2">
            {topLosers.map((coin) => (
              <div key={coin.symbol} className="flex justify-between items-center bg-neutral-900 rounded-lg p-3">
                <span className="text-white font-medium">{coin.symbol}</span>
                <div className="text-right">
                  <p className="text-white">{formatPrice(coin.price)}</p>
                  <p className="text-red-400 text-sm">{coin.change.toFixed(2)}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FearGreedIndex() {
  return (
    <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">😰</span>
        Fear & Greed Index
      </h3>
      <div className="flex items-center gap-4">
        <div className="text-5xl font-bold text-yellow-400">65</div>
        <div className="flex-1">
          <p className="text-yellow-400 font-medium mb-2">Greed</p>
          <div className="h-4 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full relative">
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-2 border-neutral-900 shadow-lg"
              style={{ left: "65%" }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Extreme Fear</span>
            <span>Extreme Greed</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CryptoDashboard() {
  const [selectedToken, setSelectedToken] = useState("BTC");
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const cryptoData = mockCryptoData[selectedToken];

  return (
    <main className="min-h-screen bg-neutral-900 text-white">
      {/* Header */}
      <header className="bg-neutral-800 border-b border-neutral-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                Crypto Dashboard
              </h1>
              <p className="text-gray-400 text-sm">Real-time cryptocurrency tracking & analysis</p>
            </div>
            <div className="flex items-center gap-4">
              <TokenSelector selectedToken={selectedToken} onSelect={setSelectedToken} />
              <div className="text-right">
                <p className="text-gray-400 text-xs">Last Updated</p>
                <p className="text-white text-sm font-medium">
                  {currentTime.toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Price Info */}
        <div className="mb-6">
          <PriceInfo data={cryptoData} />
        </div>

        {/* Chart Section */}
        <div className="mb-6">
          <TradingViewChart symbol={selectedToken} />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left Column - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            {/* ATH Info */}
            <ATHInfo data={cryptoData} />

            {/* Technical Analysis */}
            <TechnicalAnalysis indicators={mockTechnicalIndicators} />
          </div>

          {/* Right Column - 1/3 width */}
          <div className="space-y-6">
            {/* Fear & Greed Index */}
            <FearGreedIndex />

            {/* Whale Alerts */}
            <WhaleAlerts alerts={mockWhaleAlerts} />
          </div>
        </div>

        {/* Market Overview */}
        <div className="mb-6">
          <MarketOverview />
        </div>

        {/* Additional Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
            <h4 className="text-gray-400 text-xs uppercase tracking-wider mb-2">Dominance</h4>
            <p className="text-xl font-bold text-white">BTC: 52.3%</p>
            <p className="text-gray-500 text-sm">ETH: 16.4%</p>
          </div>
          <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
            <h4 className="text-gray-400 text-xs uppercase tracking-wider mb-2">Total Market Cap</h4>
            <p className="text-xl font-bold text-white">$2.54T</p>
            <p className="text-green-400 text-sm">+1.2% (24h)</p>
          </div>
          <div className="bg-neutral-800 rounded-xl p-4 border border-neutral-700">
            <h4 className="text-gray-400 text-xs uppercase tracking-wider mb-2">Total Volume (24h)</h4>
            <p className="text-xl font-bold text-white">$89.2B</p>
            <p className="text-red-400 text-sm">-3.4% (24h)</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-neutral-800 border-t border-neutral-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              Data provided for demonstration purposes. Not financial advice.
            </p>
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Live
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
