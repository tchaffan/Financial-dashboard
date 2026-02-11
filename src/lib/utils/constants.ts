/**
 * Application Constants
 */

// App Info
export const APP_NAME = "Trading Platform";
export const APP_VERSION = "1.0.0";
export const APP_DESCRIPTION = "Comprehensive cryptocurrency trading platform";

// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.example.com";
export const API_TIMEOUT = 30000; // 30 seconds
export const API_RETRY_ATTEMPTS = 3;
export const API_RETRY_DELAY = 1000; // 1 second

// WebSocket Configuration
export const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || "wss://ws.example.com";
export const WS_RECONNECT_INTERVAL = 5000; // 5 seconds
export const WS_MAX_RECONNECT_ATTEMPTS = 10;
export const WS_PING_INTERVAL = 30000; // 30 seconds
export const WS_PONG_TIMEOUT = 10000; // 10 seconds

// Timeframes
export const TIMEFRAMES = [
  { value: "1m", label: "1 Minute", seconds: 60 },
  { value: "5m", label: "5 Minutes", seconds: 300 },
  { value: "15m", label: "15 Minutes", seconds: 900 },
  { value: "30m", label: "30 Minutes", seconds: 1800 },
  { value: "1h", label: "1 Hour", seconds: 3600 },
  { value: "4h", label: "4 Hours", seconds: 14400 },
  { value: "1d", label: "1 Day", seconds: 86400 },
  { value: "1w", label: "1 Week", seconds: 604800 },
  { value: "1M", label: "1 Month", seconds: 2592000 },
] as const;

export type Timeframe = typeof TIMEFRAMES[number]["value"];

// Order Types
export const ORDER_TYPES = [
  { value: "market", label: "Market" },
  { value: "limit", label: "Limit" },
  { value: "stop-limit", label: "Stop Limit" },
  { value: "stop-market", label: "Stop Market" },
  { value: "oco", label: "OCO" },
] as const;

export type OrderType = typeof ORDER_TYPES[number]["value"];

// Order Sides
export const ORDER_SIDES = [
  { value: "buy", label: "Buy" },
  { value: "sell", label: "Sell" },
] as const;

export type OrderSide = typeof ORDER_SIDES[number]["value"];

// Order Statuses
export const ORDER_STATUSES = [
  { value: "open", label: "Open" },
  { value: "filled", label: "Filled" },
  { value: "partially_filled", label: "Partially Filled" },
  { value: "cancelled", label: "Cancelled" },
  { value: "rejected", label: "Rejected" },
  { value: "expired", label: "Expired" },
] as const;

export type OrderStatus = typeof ORDER_STATUSES[number]["value"];

// Trade Directions
export const TRADE_DIRECTIONS = [
  { value: "long", label: "Long" },
  { value: "short", label: "Short" },
] as const;

export type TradeDirection = typeof TRADE_DIRECTIONS[number]["value"];

// Risk Levels
export const RISK_LEVELS = [
  { value: "low", label: "Low", color: "green" },
  { value: "medium", label: "Medium", color: "yellow" },
  { value: "high", label: "High", color: "red" },
] as const;

export type RiskLevel = typeof RISK_LEVELS[number]["value"];

// Market Conditions
export const MARKET_CONDITIONS = [
  { value: "trending_up", label: "Trending Up" },
  { value: "trending_down", label: "Trending Down" },
  { value: "ranging", label: "Ranging" },
  { value: "volatile", label: "Volatile" },
  { value: "low_volatility", label: "Low Volatility" },
] as const;

export type MarketCondition = typeof MARKET_CONDITIONS[number]["value"];

// Sentiment Levels
export const SENTIMENT_LEVELS = [
  { value: "extreme_bearish", label: "Extreme Fear", min: 0, max: 25, color: "red" },
  { value: "bearish", label: "Fear", min: 25, max: 45, color: "orange" },
  { value: "neutral", label: "Neutral", min: 45, max: 55, color: "gray" },
  { value: "bullish", label: "Greed", min: 55, max: 75, color: "green" },
  { value: "extreme_bullish", label: "Extreme Greed", min: 75, max: 100, color: "darkgreen" },
] as const;

export type SentimentLevel = typeof SENTIMENT_LEVELS[number]["value"];

// Popular Cryptocurrencies
export const POPULAR_TOKENS = [
  { symbol: "BTC", name: "Bitcoin", id: "bitcoin" },
  { symbol: "ETH", name: "Ethereum", id: "ethereum" },
  { symbol: "BNB", name: "BNB", id: "binancecoin" },
  { symbol: "SOL", name: "Solana", id: "solana" },
  { symbol: "XRP", name: "XRP", id: "ripple" },
  { symbol: "ADA", name: "Cardano", id: "cardano" },
  { symbol: "DOGE", name: "Dogecoin", id: "dogecoin" },
  { symbol: "DOT", name: "Polkadot", id: "polkadot" },
  { symbol: "MATIC", name: "Polygon", id: "matic-network" },
  { symbol: "AVAX", name: "Avalanche", id: "avalanche-2" },
] as const;

export type TokenSymbol = typeof POPULAR_TOKENS[number]["symbol"];

// Technical Indicators
export const TECHNICAL_INDICATORS = [
  { value: "sma", label: "SMA", description: "Simple Moving Average" },
  { value: "ema", label: "EMA", description: "Exponential Moving Average" },
  { value: "rsi", label: "RSI", description: "Relative Strength Index" },
  { value: "macd", label: "MACD", description: "Moving Average Convergence Divergence" },
  { value: "bollinger", label: "Bollinger Bands", description: "Bollinger Bands" },
  { value: "stochastic", label: "Stochastic", description: "Stochastic Oscillator" },
  { value: "vwap", label: "VWAP", description: "Volume Weighted Average Price" },
  { value: "atr", label: "ATR", description: "Average True Range" },
] as const;

export type TechnicalIndicator = typeof TECHNICAL_INDICATORS[number]["value"];

// Chart Types
export const CHART_TYPES = [
  { value: "line", label: "Line" },
  { value: "candlestick", label: "Candlestick" },
  { value: "bar", label: "Bar" },
  { value: "area", label: "Area" },
] as const;

export type ChartType = typeof CHART_TYPES[number]["value"];

// Drawing Tools
export const DRAWING_TOOLS = [
  { value: "trendline", label: "Trendline", icon: "📏" },
  { value: "horizontal", label: "Horizontal Line", icon: "➖" },
  { value: "vertical", label: "Vertical Line", icon: "│" },
  { value: "rectangle", label: "Rectangle", icon: "⬜" },
  { value: "fibonacci", label: "Fibonacci", icon: "📊" },
  { value: "pitchfork", label: "Pitchfork", icon: "🔱" },
  { value: "gann", label: "Gann", icon: "📐" },
  { value: "elliott", label: "Elliott Wave", icon: "🌊" },
  { value: "text", label: "Text", icon: "📝" },
  { value: "arrow", label: "Arrow", icon: "➡️" },
  { value: "brush", label: "Brush", icon: "🖌️" },
  { value: "eraser", label: "Eraser", icon: "🧹" },
  { value: "measure", label: "Measure", icon: "📏" },
  { value: "crosshair", label: "Crosshair", icon: "✚" },
  { value: "zoom", label: "Zoom", icon: "🔍" },
  { value: "pan", label: "Pan", icon: "✋" },
] as const;

export type DrawingTool = typeof DRAWING_TOOLS[number]["value"];

// Alert Types
export const ALERT_TYPES = [
  { value: "price", label: "Price Alert" },
  { value: "volume", label: "Volume Alert" },
  { value: "indicator", label: "Indicator Alert" },
  { value: "whale", label: "Whale Alert" },
  { value: "news", label: "News Alert" },
  { value: "economic", label: "Economic Event" },
] as const;

export type AlertType = typeof ALERT_TYPES[number]["value"];

// Alert Conditions
export const ALERT_CONDITIONS = [
  { value: "above", label: "Above" },
  { value: "below", label: "Below" },
  { value: "crosses_above", label: "Crosses Above" },
  { value: "crosses_below", label: "Crosses Below" },
  { value: "change_percent", label: "Change %" },
] as const;

export type AlertCondition = typeof ALERT_CONDITIONS[number]["value"];

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Date Ranges
export const DATE_RANGES = [
  { value: "1h", label: "1 Hour", hours: 1 },
  { value: "24h", label: "24 Hours", hours: 24 },
  { value: "7d", label: "7 Days", days: 7 },
  { value: "30d", label: "30 Days", days: 30 },
  { value: "90d", label: "90 Days", days: 90 },
  { value: "1y", label: "1 Year", days: 365 },
  { value: "all", label: "All Time" },
] as const;

export type DateRange = typeof DATE_RANGES[number]["value"];

// Currency
export const SUPPORTED_CURRENCIES = ["USD", "EUR", "GBP", "JPY"] as const;
export type Currency = typeof SUPPORTED_CURRENCIES[number];
export const DEFAULT_CURRENCY: Currency = "USD";

// Number Formatting
export const PRICE_DECIMALS = {
  crypto: 8,
  forex: 5,
  stock: 2,
} as const;

export const VOLUME_DECIMALS = 2;
export const PERCENTAGE_DECIMALS = 2;

// Risk Management
export const DEFAULT_RISK_PERCENTAGE = 2; // 2% of account balance
export const MAX_RISK_PERCENTAGE = 5; // 5% of account balance
export const DEFAULT_STOP_LOSS_PERCENTAGE = 2; // 2%
export const DEFAULT_TAKE_PROFIT_PERCENTAGE = 4; // 4%

// Performance Metrics
export const BENCHMARK_RETURN = 10; // 10% annual return
export const RISK_FREE_RATE = 2; // 2% annual risk-free rate

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_REAL_API: process.env.NEXT_PUBLIC_ENABLE_REAL_API === "true",
  ENABLE_WEBSOCKET: process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET === "true",
  ENABLE_TRADING: process.env.NEXT_PUBLIC_ENABLE_TRADING === "true",
  ENABLE_BACKTESTING: process.env.NEXT_PUBLIC_ENABLE_BACKTESTING === "true",
  ENABLE_NOTIFICATIONS: process.env.NEXT_PUBLIC_ENABLE_NOTIFICATIONS === "true",
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  THEME: "trading_platform_theme",
  LANGUAGE: "trading_platform_language",
  USER_PREFERENCES: "trading_platform_preferences",
  WATCHLIST: "trading_platform_watchlist",
  RECENT_TOKENS: "trading_platform_recent_tokens",
  ALERTS: "trading_platform_alerts",
  DRAWINGS: "trading_platform_drawings",
  INDICATORS: "trading_platform_indicators",
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: "Network error. Please check your connection.",
  API_ERROR: "An error occurred while fetching data.",
  VALIDATION_ERROR: "Invalid input. Please check your values.",
  AUTH_ERROR: "Authentication failed. Please log in again.",
  PERMISSION_ERROR: "You don't have permission to perform this action.",
  RATE_LIMIT_ERROR: "Too many requests. Please try again later.",
  UNKNOWN_ERROR: "An unexpected error occurred.",
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  ORDER_PLACED: "Order placed successfully.",
  ORDER_CANCELLED: "Order cancelled successfully.",
  ALERT_CREATED: "Alert created successfully.",
  ALERT_DELETED: "Alert deleted successfully.",
  SETTINGS_SAVED: "Settings saved successfully.",
} as const;

// Loading States
export const LOADING_MESSAGES = {
  FETCHING_DATA: "Fetching data...",
  PLACING_ORDER: "Placing order...",
  CANCELLING_ORDER: "Cancelling order...",
  SAVING_SETTINGS: "Saving settings...",
  CONNECTING: "Connecting...",
} as const;

// Chart Colors
export const CHART_COLORS = {
  bullish: "#22c55e",
  bearish: "#ef4444",
  neutral: "#6b7280",
  volume: "#3b82f6",
  grid: "#374151",
  text: "#9ca3af",
} as const;

// Theme Colors
export const THEME_COLORS = {
  primary: "#3b82f6",
  secondary: "#8b5cf6",
  success: "#22c55e",
  warning: "#f59e0b",
  danger: "#ef4444",
  info: "#06b6d4",
} as const;

// Animation Durations
export const ANIMATION_DURATIONS = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

// Breakpoints
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

// Z-Index Layers
export const Z_INDEX = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
} as const;
