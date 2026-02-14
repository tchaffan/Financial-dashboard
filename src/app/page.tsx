"use client";

import { useState, useEffect, useMemo } from "react";

// Import theme toggle
import { ThemeToggle } from "@/components/ThemeToggle";

// Import the new Glass Sidebar
import GlassSidebar, { type SidebarNavSection } from "@/components/layout/GlassSidebar";

// Import new Market Intelligence components
import { EconomicCalendar } from "@/components/market-intelligence/EconomicCalendar";
import { SentimentAnalysis } from "@/components/market-intelligence/SentimentAnalysis";

// Risk Management types
interface RiskMetrics {
  portfolioValue: number;
  tradingStatistics: {
    totalTrades: number;
    winRate: number;
    avgWin: number;
    avgLoss: number;
    profitFactor: number;
  };
  drawdownAnalysis: {
    maxDrawdown: number;
    currentDrawdown: number;
    recoveryTime: number;
  };
  riskAdjustedPerformance: {
    sharpeRatio: number;
    sortinoRatio: number;
    calmarRatio: number;
  };
  assetAllocation: { asset: string; allocation: number; value: number }[];
}

// Import Portfolio components
import PortfolioConnections from "@/components/portfolio/PortfolioConnections";

// Import chart components
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

// Import portfolio utilities
import { getStockSector, SECTOR_COLORS, getAvailableYears } from "@/lib/portfolio/portfolio-utils";
import {
  generateFiscalWordDocument,
  generateFiscalExcelDocument,
  generateTransactionExport,
  downloadBlob,
  type PortfolioAssetForExport,
  type TransactionForExport,
} from "@/lib/portfolio/export-utils";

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

interface WatchlistItem {
  symbol: string;
  name: string;
  exchange: string;
}

interface Watchlist {
  id: string;
  name: string;
  items: WatchlistItem[];
}

interface NewsItem {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  sentiment: "positive" | "negative" | "neutral";
  category: string;
  url?: string;
}

interface SentimentData {
  platform: string;
  sentiment: number;
  volume: number;
  trend: "up" | "down" | "flat";
  topKeywords: string[];
}

interface PriceAlert {
  id: string;
  symbol: string;
  type: "price" | "volatility";
  condition: "above" | "below";
  targetValue: number;
  currentValue: number;
  isActive: boolean;
  createdAt: string;
}

// Portfolio types
interface PortfolioAsset {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  avgBuyPrice: number;
  currentPrice: number;
  value: number;
  pnl: number;
  pnlPercent: number;
  allocation: number;
  type: "crypto" | "stock" | "etf";
  sector?: string;
}

interface Transaction {
  id: string;
  symbol: string;
  type: "buy" | "sell" | "deposit" | "withdrawal";
  quantity: number;
  price: number;
  total: number;
  date: string;
  status: "completed" | "pending" | "failed";
  exchange?: string;
  fee?: number;
}

// Default watchlist based on the TradingView watchlist provided
const DEFAULT_WATCHLIST: Watchlist = {
  id: "89868435",
  name: "Assets",
  items: [
    { symbol: "MP", name: "MP Materials", exchange: "NYSE" },
    { symbol: "NVTS", name: "Navitas Semiconductor", exchange: "NASDAQ" },
    { symbol: "UEC", name: "Uranium Energy", exchange: "AMEX" },
    { symbol: "BABA", name: "Alibaba Group", exchange: "NYSE" },
    { symbol: "AEHR", name: "Aehr Test Systems", exchange: "NASDAQ" },
    { symbol: "SYM", name: "Symbotic", exchange: "NASDAQ" },
    { symbol: "GOOGL", name: "Alphabet Inc.", exchange: "NASDAQ" },
    { symbol: "UPST", name: "Upstart Holdings", exchange: "NASDAQ" },
    { symbol: "MRVL", name: "Marvell Technology", exchange: "NASDAQ" },
    { symbol: "BULL", name: "Bullfrog AI", exchange: "NASDAQ" },
    { symbol: "RCAT", name: "Red Cat Holdings", exchange: "NASDAQ" },
    { symbol: "NBIS", name: "NioCorp Developments", exchange: "NASDAQ" },
    { symbol: "NTLA", name: "Intellia Therapeutics", exchange: "NASDAQ" },
    { symbol: "CRSP", name: "CRISPR Therapeutics", exchange: "NASDAQ" },
    { symbol: "LLY", name: "Eli Lilly", exchange: "NYSE" },
    { symbol: "NVO", name: "Novo Nordisk", exchange: "NYSE" },
    { symbol: "LFMD", name: "LifeMD", exchange: "NASDAQ" },
    { symbol: "TDOC", name: "Teladoc Health", exchange: "NYSE" },
    { symbol: "RXRX", name: "Recursion Pharmaceuticals", exchange: "NASDAQ" },
    { symbol: "MSTR", name: "MicroStrategy", exchange: "NASDAQ" },
    { symbol: "UPXI", name: "Upexi", exchange: "NASDAQ" },
    { symbol: "SBET", name: "SharpLink Gaming", exchange: "NASDAQ" },
    { symbol: "BTCS", name: "BTCS Inc.", exchange: "NASDAQ" },
    { symbol: "BTCT", name: "BTC Digital", exchange: "NASDAQ" },
    { symbol: "DFDV", name: "Foundry Digital", exchange: "NASDAQ" },
    { symbol: "BMNR", name: "Brenmiller Energy", exchange: "AMEX" },
    { symbol: "NAKA", name: "Nakamoto Games", exchange: "NASDAQ" },
    { symbol: "CMG", name: "Chipotle Mexican Grill", exchange: "NYSE" },
    { symbol: "VRTX", name: "Vertex Pharmaceuticals", exchange: "NASDAQ" },
    { symbol: "GCT", name: "GigaCloud Technology", exchange: "NASDAQ" },
    { symbol: "TXRH", name: "Texas Roadhouse", exchange: "NASDAQ" },
    { symbol: "REPX", name: "Riley Exploration", exchange: "AMEX" },
    { symbol: "HIMS", name: "Hims & Hers Health", exchange: "NYSE" },
    { symbol: "ALAB", name: "Astera Labs", exchange: "NASDAQ" },
    { symbol: "ISRG", name: "Intuitive Surgical", exchange: "NASDAQ" },
    { symbol: "ACMR", name: "ACM Research", exchange: "NASDAQ" },
    { symbol: "LMND", name: "Lemonade", exchange: "NYSE" },
    { symbol: "HUT", name: "Hut 8 Mining", exchange: "NASDAQ" },
    { symbol: "SOFI", name: "SoFi Technologies", exchange: "NASDAQ" },
    { symbol: "BBAI", name: "BigBear.ai", exchange: "NYSE" },
    { symbol: "ANET", name: "Arista Networks", exchange: "NYSE" },
    { symbol: "HOOD", name: "Robinhood Markets", exchange: "NASDAQ" },
    { symbol: "RDNT", name: "Radnet", exchange: "NASDAQ" },
    { symbol: "PANW", name: "Palo Alto Networks", exchange: "NASDAQ" },
    { symbol: "AMZN", name: "Amazon.com", exchange: "NASDAQ" },
    { symbol: "IDXX", name: "IDEXX Laboratories", exchange: "NASDAQ" },
    { symbol: "COIN", name: "Coinbase Global", exchange: "NASDAQ" },
    { symbol: "MSFT", name: "Microsoft", exchange: "NASDAQ" },
    { symbol: "AAPL", name: "Apple Inc.", exchange: "NASDAQ" },
    { symbol: "NXPI", name: "NXP Semiconductors", exchange: "NASDAQ" },
    { symbol: "AMGN", name: "Amgen Inc.", exchange: "NASDAQ" },
    { symbol: "TSM", name: "Taiwan Semiconductor", exchange: "NYSE" },
    { symbol: "NVDA", name: "NVIDIA Corporation", exchange: "NASDAQ" },
    { symbol: "MU", name: "Micron Technology", exchange: "NASDAQ" },
    { symbol: "META", name: "Meta Platforms", exchange: "NASDAQ" },
    { symbol: "NFLX", name: "Netflix", exchange: "NASDAQ" },
    { symbol: "PLTR", name: "Palantir Technologies", exchange: "NASDAQ" },
    { symbol: "IREN", name: "Iris Energy", exchange: "NASDAQ" },
    { symbol: "WULF", name: "TeraWulf", exchange: "NASDAQ" },
    { symbol: "APP", name: "AppLovin", exchange: "NASDAQ" },
    { symbol: "CRWD", name: "CrowdStrike", exchange: "NASDAQ" },
    { symbol: "AVGO", name: "Broadcom Inc.", exchange: "NASDAQ" },
    { symbol: "HIVE", name: "HIVE Blockchain", exchange: "NASDAQ" },
    { symbol: "CIFR", name: "Cipher Mining", exchange: "NASDAQ" },
    { symbol: "BITF", name: "Bitfarms", exchange: "NASDAQ" },
    { symbol: "CRWV", name: "CoreWeave", exchange: "NASDAQ" },
    { symbol: "AMAT", name: "Applied Materials", exchange: "NASDAQ" },
    { symbol: "VRT", name: "Vertiv Holdings", exchange: "NYSE" },
    { symbol: "MELI", name: "MercadoLibre", exchange: "NASDAQ" },
    { symbol: "UNH", name: "UnitedHealth Group", exchange: "NYSE" },
    { symbol: "QCOM", name: "Qualcomm", exchange: "NASDAQ" },
    { symbol: "TEM", name: "Tempus AI", exchange: "NASDAQ" },
    { symbol: "ZM", name: "Zoom Video", exchange: "NASDAQ" },
    { symbol: "SOUN", name: "SoundHound AI", exchange: "NASDAQ" },
    { symbol: "RIVN", name: "Rivian Automotive", exchange: "NASDAQ" },
    { symbol: "TSLA", name: "Tesla Inc.", exchange: "NASDAQ" },
    { symbol: "DJT", name: "Trump Media & Technology", exchange: "NASDAQ" },
    { symbol: "DOCN", name: "DigitalOcean", exchange: "NYSE" },
  ],
};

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
    timestamp: "2024-01-15T10:30:00.000Z",
  },
  {
    id: "2",
    token: "ETH",
    amount: 10000,
    amountUsd: 34567800,
    from: "Coinbase",
    to: "Unknown Wallet",
    transactionType: "buy",
    timestamp: "2024-01-15T10:20:00.000Z",
  },
  {
    id: "3",
    token: "SOL",
    amount: 50000,
    amountUsd: 8922500,
    from: "Unknown Wallet",
    to: "Unknown Wallet",
    transactionType: "transfer",
    timestamp: "2024-01-15T10:10:00.000Z",
  },
  {
    id: "4",
    token: "BTC",
    amount: 250,
    amountUsd: 16885575,
    from: "Kraken",
    to: "Unknown Wallet",
    transactionType: "buy",
    timestamp: "2024-01-15T10:00:00.000Z",
  },
  {
    id: "5",
    token: "DOGE",
    amount: 100000000,
    amountUsd: 12340000,
    from: "Unknown Wallet",
    to: "Robinhood",
    transactionType: "sell",
    timestamp: "2024-01-15T09:45:00.000Z",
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

// Mock news data
const mockNewsItems: NewsItem[] = [
  {
    id: "1",
    title: "Bitcoin ETFs see record inflows as institutional adoption accelerates",
    source: "CoinDesk",
    timeAgo: "15m ago",
    sentiment: "positive",
    category: "ETF",
    url: "https://www.coindesk.com/markets/2024/01/bitcoin-etf-inflows/",
  },
  {
    id: "2",
    title: "Ethereum Layer 2 solutions process over 5M transactions daily",
    source: "The Block",
    timeAgo: "32m ago",
    sentiment: "positive",
    category: "Layer 2",
    url: "https://www.theblock.co/post/ethereum-layer2-transactions",
  },
  {
    id: "3",
    title: "SEC delays decision on spot Ethereum ETF applications",
    source: "Reuters",
    timeAgo: "1h ago",
    sentiment: "negative",
    category: "Regulation",
    url: "https://www.reuters.com/business/finance/sec-delays-ethereum-etf/",
  },
  {
    id: "4",
    title: "Major bank announces crypto custody services for institutional clients",
    source: "Bloomberg",
    timeAgo: "2h ago",
    sentiment: "positive",
    category: "Adoption",
    url: "https://www.bloomberg.com/crypto/custody-services/",
  },
  {
    id: "5",
    title: "DeFi protocol reaches $1B in total value locked",
    source: "DeFi Pulse",
    timeAgo: "3h ago",
    sentiment: "positive",
    category: "DeFi",
    url: "https://defipulse.com/protocols/tvl-milestone",
  },
  {
    id: "6",
    title: "Crypto mining difficulty adjusts to new all-time high",
    source: "CryptoSlate",
    timeAgo: "4h ago",
    sentiment: "neutral",
    category: "Mining",
    url: "https://cryptoslate.com/mining-difficulty-ath/",
  },
];

// Mock sentiment data
const mockSentimentData: SentimentData[] = [
  {
    platform: "Twitter/X",
    sentiment: 72,
    volume: 1250000,
    trend: "up",
    topKeywords: ["#Bitcoin", "#ETH", "Bullish", "Moon", "ATH"],
  },
  {
    platform: "Reddit",
    sentiment: 68,
    volume: 450000,
    trend: "up",
    topKeywords: ["HODL", "DCA", "Altcoins", "DeFi", "NFT"],
  },
  {
    platform: "Telegram",
    sentiment: 75,
    volume: 890000,
    trend: "flat",
    topKeywords: ["Signals", "Trading", "Alpha", "Gems", "Launch"],
  },
  {
    platform: "Discord",
    sentiment: 65,
    volume: 320000,
    trend: "down",
    topKeywords: ["Community", "Staking", "Airdrop", "Whitelist"],
  },
];

// Mock portfolio data
const mockPortfolioAssets: PortfolioAsset[] = [
  {
    id: "1",
    symbol: "BTC",
    name: "Bitcoin",
    quantity: 0.5,
    avgBuyPrice: 45000,
    currentPrice: 67542.30,
    value: 33771.15,
    pnl: 11271.15,
    pnlPercent: 50.09,
    allocation: 45.2,
    type: "crypto",
    sector: "Crypto",
  },
  {
    id: "2",
    symbol: "ETH",
    name: "Ethereum",
    quantity: 5,
    avgBuyPrice: 2800,
    currentPrice: 3456.78,
    value: 17283.90,
    pnl: 3283.90,
    pnlPercent: 23.46,
    allocation: 23.1,
    type: "crypto",
    sector: "Crypto",
  },
  {
    id: "3",
    symbol: "NVDA",
    name: "NVIDIA Corp",
    quantity: 50,
    avgBuyPrice: 450,
    currentPrice: 875.25,
    value: 43762.50,
    pnl: 21262.50,
    pnlPercent: 94.50,
    allocation: 58.5,
    type: "stock",
    sector: getStockSector("NVDA"),
  },
  {
    id: "4",
    symbol: "AAPL",
    name: "Apple Inc",
    quantity: 100,
    avgBuyPrice: 150,
    currentPrice: 195.89,
    value: 19589.00,
    pnl: 4589.00,
    pnlPercent: 30.59,
    allocation: 26.2,
    type: "stock",
    sector: getStockSector("AAPL"),
  },
  {
    id: "5",
    symbol: "SOL",
    name: "Solana",
    quantity: 100,
    avgBuyPrice: 95,
    currentPrice: 178.45,
    value: 17845.00,
    pnl: 8345.00,
    pnlPercent: 87.84,
    allocation: 23.9,
    type: "crypto",
    sector: "Crypto",
  },
];

const mockTransactions: Transaction[] = [
  {
    id: "tx1",
    symbol: "NVDA",
    type: "buy",
    quantity: 50,
    price: 450,
    total: 22500,
    date: "2024-01-10T00:00:00.000Z",
    status: "completed",
    exchange: "NASDAQ",
    fee: 0,
  },
  {
    id: "tx2",
    symbol: "BTC",
    type: "buy",
    quantity: 0.25,
    price: 42000,
    total: 10500,
    date: "2023-12-26T00:00:00.000Z",
    status: "completed",
    exchange: "Coinbase",
    fee: 52.50,
  },
  {
    id: "tx3",
    symbol: "ETH",
    type: "buy",
    quantity: 5,
    price: 2800,
    total: 14000,
    date: "2023-12-11T00:00:00.000Z",
    status: "completed",
    exchange: "Binance",
    fee: 14,
  },
  {
    id: "tx4",
    symbol: "AAPL",
    type: "buy",
    quantity: 100,
    price: 150,
    total: 15000,
    date: "2023-11-11T00:00:00.000Z",
    status: "completed",
    exchange: "NASDAQ",
    fee: 0,
  },
  {
    id: "tx5",
    symbol: "SOL",
    type: "buy",
    quantity: 100,
    price: 95,
    total: 9500,
    date: "2024-01-20T00:00:00.000Z",
    status: "completed",
    exchange: "Kraken",
    fee: 9.50,
  },
  {
    id: "tx6",
    symbol: "BTC",
    type: "buy",
    quantity: 0.25,
    price: 48000,
    total: 12000,
    date: "2024-01-25T00:00:00.000Z",
    status: "completed",
    exchange: "Coinbase",
    fee: 60,
  },
  {
    id: "tx7",
    symbol: "NVDA",
    type: "sell",
    quantity: 25,
    price: 850,
    total: 21250,
    date: "2024-02-04T00:00:00.000Z",
    status: "completed",
    exchange: "NASDAQ",
    fee: 0,
  },
  {
    id: "tx8",
    symbol: "ETH",
    type: "deposit",
    quantity: 2,
    price: 0,
    total: 0,
    date: "2023-10-16T00:00:00.000Z",
    status: "completed",
    exchange: "Wallet Transfer",
  },
];

// Mock price alerts
const mockPriceAlerts: PriceAlert[] = [
  {
    id: "1",
    symbol: "BTC",
    type: "price",
    condition: "above",
    targetValue: 70000,
    currentValue: 67542,
    isActive: true,
    createdAt: "2024-02-08T00:00:00.000Z",
  },
  {
    id: "2",
    symbol: "ETH",
    type: "volatility",
    condition: "above",
    targetValue: 5,
    currentValue: 3.2,
    isActive: true,
    createdAt: "2024-02-06T00:00:00.000Z",
  },
  {
    id: "3",
    symbol: "SOL",
    type: "price",
    condition: "below",
    targetValue: 150,
    currentValue: 178.45,
    isActive: false,
    createdAt: "2024-02-04T00:00:00.000Z",
  },
  {
    id: "4",
    symbol: "DOGE",
    type: "price",
    condition: "above",
    targetValue: 0.15,
    currentValue: 0.1234,
    isActive: true,
    createdAt: "2024-02-02T00:00:00.000Z",
  },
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

// Parse TradingView watchlist URL to extract symbols
function parseTradingViewWatchlist(url: string): WatchlistItem[] {
  // Extract watchlist ID from URL
  const match = url.match(/watchlists\/(\d+)/);
  if (!match) return [];
  
  // For now, return empty - in a real implementation, this would fetch from TradingView API
  // Since we can't actually fetch from TradingView due to CORS/auth restrictions,
  // we'll simulate with the default watchlist
  return [];
}

// Components
function WatchlistTickerList({ 
  watchlists,
  activeWatchlistId,
  watchlist, 
  selectedSymbol, 
  onSelectSymbol,
  onImportClick,
  onSwitchWatchlist
}: { 
  watchlists: Watchlist[];
  activeWatchlistId: string;
  watchlist: Watchlist; 
  selectedSymbol: string; 
  onSelectSymbol: (symbol: string) => void;
  onImportClick: () => void;
  onSwitchWatchlist: (id: string) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  
  const filteredItems = watchlist.items.filter(item => 
    item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="glass-card rounded-xl h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-[#2a2a3a]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Watchlists
          </h2>
          <span className="text-xs text-[#6b7280] bg-[#1f1f2e] px-2 py-1 rounded-full">
            {watchlist.items.length}
          </span>
        </div>
        
        {/* Watchlist Selector */}
        {watchlists.length > 1 && (
          <div className="mb-3">
            <select
              value={activeWatchlistId}
              onChange={(e) => onSwitchWatchlist(e.target.value)}
              className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#3b82f6] transition-smooth"
            >
              {watchlists.map((wl) => (
                <option key={wl.id} value={wl.id}>
                  {wl.name} ({wl.items.length} items)
                </option>
              ))}
            </select>
          </div>
        )}
        
        {/* Search */}
        <div className="relative mb-3">
          <svg 
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7280]" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search symbols..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6] transition-smooth"
          />
        </div>

        {/* Import Button */}
        <button
          onClick={onImportClick}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#3b82f6]/10 hover:bg-[#3b82f6]/20 border border-[#3b82f6]/30 rounded-lg text-[#3b82f6] text-sm font-medium transition-smooth"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          Import Watchlist
        </button>
      </div>

      {/* Ticker List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {filteredItems.map((item) => (
          <button
            key={item.symbol}
            onClick={() => onSelectSymbol(`${item.exchange}:${item.symbol}`)}
            className={`w-full text-left p-3 border-b border-[#2a2a3a] transition-smooth hover:bg-[#1f1f2e] ${
              selectedSymbol === `${item.exchange}:${item.symbol}` ? 'bg-[#3b82f6]/10 border-l-4 border-l-[#3b82f6]' : 'border-l-4 border-l-transparent'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">{item.symbol}</span>
              <span className="text-xs text-[#4b5563] bg-[#12121a] px-2 py-1 rounded">
                {item.exchange}
              </span>
            </div>
          </button>
        ))}
        {filteredItems.length === 0 && (
          <div className="p-8 text-center text-[#6b7280]">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm">No symbols found</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ImportWatchlistModal({ 
  isOpen, 
  onClose, 
  onImport 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onImport: (url: string, name: string) => void;
}) {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate TradingView URL
    if (!url.includes("tradingview.com/watchlists/")) {
      setError("Please enter a valid TradingView watchlist URL");
      return;
    }

    if (!name.trim()) {
      setError("Please enter a name for the watchlist");
      return;
    }
    
    onImport(url, name.trim());
    setUrl("");
    setName("");
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="glass-card rounded-xl p-6 max-w-md w-full border border-[#2a2a3a]">
        <h3 className="text-xl font-semibold text-white mb-4">Import Watchlist</h3>
        <p className="text-[#6b7280] text-sm mb-4">
          Enter a TradingView watchlist URL to import symbols. Example: https://www.tradingview.com/watchlists/89868435/
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="text-[#6b7280] text-sm mb-1 block">Watchlist Name</label>
            <input
              type="text"
              placeholder="My Watchlist"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6] transition-smooth"
            />
          </div>
          <div className="mb-4">
            <label className="text-[#6b7280] text-sm mb-1 block">TradingView URL</label>
            <input
              type="text"
              placeholder="https://www.tradingview.com/watchlists/..."
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError("");
              }}
              className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-3 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6] transition-smooth"
            />
            {error && (
              <p className="text-[#ef4444] text-sm mt-2">{error}</p>
            )}
          </div>
          
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-[#2a2a3a] hover:bg-[#3a3a4a] rounded-lg text-white font-medium transition-smooth"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[#3b82f6] hover:bg-[#2563eb] rounded-lg text-white font-medium transition-smooth"
            >
              Import
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TradingViewChart({ symbol }: { symbol: string }) {
  useEffect(() => {
    // Clear previous chart
    const container = document.getElementById("tradingview_chart");
    if (container) {
      container.innerHTML = "";
    }

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      // @ts-ignore - TradingView widget
      new TradingView.widget({
        autosize: true,
        symbol: symbol,
        interval: "D",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        toolbar_bg: "#12121a",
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
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [symbol]);

  return (
    <div className="glass-card rounded-xl p-1 overflow-hidden h-full">
      <div id="tradingview_chart" className="h-full min-h-[500px] rounded-lg" />
    </div>
  );
}

function PriceInfo({ data, symbol }: { data: CryptoData; symbol: string }) {
  return (
    <div className="glass-card rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg font-semibold text-white">{symbol}</span>
        <span className="text-[#6b7280] text-sm">{data.name}</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#12121a] rounded-lg p-3">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Current Price</p>
          <p className="text-lg font-bold text-white">{formatPrice(data.price)}</p>
          <p className={`text-xs mt-1 ${data.priceChange24h >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
            {data.priceChange24h >= 0 ? "+" : ""}{data.priceChange24h.toFixed(2)}% (24h)
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-3">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Market Cap</p>
          <p className="text-lg font-bold text-white">{formatCurrency(data.marketCap)}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-3">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">24h Volume</p>
          <p className="text-lg font-bold text-white">{formatCurrency(data.volume24h)}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-3">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Circulating Supply</p>
          <p className="text-lg font-bold text-white">{formatNumber(data.circulatingSupply)}</p>
        </div>
      </div>
    </div>
  );
}

function ATHInfo({ data }: { data: CryptoData }) {
  const distanceFromATH = ((data.price - data.allTimeHigh) / data.allTimeHigh) * 100;
  const distanceFromATL = ((data.price - data.allTimeLow) / data.allTimeLow) * 100;

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="glass-card rounded-xl p-5 card-lift">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">All-Time High</p>
            <p className="text-xl font-bold text-white">{formatPrice(data.allTimeHigh)}</p>
          </div>
          <span className="text-[#ef4444] text-sm font-medium">{distanceFromATH.toFixed(2)}%</span>
        </div>
        <div className="mt-2 h-2 bg-[#1f1f2e] rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-red-500 to-red-400" style={{ width: `${100 + distanceFromATH}%` }} />
        </div>
      </div>
      <div className="glass-card rounded-xl p-5 card-lift">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">All-Time Low</p>
            <p className="text-xl font-bold text-white">{formatPrice(data.allTimeLow)}</p>
          </div>
          <span className="text-[#10b981] text-sm font-medium">+{distanceFromATL.toFixed(0)}%</span>
        </div>
        <div className="mt-2 h-2 bg-[#1f1f2e] rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-green-500 to-green-400" style={{ width: "100%" }} />
        </div>
      </div>
    </div>
  );
}

function WhaleAlerts({ alerts }: { alerts: WhaleAlert[] }) {
  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">🐋</span>
        Whale Movements
      </h3>
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="bg-[#12121a] rounded-lg p-3 border border-[#2a2a3a] hover:border-[#3b82f6]/30 transition-smooth hover:border-neutral-600 transition-colors"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">{alert.token}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  alert.transactionType === "buy" ? "bg-green-500/20 text-[#10b981]" :
                  alert.transactionType === "sell" ? "bg-red-500/20 text-[#ef4444]" :
                  "bg-blue-500/20 text-[#3b82f6]"
                }`}>
                  {alert.transactionType.toUpperCase()}
                </span>
              </div>
              <span className="text-[#4b5563] text-xs">{formatTimeAgo(alert.timestamp)}</span>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-white font-medium">{formatNumber(alert.amount)} {alert.token}</p>
                <p className="text-[#6b7280] text-sm">{formatCurrency(alert.amountUsd)}</p>
              </div>
              <div className="text-right text-xs text-[#4b5563]">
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
    <div className="glass-card rounded-xl p-5 card-lift">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">📊</span>
        Technical Analysis
      </h3>
      <div className="space-y-6">
        {timeframes.map((timeframe) => (
          <div key={timeframe}>
            <h4 className="text-sm font-medium text-[#6b7280] mb-3 uppercase tracking-wider">{timeframe} Timeframe</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {indicators
                .filter((ind) => ind.timeframe === timeframe)
                .map((indicator, idx) => (
                  <div
                    key={idx}
                    className="bg-[#12121a] rounded-lg p-3 border border-[#2a2a3a] hover:border-[#3b82f6]/30 transition-smooth"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[#6b7280] text-sm">{indicator.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        indicator.signal === "bullish" ? "bg-green-500/20 text-[#10b981]" :
                        indicator.signal === "bearish" ? "bg-red-500/20 text-[#ef4444]" :
                        "bg-yellow-500/20 text-[#f59e0b]"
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
        <h4 className="text-sm font-medium text-[#6b7280] mb-2">Overall Sentiment</h4>
        <div className="flex items-center gap-4">
          <div className="flex-1 h-3 bg-[#1f1f2e] rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500" />
          </div>
          <span className="text-[#10b981] font-bold">Bullish</span>
        </div>
        <p className="text-[#4b5563] text-xs mt-2">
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
    <div className="glass-card rounded-xl p-5 card-lift">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">📈</span>
        Market Overview
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h4 className="text-sm font-medium text-[#10b981] mb-3">Top Gainers (24h)</h4>
          <div className="space-y-2">
            {topGainers.map((coin) => (
              <div key={coin.symbol} className="flex justify-between items-center bg-neutral-900 rounded-lg p-3">
                <span className="text-white font-medium">{coin.symbol}</span>
                <div className="text-right">
                  <p className="text-white">{formatPrice(coin.price)}</p>
                  <p className="text-[#10b981] text-sm">+{coin.change.toFixed(2)}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-medium text-[#ef4444] mb-3">Top Losers (24h)</h4>
          <div className="space-y-2">
            {topLosers.map((coin) => (
              <div key={coin.symbol} className="flex justify-between items-center bg-neutral-900 rounded-lg p-3">
                <span className="text-white font-medium">{coin.symbol}</span>
                <div className="text-right">
                  <p className="text-white">{formatPrice(coin.price)}</p>
                  <p className="text-[#ef4444] text-sm">{coin.change.toFixed(2)}%</p>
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
    <div className="glass-card rounded-xl p-5 card-lift">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">😰</span>
        Fear & Greed Index
      </h3>
      <div className="flex items-center gap-4">
        <div className="text-5xl font-bold text-[#f59e0b]">65</div>
        <div className="flex-1">
          <p className="text-[#f59e0b] font-medium mb-2">Greed</p>
          <div className="h-4 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full relative">
            <div
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-2 border-neutral-900 shadow-lg"
              style={{ left: "65%" }}
            />
          </div>
          <div className="flex justify-between text-xs text-[#4b5563] mt-1">
            <span>Extreme Fear</span>
            <span>Extreme Greed</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CryptoNewsFeed() {
  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
        Aggregated Crypto News
      </h3>
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {mockNewsItems.map((news) => (
          <a
            key={news.id}
            href={news.url || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-[#12121a] rounded-lg p-3 border border-[#2a2a3a] hover:border-[#3b82f6]/30 transition-smooth cursor-pointer group"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                news.sentiment === "positive" ? "bg-green-500/20 text-[#10b981]" :
                news.sentiment === "negative" ? "bg-red-500/20 text-[#ef4444]" :
                "bg-yellow-500/20 text-[#f59e0b]"
              }`}>
                {news.category}
              </span>
              <span className="text-[#4b5563] text-xs">{news.timeAgo}</span>
            </div>
            <h4 className="text-white text-sm font-medium mb-2 group-hover:text-[#3b82f6] transition-smooth">
              {news.title}
            </h4>
            <div className="flex items-center justify-between">
              <span className="text-[#6b7280] text-xs">{news.source}</span>
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${
                  news.sentiment === "positive" ? "bg-[#10b981]" :
                  news.sentiment === "negative" ? "bg-[#ef4444]" :
                  "bg-[#f59e0b]"
                }`} />
                <span className="text-xs text-[#6b7280] capitalize">{news.sentiment}</span>
              </div>
            </div>
          </a>
        ))}
      </div>
      <button className="w-full mt-4 py-2 text-sm text-[#3b82f6] hover:text-[#60a5fa] transition-smooth border border-[#3b82f6]/30 rounded-lg hover:bg-[#3b82f6]/10">
        View All News
      </button>
    </div>
  );
}

function SocialSentiment() {
  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#8b5cf6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
        </svg>
        Social Sentiment Analysis
      </h3>
      <div className="space-y-4">
        {mockSentimentData.map((data) => (
          <div key={data.platform} className="bg-[#12121a] rounded-lg p-3 border border-[#2a2a3a]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white font-medium">{data.platform}</span>
              <div className="flex items-center gap-2">
                <span className={`text-lg font-bold ${
                  data.sentiment >= 70 ? "text-[#10b981]" :
                  data.sentiment >= 40 ? "text-[#f59e0b]" :
                  "text-[#ef4444]"
                }`}>
                  {data.sentiment}%
                </span>
                <span className={`text-xs ${
                  data.trend === "up" ? "text-[#10b981]" :
                  data.trend === "down" ? "text-[#ef4444]" :
                  "text-[#6b7280]"
                }`}>
                  {data.trend === "up" ? "↑" : data.trend === "down" ? "↓" : "→"}
                </span>
              </div>
            </div>
            <div className="h-2 bg-[#1f1f2e] rounded-full overflow-hidden mb-2">
              <div
                className={`h-full rounded-full ${
                  data.sentiment >= 70 ? "bg-gradient-to-r from-green-600 to-green-400" :
                  data.sentiment >= 40 ? "bg-gradient-to-r from-yellow-600 to-yellow-400" :
                  "bg-gradient-to-r from-red-600 to-red-400"
                }`}
                style={{ width: `${data.sentiment}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6b7280]">{formatNumber(data.volume)} mentions</span>
              <div className="flex gap-1 flex-wrap justify-end">
                {data.topKeywords.slice(0, 3).map((keyword) => (
                  <span key={keyword} className="text-[#3b82f6] bg-[#3b82f6]/10 px-1.5 py-0.5 rounded">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PriceVolatilityAlerts() {
  const [alerts, setAlerts] = useState<PriceAlert[]>(mockPriceAlerts);
  const [showAddModal, setShowAddModal] = useState(false);

  const toggleAlert = (id: string) => {
    setAlerts(alerts.map(alert =>
      alert.id === id ? { ...alert, isActive: !alert.isActive } : alert
    ));
  };

  const deleteAlert = (id: string) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
  };

  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-[#f59e0b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          Price & Volatility Alerts
        </h3>
        <button
          onClick={() => setShowAddModal(true)}
          className="p-2 bg-[#3b82f6]/10 hover:bg-[#3b82f6]/20 rounded-lg text-[#3b82f6] transition-smooth"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>
      
      <div className="space-y-3 max-h-[400px] overflow-y-auto">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`bg-[#12121a] rounded-lg p-3 border transition-smooth ${
              alert.isActive ? "border-[#2a2a3a]" : "border-[#1f1f2e] opacity-60"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">{alert.symbol}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  alert.type === "price" ? "bg-blue-500/20 text-[#3b82f6]" :
                  "bg-purple-500/20 text-[#8b5cf6]"
                }`}>
                  {alert.type === "price" ? "Price" : "Volatility"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleAlert(alert.id)}
                  className={`w-10 h-5 rounded-full transition-smooth relative ${
                    alert.isActive ? "bg-[#3b82f6]" : "bg-[#2a2a3a]"
                  }`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-smooth ${
                    alert.isActive ? "left-5" : "left-0.5"
                  }`} />
                </button>
                <button
                  onClick={() => deleteAlert(alert.id)}
                  className="p-1 text-[#6b7280] hover:text-[#ef4444] transition-smooth"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6b7280]">
                {alert.condition === "above" ? ">" : "<"} {alert.type === "price" ? formatPrice(alert.targetValue) : `${alert.targetValue}%`}
              </span>
              <span className="text-[#4b5563]">
                Current: {alert.type === "price" ? formatPrice(alert.currentValue) : `${alert.currentValue}%`}
              </span>
            </div>
            <div className="mt-2 h-1.5 bg-[#1f1f2e] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  alert.isActive ? "bg-[#3b82f6]" : "bg-[#4b5563]"
                }`}
                style={{ width: `${Math.min((alert.currentValue / alert.targetValue) * 100, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="glass-card rounded-xl p-6 max-w-md w-full border border-[#2a2a3a]">
            <h3 className="text-xl font-semibold text-white mb-4">Add New Alert</h3>
            <form onSubmit={(e) => { e.preventDefault(); setShowAddModal(false); }}>
              <div className="space-y-4">
                <div>
                  <label className="text-[#6b7280] text-sm mb-1 block">Symbol</label>
                  <input
                    type="text"
                    placeholder="e.g., BTC"
                    className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-2 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6]"
                  />
                </div>
                <div>
                  <label className="text-[#6b7280] text-sm mb-1 block">Alert Type</label>
                  <select className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#3b82f6]">
                    <option value="price">Price Alert</option>
                    <option value="volatility">Volatility Alert</option>
                  </select>
                </div>
                <div>
                  <label className="text-[#6b7280] text-sm mb-1 block">Condition</label>
                  <select className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#3b82f6]">
                    <option value="above">Above</option>
                    <option value="below">Below</option>
                  </select>
                </div>
                <div>
                  <label className="text-[#6b7280] text-sm mb-1 block">Target Value</label>
                  <input
                    type="number"
                    placeholder="Enter target value"
                    className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-2 text-white placeholder-[#6b7280] focus:outline-none focus:border-[#3b82f6]"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 bg-[#2a2a3a] hover:bg-[#3a3a4a] rounded-lg text-white font-medium transition-smooth"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-[#3b82f6] hover:bg-[#2563eb] rounded-lg text-white font-medium transition-smooth"
                >
                  Add Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Portfolio Components
function AssetAllocationOverview({ assets }: { assets: PortfolioAsset[] }) {
  const totalValue = assets.reduce((sum, asset) => sum + asset.value, 0);
  const totalPnl = assets.reduce((sum, asset) => sum + asset.pnl, 0);
  const totalPnlPercent = (totalPnl / (totalValue - totalPnl)) * 100;

  const cryptoAssets = assets.filter(a => a.type === "crypto");
  const stockAssets = assets.filter(a => a.type === "stock");
  const cryptoValue = cryptoAssets.reduce((sum, a) => sum + a.value, 0);
  const stockValue = stockAssets.reduce((sum, a) => sum + a.value, 0);

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
        </svg>
        Asset Allocation Overview
      </h3>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Portfolio Value</p>
          <p className="text-2xl font-bold text-white">{formatCurrency(totalValue)}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total P&L</p>
          <p className={`text-2xl font-bold ${totalPnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
            {totalPnl >= 0 ? "+" : ""}{formatCurrency(totalPnl)}
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">P&L %</p>
          <p className={`text-2xl font-bold ${totalPnlPercent >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
            {totalPnlPercent >= 0 ? "+" : ""}{totalPnlPercent.toFixed(2)}%
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Assets</p>
          <p className="text-2xl font-bold text-white">{assets.length}</p>
        </div>
      </div>

      {/* Asset Type Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-white font-medium">Cryptocurrency</span>
            <span className="text-[#3b82f6] font-bold">{formatCurrency(cryptoValue)}</span>
          </div>
          <div className="h-3 bg-[#1f1f2e] rounded-full overflow-hidden mb-2">
            <div 
              className="h-full bg-gradient-to-r from-[#3b82f6] to-[#60a5fa] rounded-full"
              style={{ width: `${(cryptoValue / totalValue) * 100}%` }}
            />
          </div>
          <p className="text-[#6b7280] text-sm">{((cryptoValue / totalValue) * 100).toFixed(1)}% of portfolio</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-white font-medium">Stocks</span>
            <span className="text-[#8b5cf6] font-bold">{formatCurrency(stockValue)}</span>
          </div>
          <div className="h-3 bg-[#1f1f2e] rounded-full overflow-hidden mb-2">
            <div 
              className="h-full bg-gradient-to-r from-[#8b5cf6] to-[#a78bfa] rounded-full"
              style={{ width: `${(stockValue / totalValue) * 100}%` }}
            />
          </div>
          <p className="text-[#6b7280] text-sm">{((stockValue / totalValue) * 100).toFixed(1)}% of portfolio</p>
        </div>
      </div>

      {/* Individual Assets */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-[#6b7280] uppercase tracking-wider">Holdings</h4>
        {assets.map((asset) => (
          <div key={asset.id} className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a] hover:border-[#3b82f6]/30 transition-smooth">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm ${
                  asset.type === "crypto" ? "bg-[#3b82f6]/20 text-[#3b82f6]" : "bg-[#8b5cf6]/20 text-[#8b5cf6]"
                }`}>
                  {asset.symbol.slice(0, 2)}
                </div>
                <div>
                  <p className="text-white font-medium">{asset.symbol}</p>
                  <p className="text-[#6b7280] text-sm">{asset.name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-medium">{formatCurrency(asset.value)}</p>
                <p className="text-[#6b7280] text-sm">{asset.quantity} {asset.symbol}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-[#6b7280] text-sm">Avg: {formatPrice(asset.avgBuyPrice)}</span>
                <span className="text-[#6b7280] text-sm">Current: {formatPrice(asset.currentPrice)}</span>
              </div>
              <div className={`flex items-center gap-1 ${asset.pnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
                <span className="font-medium">{asset.pnl >= 0 ? "+" : ""}{formatCurrency(asset.pnl)}</span>
                <span className="text-sm">({asset.pnl >= 0 ? "+" : ""}{asset.pnlPercent.toFixed(2)}%)</span>
              </div>
            </div>
            <div className="mt-2 h-1.5 bg-[#1f1f2e] rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${asset.pnl >= 0 ? "bg-[#10b981]" : "bg-[#ef4444]"}`}
                style={{ width: `${asset.allocation}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PnLPerformanceMetrics({ assets }: { assets: PortfolioAsset[] }) {
  const totalValue = assets.reduce((sum, asset) => sum + asset.value, 0);
  const totalCost = assets.reduce((sum, asset) => sum + (asset.avgBuyPrice * asset.quantity), 0);
  const totalPnl = totalValue - totalCost;
  const totalPnlPercent = (totalPnl / totalCost) * 100;

  const bestPerformer = assets.reduce((best, current) => current.pnlPercent > best.pnlPercent ? current : best, assets[0]);
  const worstPerformer = assets.reduce((worst, current) => current.pnlPercent < worst.pnlPercent ? current : worst, assets[0]);

  // Mock performance data for chart
  const performanceData = [
    { period: "1D", value: 2.5 },
    { period: "1W", value: 8.3 },
    { period: "1M", value: 15.7 },
    { period: "3M", value: 42.1 },
    { period: "6M", value: 68.9 },
    { period: "1Y", value: 124.5 },
    { period: "YTD", value: 35.2 },
  ];

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#10b981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
        Profit & Loss Performance
      </h3>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Invested</p>
          <p className="text-xl font-bold text-white">{formatCurrency(totalCost)}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Current Value</p>
          <p className="text-xl font-bold text-white">{formatCurrency(totalValue)}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Net P&L</p>
          <p className={`text-xl font-bold ${totalPnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
            {totalPnl >= 0 ? "+" : ""}{formatCurrency(totalPnl)}
          </p>
        </div>
      </div>

      {/* Performance Periods */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-[#6b7280] uppercase tracking-wider mb-4">Performance by Period</h4>
        <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
          {performanceData.map((data) => (
            <div key={data.period} className="bg-[#12121a] rounded-lg p-3 border border-[#2a2a3a] text-center">
              <p className="text-[#6b7280] text-xs mb-1">{data.period}</p>
              <p className={`text-lg font-bold ${data.value >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
                {data.value >= 0 ? "+" : ""}{data.value}%
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Best/Worst Performers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#10b981]/30">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-[#10b981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            <span className="text-[#10b981] font-medium">Best Performer</span>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-white font-bold text-lg">{bestPerformer.symbol}</p>
              <p className="text-[#6b7280] text-sm">{bestPerformer.name}</p>
            </div>
            <div className="text-right">
              <p className="text-[#10b981] font-bold text-xl">+{bestPerformer.pnlPercent.toFixed(2)}%</p>
              <p className="text-[#6b7280] text-sm">+{formatCurrency(bestPerformer.pnl)}</p>
            </div>
          </div>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#ef4444]/30">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-[#ef4444]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
            <span className="text-[#ef4444] font-medium">Worst Performer</span>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-white font-bold text-lg">{worstPerformer.symbol}</p>
              <p className="text-[#6b7280] text-sm">{worstPerformer.name}</p>
            </div>
            <div className="text-right">
              <p className={`font-bold text-xl ${worstPerformer.pnlPercent >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
                {worstPerformer.pnlPercent >= 0 ? "+" : ""}{worstPerformer.pnlPercent.toFixed(2)}%
              </p>
              <p className="text-[#6b7280] text-sm">{formatCurrency(worstPerformer.pnl)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TransactionHistoryLog({ transactions }: { transactions: Transaction[] }) {
  const [filter, setFilter] = useState<"all" | "buy" | "sell" | "transfer">("all");

  const filteredTransactions = filter === "all" 
    ? transactions 
    : filter === "transfer" 
      ? transactions.filter(t => t.type === "deposit" || t.type === "withdrawal")
      : transactions.filter(t => t.type === filter);

  const getTypeColor = (type: string) => {
    switch (type) {
      case "buy": return "bg-[#10b981]/20 text-[#10b981]";
      case "sell": return "bg-[#ef4444]/20 text-[#ef4444]";
      case "deposit": return "bg-[#3b82f6]/20 text-[#3b82f6]";
      case "withdrawal": return "bg-[#f59e0b]/20 text-[#f59e0b]";
      default: return "bg-[#6b7280]/20 text-[#6b7280]";
    }
  };

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h3 className="text-xl font-semibold text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-[#8b5cf6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2z" />
          </svg>
          Transaction History
        </h3>
        <div className="flex gap-2">
          {["all", "buy", "sell", "transfer"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as typeof filter)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth ${
                filter === f 
                  ? "bg-[#3b82f6] text-white" 
                  : "bg-[#12121a] text-[#6b7280] hover:text-white border border-[#2a2a3a]"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        {filteredTransactions.map((tx) => (
          <div key={tx.id} className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a] hover:border-[#3b82f6]/30 transition-smooth">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${getTypeColor(tx.type)}`}>
                  {tx.type === "buy" ? "B" : tx.type === "sell" ? "S" : tx.type === "deposit" ? "D" : "W"}
                </div>
                <div>
                  <p className="text-white font-medium">{tx.type.charAt(0).toUpperCase() + tx.type.slice(1)} {tx.symbol}</p>
                  <p className="text-[#6b7280] text-sm">{tx.exchange || "Direct"}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-medium">
                  {tx.type === "buy" || tx.type === "sell" ? formatCurrency(tx.total) : `${tx.quantity} ${tx.symbol}`}
                </p>
                <p className="text-[#6b7280] text-sm">
                  {tx.type === "buy" || tx.type === "sell" ? `${tx.quantity} @ ${formatPrice(tx.price)}` : formatTimeAgo(tx.date)}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <span className="text-[#6b7280]">{new Date(tx.date).toLocaleDateString()}</span>
                {tx.fee && tx.fee > 0 && (
                  <span className="text-[#6b7280]">Fee: {formatCurrency(tx.fee)}</span>
                )}
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                tx.status === "completed" ? "bg-[#10b981]/20 text-[#10b981]" :
                tx.status === "pending" ? "bg-[#f59e0b]/20 text-[#f59e0b]" :
                "bg-[#ef4444]/20 text-[#ef4444]"
              }`}>
                {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredTransactions.length === 0 && (
        <div className="text-center py-12">
          <svg className="w-16 h-16 mx-auto mb-4 text-[#2a2a3a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-[#6b7280]">No transactions found</p>
        </div>
      )}
    </div>
  );
}

// Sector Allocation Ring Chart Component
function SectorAllocationChart({ assets }: { assets: PortfolioAsset[] }) {
  // Calculate sector allocations
  const sectorData = useMemo(() => {
    const sectors: Record<string, number> = {};
    let totalValue = 0;

    assets.forEach(asset => {
      const sector = asset.type === "crypto" ? "Crypto" : (asset.sector || getStockSector(asset.symbol));
      const value = asset.value;
      totalValue += value;
      
      if (sectors[sector]) {
        sectors[sector] += value;
      } else {
        sectors[sector] = value;
      }
    });

    return Object.entries(sectors)
      .map(([name, value]) => ({
        name,
        value,
        percentage: totalValue > 0 ? (value / totalValue) * 100 : 0,
        color: SECTOR_COLORS[name] || "#9ca3af",
      }))
      .sort((a, b) => b.value - a.value);
  }, [assets]);

  const totalValue = assets.reduce((sum, a) => sum + a.value, 0);

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#8b5cf6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
        </svg>
        Sector Allocation
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ring Chart */}
        <div className="flex items-center justify-center">
          <div className="relative w-64 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sectorData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {sectorData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0];
                      return (
                        <div className="bg-[#1a1a2e] border border-[#2a2a3a] rounded-lg p-3 shadow-lg">
                          <p className="text-white font-medium">{data.name}</p>
                          <p className="text-[#6b7280] text-sm">{formatCurrency(data.value as number)}</p>
                          <p className="text-[#6b7280] text-sm">{((data.payload as { percentage: number }).percentage).toFixed(1)}%</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{formatCurrency(totalValue)}</p>
                <p className="text-[#6b7280] text-sm">Total Value</p>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-3">
          {sectorData.map((sector, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-[#12121a] rounded-lg border border-[#2a2a3a]">
              <div className="flex items-center gap-3">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: sector.color }}
                />
                <span className="text-white font-medium">{sector.name}</span>
              </div>
              <div className="text-right">
                <p className="text-white font-medium">{formatCurrency(sector.value)}</p>
                <p className="text-[#6b7280] text-sm">{sector.percentage.toFixed(1)}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Transaction Export Component
function TransactionExportSection({ transactions }: { transactions: Transaction[] }) {
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [exportFormat, setExportFormat] = useState<"excel" | "csv">("excel");

  const filteredTransactions = useMemo(() => {
    if (!startDate && !endDate) return transactions;
    
    return transactions.filter(tx => {
      const txDate = new Date(tx.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      
      if (start && txDate < start) return false;
      if (end && txDate > end) return false;
      return true;
    });
  }, [transactions, startDate, endDate]);

  const handleExport = async () => {
    const exportData: TransactionForExport[] = filteredTransactions.map(tx => ({
      id: tx.id,
      symbol: tx.symbol,
      type: tx.type,
      quantity: tx.quantity,
      price: tx.price,
      total: tx.total,
      date: tx.date,
      status: tx.status,
      exchange: tx.exchange,
      fee: tx.fee,
    }));

    const blob = await generateTransactionExport(exportData, exportFormat);
    const filename = `transactions_${startDate || 'all'}_${endDate || 'now'}.${exportFormat === 'excel' ? 'xlsx' : 'csv'}`;
    downloadBlob(blob, filename);
  };

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#10b981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Export Transaction History
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div>
          <label className="block text-[#6b7280] text-sm mb-2">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#3b82f6]"
          />
        </div>
        <div>
          <label className="block text-[#6b7280] text-sm mb-2">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#3b82f6]"
          />
        </div>
        <div>
          <label className="block text-[#6b7280] text-sm mb-2">Format</label>
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as "excel" | "csv")}
            className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#3b82f6]"
          >
            <option value="excel">Excel (.xlsx)</option>
            <option value="csv">CSV (.csv)</option>
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={handleExport}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-lg font-medium transition-smooth"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export ({filteredTransactions.length} transactions)
          </button>
        </div>
      </div>

      <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
        <p className="text-[#6b7280] text-sm">
          Selected period: {startDate || "Beginning"} to {endDate || "Now"}
        </p>
        <p className="text-[#6b7280] text-sm">
          Total transactions in selection: {filteredTransactions.length}
        </p>
      </div>
    </div>
  );
}

// Fiscal Report Section
function FiscalReportSection({ assets, transactions }: { assets: PortfolioAsset[]; transactions: Transaction[] }) {
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear() - 1);
  const availableYears = useMemo(() => getAvailableYears(transactions), [transactions]);

  const handleGenerateWord = async () => {
    const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
    const totalCost = assets.reduce((sum, a) => sum + (a.avgBuyPrice * a.quantity), 0);
    const totalPnl = totalValue - totalCost;
    const totalPnlPercent = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

    const exportAssets: PortfolioAssetForExport[] = assets.map(a => ({
      symbol: a.symbol,
      name: a.name,
      type: a.type,
      quantity: a.quantity,
      avgBuyPrice: a.avgBuyPrice,
      currentPrice: a.currentPrice,
      value: a.value,
      pnl: a.pnl,
      pnlPercent: a.pnlPercent,
      sector: a.sector || (a.type === "crypto" ? "Crypto" : getStockSector(a.symbol)),
    }));

    const blob = await generateFiscalWordDocument({
      year: selectedYear,
      valuationDate: new Date(selectedYear, 11, 31), // Dec 31
      totalValue,
      totalCost,
      totalPnl,
      totalPnlPercent,
      assets: exportAssets,
    });

    downloadBlob(blob, `fiscal_report_${selectedYear}.docx`);
  };

  const handleGenerateExcel = async () => {
    const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
    const totalCost = assets.reduce((sum, a) => sum + (a.avgBuyPrice * a.quantity), 0);
    const totalPnl = totalValue - totalCost;
    const totalPnlPercent = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

    const exportAssets: PortfolioAssetForExport[] = assets.map(a => ({
      symbol: a.symbol,
      name: a.name,
      type: a.type,
      quantity: a.quantity,
      avgBuyPrice: a.avgBuyPrice,
      currentPrice: a.currentPrice,
      value: a.value,
      pnl: a.pnl,
      pnlPercent: a.pnlPercent,
      sector: a.sector || (a.type === "crypto" ? "Crypto" : getStockSector(a.symbol)),
    }));

    const blob = await generateFiscalExcelDocument({
      year: selectedYear,
      valuationDate: new Date(selectedYear, 11, 31), // Dec 31
      totalValue,
      totalCost,
      totalPnl,
      totalPnlPercent,
      assets: exportAssets,
    });

    downloadBlob(blob, `fiscal_report_${selectedYear}.xlsx`);
  };

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#f59e0b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Fiscal Report Generator
      </h3>

      <p className="text-[#6b7280] mb-6">
        Generate end-of-year valuation reports for tax and record-keeping purposes. 
        Reports include December 31st valuation for the whole portfolio and each individual asset.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-[#6b7280] text-sm mb-2">Select Year</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#3b82f6]"
          >
            {availableYears.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={handleGenerateWord}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-lg font-medium transition-smooth"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate Word Document
          </button>
        </div>
        <div className="flex items-end">
          <button
            onClick={handleGenerateExcel}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-lg font-medium transition-smooth"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate Excel Document
          </button>
        </div>
      </div>

      <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
        <p className="text-[#6b7280] text-sm">
          Report will include valuation as of <span className="text-white font-medium">December 31, {selectedYear}</span>
        </p>
        <p className="text-[#6b7280] text-sm mt-1">
          Assets to be included: <span className="text-white font-medium">{assets.length}</span>
        </p>
      </div>
    </div>
  );
}

// Risk Management Section Components
function PortfolioValueSection({ assets, transactions }: { assets: PortfolioAsset[]; transactions: Transaction[] }) {
  const totalValue = useMemo(() => assets.reduce((sum, a) => sum + a.value, 0), [assets]);
  const totalCost = useMemo(() => assets.reduce((sum, a) => sum + (a.avgBuyPrice * a.quantity), 0), [assets]);
  const totalPnl = totalValue - totalCost;
  const totalPnlPercent = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

  // Calculate from transactions
  const totalInvested = useMemo(() => {
    return transactions
      .filter(t => t.type === "buy")
      .reduce((sum, t) => sum + t.total, 0);
  }, [transactions]);

  const totalRealized = useMemo(() => {
    return transactions
      .filter(t => t.type === "sell")
      .reduce((sum, t) => sum + t.total, 0);
  }, [transactions]);

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Portfolio Value
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Current Value</p>
          <p className="text-2xl font-bold text-white">{formatCurrency(totalValue)}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Invested</p>
          <p className="text-2xl font-bold text-white">{formatCurrency(totalInvested)}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Unrealized P&L</p>
          <p className={`text-2xl font-bold ${totalPnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
            {totalPnl >= 0 ? "+" : ""}{formatCurrency(totalPnl)}
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Return %</p>
          <p className={`text-2xl font-bold ${totalPnlPercent >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
            {totalPnlPercent >= 0 ? "+" : ""}{totalPnlPercent.toFixed(2)}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Realized (Sold)</p>
          <p className="text-xl font-bold text-white">{formatCurrency(totalRealized)}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Assets</p>
          <p className="text-xl font-bold text-white">{assets.length}</p>
        </div>
      </div>
    </div>
  );
}

function TradingStatisticsSection({ transactions }: { transactions: Transaction[] }) {
  const stats = useMemo(() => {
    const buyTrades = transactions.filter(t => t.type === "buy");
    const sellTrades = transactions.filter(t => t.type === "sell");
    const totalTrades = buyTrades.length + sellTrades.length;
    
    // Calculate win rate based on sells that were profitable
    const winningTrades = sellTrades.filter(t => t.total > 0).length;
    const winRate = sellTrades.length > 0 ? (winningTrades / sellTrades.length) * 100 : 0;
    
    // Calculate average trade size
    const avgTradeSize = totalTrades > 0 
      ? [...buyTrades, ...sellTrades].reduce((sum, t) => sum + t.total, 0) / totalTrades 
      : 0;

    // Calculate profit factor
    const totalProfit = sellTrades.filter(t => t.total > 0).reduce((sum, t) => sum + t.total, 0);
    const totalLoss = Math.abs(sellTrades.filter(t => t.total < 0).reduce((sum, t) => sum + t.total, 0));
    const profitFactor = totalLoss > 0 ? totalProfit / totalLoss : totalProfit > 0 ? Infinity : 0;

    return {
      totalTrades,
      buyTrades: buyTrades.length,
      sellTrades: sellTrades.length,
      winRate,
      avgTradeSize,
      profitFactor,
    };
  }, [transactions]);

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#8b5cf6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Trading Statistics
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Trades</p>
          <p className="text-2xl font-bold text-white">{stats.totalTrades}</p>
          <p className="text-[#6b7280] text-sm mt-1">{stats.buyTrades} buys, {stats.sellTrades} sells</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Win Rate</p>
          <p className="text-2xl font-bold text-[#10b981]">{stats.winRate.toFixed(1)}%</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Avg Trade Size</p>
          <p className="text-2xl font-bold text-white">{formatCurrency(stats.avgTradeSize)}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Profit Factor</p>
          <p className="text-2xl font-bold text-white">
            {stats.profitFactor === Infinity ? "∞" : stats.profitFactor.toFixed(2)}
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Total Fees</p>
          <p className="text-2xl font-bold text-white">
            {formatCurrency(transactions.reduce((sum, t) => sum + (t.fee || 0), 0))}
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Active Since</p>
          <p className="text-2xl font-bold text-white">
            {transactions.length > 0 
              ? new Date(transactions[transactions.length - 1].date).toLocaleDateString()
              : "N/A"}
          </p>
        </div>
      </div>
    </div>
  );
}

function DrawdownAnalysisSection({ assets, transactions }: { assets: PortfolioAsset[]; transactions: Transaction[] }) {
  const drawdownData = useMemo(() => {
    // Simulate historical drawdown based on transactions
    const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
    const totalCost = assets.reduce((sum, a) => sum + (a.avgBuyPrice * a.quantity), 0);
    
    // Calculate max drawdown simulation (worst case scenario)
    const worstAsset = assets.reduce((worst, current) => 
      current.pnlPercent < worst.pnlPercent ? current : worst, assets[0] || { pnlPercent: 0 });
    
    // Simulated max drawdown based on asset performance
    const maxDrawdown = Math.min(worstAsset.pnlPercent, -15.5); // Simulated value
    const currentDrawdown = -2.3; // Simulated current drawdown
    const recoveryTime = Math.abs(currentDrawdown) > 0 ? Math.ceil(Math.abs(currentDrawdown) / 2) : 0; // weeks

    return {
      maxDrawdown,
      currentDrawdown,
      recoveryTime,
      totalValue,
      peakValue: totalValue * 1.1, // Simulated peak
    };
  }, [assets, transactions]);

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#ef4444]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
        </svg>
        Drawdown Analysis
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Max Drawdown</p>
          <p className="text-2xl font-bold text-[#ef4444]">{drawdownData.maxDrawdown.toFixed(2)}%</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Current Drawdown</p>
          <p className={`text-2xl font-bold ${drawdownData.currentDrawdown >= 0 ? "text-[#10b981]" : "text-[#f59e0b]"}`}>
            {drawdownData.currentDrawdown.toFixed(2)}%
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Recovery Time</p>
          <p className="text-2xl font-bold text-white">{drawdownData.recoveryTime} weeks</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Peak Value</p>
          <p className="text-2xl font-bold text-white">{formatCurrency(drawdownData.peakValue)}</p>
        </div>
      </div>

      {/* Drawdown Chart Visualization */}
      <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
        <p className="text-[#6b7280] text-sm mb-3">Drawdown History (Last 30 days)</p>
        <div className="h-24 flex items-end gap-1">
          {Array.from({ length: 30 }).map((_, i) => {
            // Use a deterministic pattern based on index for stable rendering
            const height = 30 + ((i * 17) % 60) + (i % 3 === 0 ? 20 : 0);
            const isDrawdown = i % 4 === 0 || i % 5 === 0;
            return (
              <div
                key={i}
                className={`flex-1 rounded-t ${isDrawdown ? "bg-[#ef4444]/50" : "bg-[#10b981]/50"}`}
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-[#6b7280] mt-2">
          <span>30 days ago</span>
          <span>Today</span>
        </div>
      </div>
    </div>
  );
}

function RiskAdjustedPerformanceSection({ assets, transactions }: { assets: PortfolioAsset[]; transactions: Transaction[] }) {
  const metrics = useMemo(() => {
    const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
    const totalCost = assets.reduce((sum, a) => sum + (a.avgBuyPrice * a.quantity), 0);
    const totalReturn = totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0;
    
    // Simulated risk metrics (in production, these would be calculated from historical data)
    const sharpeRatio = totalReturn / 15; // Simplified calculation
    const sortinoRatio = totalReturn / 10; // Simplified calculation
    const calmarRatio = totalReturn / Math.abs(-15.5); // Simplified calculation
    const volatility = 18.5; // Simulated annualized volatility

    return {
      sharpeRatio,
      sortinoRatio,
      calmarRatio,
      totalReturn,
      volatility,
    };
  }, [assets, transactions]);

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#10b981]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
        Risk-Adjusted Performance
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Sharpe Ratio</p>
          <p className={`text-2xl font-bold ${metrics.sharpeRatio >= 1 ? "text-[#10b981]" : metrics.sharpeRatio >= 0 ? "text-[#f59e0b]" : "text-[#ef4444]"}`}>
            {metrics.sharpeRatio.toFixed(2)}
          </p>
          <p className="text-[#6b7280] text-xs mt-1">{metrics.sharpeRatio >= 1 ? "Excellent" : metrics.sharpeRatio >= 0 ? "Good" : "Poor"}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Sortino Ratio</p>
          <p className={`text-2xl font-bold ${metrics.sortinoRatio >= 1.5 ? "text-[#10b981]" : metrics.sortinoRatio >= 0.5 ? "text-[#f59e0b]" : "text-[#ef4444]"}`}>
            {metrics.sortinoRatio.toFixed(2)}
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Calmar Ratio</p>
          <p className={`text-2xl font-bold ${metrics.calmarRatio >= 3 ? "text-[#10b981]" : metrics.calmarRatio >= 1 ? "text-[#f59e0b]" : "text-[#ef4444]"}`}>
            {metrics.calmarRatio.toFixed(2)}
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Volatility</p>
          <p className="text-2xl font-bold text-white">{metrics.volatility.toFixed(1)}%</p>
          <p className="text-[#6b7280] text-xs mt-1">Annualized</p>
        </div>
      </div>

      {/* Risk/Return Scatter */}
      <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
        <p className="text-[#6b7280] text-sm mb-3">Risk vs Return Profile</p>
        <div className="relative h-32 bg-[#1f1f2e] rounded-lg overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-4 h-4 bg-[#3b82f6] rounded-full animate-pulse" style={{ marginLeft: `${Math.min(metrics.totalReturn, 100)}%`, marginTop: `${100 - metrics.volatility}%` }} />
          </div>
          <div className="absolute left-0 top-0 bottom-0 w-px bg-[#2a2a3a]" />
          <div className="absolute left-0 right-0 top-1/2 h-px bg-[#2a2a3a]" />
          <span className="absolute bottom-1 left-1 text-xs text-[#6b7280]">Low Risk</span>
          <span className="absolute top-1 right-1 text-xs text-[#6b7280]">High Return</span>
        </div>
      </div>
    </div>
  );
}

function AssetAllocationRiskSection({ assets }: { assets: PortfolioAsset[] }) {
  const allocationData = useMemo(() => {
    const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
    
    // Group by type
    const byType: Record<string, number> = {};
    assets.forEach(asset => {
      const type = asset.type;
      byType[type] = (byType[type] || 0) + asset.value;
    });

    // Group by sector
    const bySector: Record<string, number> = {};
    assets.forEach(asset => {
      const sector = asset.type === "crypto" ? "Crypto" : (asset.sector || getStockSector(asset.symbol));
      bySector[sector] = (bySector[sector] || 0) + asset.value;
    });

    // Calculate concentration risk
    const maxSingleAsset = Math.max(...assets.map(a => a.value));
    const concentrationRisk = (maxSingleAsset / totalValue) * 100;

    // Calculate diversification score
    const herfindahlIndex = Object.values(bySector).reduce((sum, value) => {
      const share = value / totalValue;
      return sum + (share * share);
    }, 0);
    const diversificationScore = (1 - herfindahlIndex) * 100;

    return {
      byType,
      bySector,
      totalValue,
      concentrationRisk,
      diversificationScore,
    };
  }, [assets]);

  const typeColors: Record<string, string> = {
    crypto: "#3b82f6",
    stock: "#8b5cf6",
    etf: "#10b981",
  };

  return (
    <div className="glass-card rounded-xl p-6 card-lift">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-[#f59e0b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
        </svg>
        Asset Allocation
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Concentration Risk</p>
          <p className={`text-2xl font-bold ${allocationData.concentrationRisk > 50 ? "text-[#ef4444]" : allocationData.concentrationRisk > 30 ? "text-[#f59e0b]" : "text-[#10b981]"}`}>
            {allocationData.concentrationRisk.toFixed(1)}%
          </p>
          <p className="text-[#6b7280] text-xs mt-1">Largest position</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Diversification</p>
          <p className={`text-2xl font-bold ${allocationData.diversificationScore > 70 ? "text-[#10b981]" : allocationData.diversificationScore > 40 ? "text-[#f59e0b]" : "text-[#ef4444]"}`}>
            {allocationData.diversificationScore.toFixed(0)}%
          </p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Asset Types</p>
          <p className="text-2xl font-bold text-white">{Object.keys(allocationData.byType).length}</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Sectors</p>
          <p className="text-2xl font-bold text-white">{Object.keys(allocationData.bySector).length}</p>
        </div>
      </div>

      {/* Allocation by Type */}
      <div className="mb-6">
        <p className="text-[#6b7280] text-sm mb-3">By Asset Type</p>
        <div className="space-y-3">
          {Object.entries(allocationData.byType).map(([type, value]) => (
            <div key={type} className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: typeColors[type] || "#6b7280" }} />
              <span className="text-white font-medium capitalize flex-1">{type}</span>
              <span className="text-white">{formatCurrency(value)}</span>
              <span className="text-[#6b7280] text-sm">
                {((value / allocationData.totalValue) * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Allocation by Sector */}
      <div>
        <p className="text-[#6b7280] text-sm mb-3">By Sector</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {Object.entries(allocationData.bySector)
            .sort(([, a], [, b]) => b - a)
            .map(([sector, value]) => (
              <div key={sector} className="bg-[#12121a] rounded-lg p-3 border border-[#2a2a3a]">
                <p className="text-white font-medium text-sm">{sector}</p>
                <p className="text-[#6b7280] text-xs">{formatCurrency(value)}</p>
                <div className="mt-2 h-1.5 bg-[#1f1f2e] rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full"
                    style={{ 
                      width: `${(value / allocationData.totalValue) * 100}%`,
                      backgroundColor: SECTOR_COLORS[sector] || "#6b7280"
                    }}
                  />
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default function CryptoDashboard() {
  const [selectedSymbol, setSelectedSymbol] = useState("NASDAQ:AAPL");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [watchlists, setWatchlists] = useState<Watchlist[]>([DEFAULT_WATCHLIST]);
  const [activeWatchlistId, setActiveWatchlistId] = useState(DEFAULT_WATCHLIST.id);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"dashboard" | "marketIntelligence" | "portfolio" | "riskManagement" | "technicalAnalysis" | "whaleAlerts" | "fearGreed" | "settings" | "watchlists">("dashboard");
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [alertSettings, setAlertSettings] = useState({
    priceAlerts: true,
    volatilityAlerts: true,
    whaleAlerts: true,
    newsAlerts: false,
    sentimentAlerts: false,
    economicEvents: true,
  });
  const [notifications, setNotifications] = useState<{id: string; message: string; type: string; timestamp: Date}[]>([]);
  const [watchlistCounter, setWatchlistCounter] = useState(1);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Get active watchlist
  const activeWatchlist = watchlists.find(wl => wl.id === activeWatchlistId) || watchlists[0];

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Get display data - use crypto data if available, otherwise use stock format
  const getDisplayData = (symbol: string): CryptoData => {
    // Extract base symbol (e.g., "NASDAQ:AAPL" -> "AAPL")
    const baseSymbol = symbol.split(":").pop() || symbol;
    
    // Check if it's a crypto we have data for
    if (mockCryptoData[baseSymbol]) {
      return mockCryptoData[baseSymbol];
    }
    
    // Return default data for stocks
    return {
      id: baseSymbol.toLowerCase(),
      symbol: baseSymbol,
      name: baseSymbol,
      price: 150.00,
      priceChange24h: 1.25,
      marketCap: 250000000000,
      volume24h: 5000000000,
      circulatingSupply: 15000000000,
      allTimeHigh: 200.00,
      allTimeLow: 50.00,
    };
  };

  const cryptoData = getDisplayData(selectedSymbol);

  // Handle watchlist import
  const handleImportWatchlist = (url: string, name: string) => {
    // Extract watchlist ID from URL
    const match = url.match(/watchlists\/(\d+)/);
    const watchlistId = match ? match[1] : `wl-${watchlistCounter}`;
    
    // Create new watchlist with the provided name
    const newWatchlist: Watchlist = {
      id: watchlistId,
      name: name,
      items: DEFAULT_WATCHLIST.items, // In production, this would fetch from TradingView API
    };
    
    setWatchlistCounter(prev => prev + 1);
    setWatchlists(prev => [...prev, newWatchlist]);
    setActiveWatchlistId(watchlistId);
    
    // Add notification
    addNotification(`Watchlist "${name}" imported successfully`, "success");
  };

  // Handle switching watchlists
  const handleSwitchWatchlist = (id: string) => {
    setActiveWatchlistId(id);
    const wl = watchlists.find(w => w.id === id);
    if (wl && wl.items.length > 0) {
      const firstItem = wl.items[0];
      setSelectedSymbol(`${firstItem.exchange}:${firstItem.symbol}`);
    }
  };

  // Add notification
  const addNotification = (message: string, type: string) => {
    const notification = {
      id: Date.now().toString(),
      message,
      type,
      timestamp: new Date(),
    };
    setNotifications(prev => [notification, ...prev].slice(0, 10));
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  };

  // Toggle alert setting
  const toggleAlertSetting = (key: keyof typeof alertSettings) => {
    setAlertSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Define sidebar sections
  const sidebarSections: SidebarNavSection[] = [
    {
      title: "Main",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          ),
        },
        {
          id: "marketIntelligence",
          label: "Market Intelligence",
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          ),
          badge: "NEW",
          badgeColor: "blue",
        },
        {
          id: "portfolio",
          label: "Portfolio",
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          ),
        },
        {
          id: "riskManagement",
          label: "Risk Management",
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          ),
        },
      ],
    },
    {
      title: "Market Data",
      items: [
        {
          id: "technicalAnalysis",
          label: "Technical Analysis",
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          ),
        },
        {
          id: "whaleAlerts",
          label: "Whale Alerts",
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          ),
          badge: "5",
          badgeColor: "red",
        },
        {
          id: "fearGreed",
          label: "Fear & Greed",
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ),
        },
      ],
    },
    {
      title: "Settings",
      items: [
        {
          id: "settings",
          label: "Settings",
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          ),
        },
        {
          id: "watchlists",
          label: "Watchlists",
          icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          ),
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white bg-grid">
      {/* Import Modal */}
      <ImportWatchlistModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportWatchlist}
      />

      {/* Notifications Panel */}
      {notifications.length > 0 && (
        <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`glass-card rounded-lg p-3 border animate-slide-in ${
                notification.type === "success" ? "border-[#10b981]" :
                notification.type === "warning" ? "border-[#f59e0b]" :
                "border-[#3b82f6]"
              }`}
            >
              <div className="flex items-start gap-2">
                <span className={`text-sm ${
                  notification.type === "success" ? "text-[#10b981]" :
                  notification.type === "warning" ? "text-[#f59e0b]" :
                  "text-[#3b82f6]"
                }`}>
                  {notification.type === "success" ? "✓" : notification.type === "warning" ? "⚠" : "ℹ"}
                </span>
                <p className="text-white text-sm">{notification.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <GlassSidebar
          sections={sidebarSections}
          activeItem={activeTab}
          onItemClick={(id) => {
            const validTabs: Array<"dashboard" | "marketIntelligence" | "portfolio" | "riskManagement"> = ["dashboard", "marketIntelligence", "portfolio", "riskManagement"];
            if (validTabs.includes(id as any)) {
              setActiveTab(id as any);
            }
          }}
          collapsed={false}
          onCollapse={(collapsed) => console.log('Sidebar collapsed:', collapsed)}
          isMobileOpen={isMobileSidebarOpen}
          onMobileClose={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto min-w-0">
          {/* Header */}
          <header className="sticky top-0 z-40 bg-[var(--surface)] backdrop-blur-xl border-b border-[var(--border)]">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex justify-between items-center gap-4">
                {/* Mobile menu button */}
                <button
                  onClick={() => setIsMobileSidebarOpen(true)}
                  className="lg:hidden p-2 -ml-2 tap-target"
                  aria-label="Open menu"
                >
                  <svg className="w-6 h-6 text-[var(--text-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                
                <div className="min-w-0 flex-1">
                  <h1 className="text-xl sm:text-2xl font-bold gradient-text tracking-tight truncate">
                    {activeTab === "dashboard" && "Trading Dashboard"}
                    {activeTab === "marketIntelligence" && "Market Intelligence"}
                    {activeTab === "portfolio" && "Portfolio"}
                    {activeTab === "riskManagement" && "Risk Management"}
                    {activeTab === "technicalAnalysis" && "Technical Analysis"}
                    {activeTab === "whaleAlerts" && "Whale Alerts"}
                    {activeTab === "fearGreed" && "Fear & Greed Index"}
                    {activeTab === "settings" && "Settings"}
                    {activeTab === "watchlists" && "Watchlists"}
                  </h1>
                  <p className="text-[var(--text-muted)] text-sm">
                    {activeTab === "dashboard" && "Real-time market tracking & analysis"}
                    {activeTab === "marketIntelligence" && "Economic events, sentiment analysis, and market alerts"}
                    {activeTab === "portfolio" && "Manage your connected accounts and holdings"}
                    {activeTab === "riskManagement" && "Portfolio analytics and risk metrics"}
                    {activeTab === "technicalAnalysis" && "Advanced technical analysis tools"}
                    {activeTab === "whaleAlerts" && "Track large cryptocurrency movements"}
                    {activeTab === "fearGreed" && "Market sentiment and fear & greed index"}
                    {activeTab === "settings" && "Configure your trading preferences"}
                    {activeTab === "watchlists" && "Manage your symbol watchlists"}
                  </p>
                </div>
                
                <div className="flex items-center gap-4">
                  {/* Theme Toggle */}
                  <ThemeToggle />
                  
                  {/* Settings Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                      className="p-2 bg-[var(--surface)] border border-[var(--border)] rounded-lg hover:bg-[var(--surface-hover)] transition-all tap-target"
                    >
                      <svg className="w-5 h-5 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </button>

                    {showSettingsMenu && (
                      <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 card rounded-xl p-4 border border-[var(--border)] z-50 max-h-[80vh] overflow-y-auto">
                        <h3 className="text-[var(--text-primary)] font-semibold mb-3 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                          </svg>
                          Alert Settings
                        </h3>
                        <p className="text-[var(--text-muted)] text-xs mb-4">Configure which alerts trigger in-app notifications</p>
                        
                        <div className="space-y-3">
                          <label className="flex items-center justify-between cursor-pointer">
                            <span className="text-[var(--text-primary)] text-sm">Price Alerts</span>
                            <button
                              onClick={() => toggleAlertSetting("priceAlerts")}
                              className={`w-10 h-5 rounded-full transition-all relative ${
                                alertSettings.priceAlerts ? "bg-[var(--accent-blue)]" : "bg-[var(--border)]"
                              }`}
                            >
                              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${
                                alertSettings.priceAlerts ? "left-5" : "left-0.5"
                              }`} />
                            </button>
                          </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-[var(--text-primary)] text-sm">Volatility Alerts</span>
                        <button
                          onClick={() => toggleAlertSetting("volatilityAlerts")}
                          className={`w-10 h-5 rounded-full transition-all relative ${
                            alertSettings.volatilityAlerts ? "bg-[var(--accent-blue)]" : "bg-[var(--border)]"
                          }`}
                        >
                          <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${
                            alertSettings.volatilityAlerts ? "left-5" : "left-0.5"
                          }`} />
                        </button>
                      </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-[var(--text-primary)] text-sm">Whale Alerts</span>
                        <button
                          onClick={() => toggleAlertSetting("whaleAlerts")}
                          className={`w-10 h-5 rounded-full transition-all relative ${
                            alertSettings.whaleAlerts ? "bg-[var(--accent-blue)]" : "bg-[var(--border)]"
                          }`}
                        >
                          <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${
                            alertSettings.whaleAlerts ? "left-5" : "left-0.5"
                          }`} />
                        </button>
                      </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-[var(--text-primary)] text-sm">News Alerts</span>
                        <button
                          onClick={() => toggleAlertSetting("newsAlerts")}
                          className={`w-10 h-5 rounded-full transition-all relative ${
                            alertSettings.newsAlerts ? "bg-[var(--accent-blue)]" : "bg-[var(--border)]"
                          }`}
                        >
                          <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${
                            alertSettings.newsAlerts ? "left-5" : "left-0.5"
                          }`} />
                        </button>
                      </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-[var(--text-primary)] text-sm">Sentiment Alerts</span>
                        <button
                          onClick={() => toggleAlertSetting("sentimentAlerts")}
                          className={`w-10 h-5 rounded-full transition-all relative ${
                            alertSettings.sentimentAlerts ? "bg-[var(--accent-blue)]" : "bg-[var(--border)]"
                          }`}
                        >
                          <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${
                            alertSettings.sentimentAlerts ? "left-5" : "left-0.5"
                          }`} />
                        </button>
                      </label>
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-[var(--text-primary)] text-sm">Economic Events</span>
                        <button
                          onClick={() => toggleAlertSetting("economicEvents")}
                          className={`w-10 h-5 rounded-full transition-all relative ${
                            alertSettings.economicEvents ? "bg-[var(--accent-blue)]" : "bg-[var(--border)]"
                          }`}
                        >
                          <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${
                            alertSettings.economicEvents ? "left-5" : "left-0.5"
                          }`} />
                        </button>
                      </label>
                    </div>
                  </div>
                )}
              </div>
              
                  <div className="text-right px-4 py-2 card rounded-lg">
                    <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider">Selected Symbol</p>
                    <p className="text-[var(--text-primary)] text-sm font-mono-nums font-medium">
                      {selectedSymbol}
                    </p>
                  </div>
                  <div className="text-right px-4 py-2 card rounded-lg">
                    <p className="text-[var(--text-muted)] text-xs uppercase tracking-wider">Last Updated</p>
                    <p className="text-[var(--text-primary)] text-sm font-mono-nums font-medium">
                      {currentTime.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "dashboard" ? (
          <>
            {/* Price Info */}
            <div className="mb-6">
              <PriceInfo data={cryptoData} symbol={selectedSymbol} />
            </div>

            {/* Chart Section with Watchlist */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
              {/* Chart - takes up 3 columns */}
              <div className="lg:col-span-3">
                <TradingViewChart symbol={selectedSymbol} />
              </div>
              
              {/* Watchlist - takes up 1 column, always visible */}
              <div className="lg:col-span-1 h-[500px]">
                <WatchlistTickerList
                  watchlists={watchlists}
                  activeWatchlistId={activeWatchlistId}
                  watchlist={activeWatchlist}
                  selectedSymbol={selectedSymbol}
                  onSelectSymbol={setSelectedSymbol}
                  onImportClick={() => setIsImportModalOpen(true)}
                  onSwitchWatchlist={handleSwitchWatchlist}
                />
              </div>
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

            {/* New Features Section - News, Sentiment, Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Crypto News Feed */}
              <CryptoNewsFeed />
              
              {/* Social Sentiment Analysis */}
              <SocialSentiment />
              
              {/* Price & Volatility Alerts */}
              <PriceVolatilityAlerts />
            </div>
          </>
        ) : activeTab === "marketIntelligence" ? (
          <>
            {/* Market Intelligence Tab Content */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Market Intelligence</h2>
              <p className="text-[#6b7280]">Economic events, sentiment analysis, and market alerts</p>
            </div>

            {/* Two Column Layout - Economic Calendar & Sentiment Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <EconomicCalendar />
              <SentimentAnalysis symbol={selectedSymbol} />
            </div>

            {/* Additional Market Data */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-card rounded-xl p-5 card-lift">
                <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-2">Data Latency</h4>
                <p className="text-xl font-bold text-white">45ms</p>
                <p className="text-[#10b981] text-sm">Real-time streaming</p>
              </div>
              <div className="glass-card rounded-xl p-5 card-lift">
                <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-2">Active Sources</h4>
                <p className="text-xl font-bold text-white">6</p>
                <p className="text-[#6b7280] text-sm">News, Twitter, Reddit, Telegram, Discord, YouTube</p>
              </div>
              <div className="glass-card rounded-xl p-5 card-lift">
                <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-2">Upcoming Events</h4>
                <p className="text-xl font-bold text-white">9</p>
                <p className="text-[#f59e0b] text-sm">3 high impact events</p>
              </div>
            </div>
          </>
        ) : activeTab === "riskManagement" ? (
          <>
            {/* Risk Management Tab Content */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Risk Management</h2>
              <p className="text-[#6b7280]">Portfolio analytics, risk metrics, and performance tracking</p>
            </div>

            {/* Portfolio Value Section */}
            <div className="mb-6">
              <PortfolioValueSection assets={mockPortfolioAssets} transactions={mockTransactions} />
            </div>

            {/* Trading Statistics Section */}
            <div className="mb-6">
              <TradingStatisticsSection transactions={mockTransactions} />
            </div>

            {/* Drawdown Analysis Section */}
            <div className="mb-6">
              <DrawdownAnalysisSection assets={mockPortfolioAssets} transactions={mockTransactions} />
            </div>

            {/* Risk Adjusted Performance Section */}
            <div className="mb-6">
              <RiskAdjustedPerformanceSection assets={mockPortfolioAssets} transactions={mockTransactions} />
            </div>

            {/* Asset Allocation Section */}
            <div className="mb-6">
              <AssetAllocationRiskSection assets={mockPortfolioAssets} />
            </div>
          </>
        ) : (
          <>
            {/* Portfolio Tab Content */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Portfolio</h2>
              <p className="text-[#6b7280]">Manage your connected accounts, view holdings, and generate reports</p>
            </div>

            {/* Portfolio Connections */}
            <div className="mb-6">
              <PortfolioConnections />
            </div>

            {/* Asset Allocation Overview */}
            <div className="mb-6">
              <AssetAllocationOverview assets={mockPortfolioAssets} />
            </div>

            {/* Sector Allocation Ring Chart */}
            <div className="mb-6">
              <SectorAllocationChart assets={mockPortfolioAssets} />
            </div>

            {/* P&L Performance Metrics */}
            <div className="mb-6">
              <PnLPerformanceMetrics assets={mockPortfolioAssets} />
            </div>

            {/* Transaction History */}
            <div className="mb-6">
              <TransactionHistoryLog transactions={mockTransactions} />
            </div>

            {/* Transaction Export Section */}
            <div className="mb-6">
              <TransactionExportSection transactions={mockTransactions} />
            </div>

            {/* Fiscal Report Section */}
            <div className="mb-6">
              <FiscalReportSection assets={mockPortfolioAssets} transactions={mockTransactions} />
            </div>
          </>
        )}
      </div>

          {/* Footer */}
          <footer className="glass-card border-t border-[#2a2a3a] mt-12">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <p className="text-[#6b7280] text-sm">
                  Data provided for demonstration purposes. Not financial advice.
                </p>
                <div className="flex items-center gap-2 text-[#4b5563] text-sm">
                  <span className="w-2 h-2 bg-[#10b981] rounded-full live-pulse" />
                  Live
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
