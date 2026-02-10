// Types for Market Intelligence features

// Real-time Price Streaming
export interface PriceStreamData {
  symbol: string;
  price: number;
  bid: number;
  ask: number;
  bidAskSpread: number;
  spreadPercent: number;
  volume24h: number;
  priceChange24h: number;
  priceChangePercent24h: number;
  high24h: number;
  low24h: number;
  open24h: number;
  previousClose: number;
  lastUpdate: Date;
  latency: number; // ms
  subscribers: number;
  volatilityIndex: number;
  timestamp: Date;
}

export interface BidAskSpread {
  bid: number;
  ask: number;
  spread: number;
  spreadPercent: number;
  bidDepth: number;
  askDepth: number;
}

export interface VolatilityMetrics {
  current: number;
  average: number;
  high: number;
  low: number;
  percentile: number;
  trend: "increasing" | "decreasing" | "stable";
}

export interface PriceLevel {
  price: number;
  volume: number;
  type: "bid" | "ask";
}

export interface OrderBookSnapshot {
  symbol: string;
  bids: PriceLevel[];
  asks: PriceLevel[];
  timestamp: Date;
}

// Economic Calendar
export interface EconomicEvent {
  id: string;
  title: string;
  country: string;
  currency: string;
  impact: "high" | "medium" | "low";
  datetime: Date;
  actual?: string;
  forecast?: string;
  previous?: string;
  period?: string;
  unit?: string;
  source?: string;
  description?: string;
}

export interface EventImpact {
  level: "high" | "medium" | "low";
  color: string;
  label: string;
  expectedVolatility: number; // percentage
}

export interface EventAlert {
  id: string;
  eventId: string;
  type: "reminder" | "impact" | "result";
  condition: string;
  isActive: boolean;
  createdAt: Date;
  triggeredAt?: Date;
}

export interface HistoricalVolatilityOverlay {
  date: Date;
  volatility: number;
  eventImpact?: number;
}

export interface EconomicCalendarConfig {
  timezone: string;
  showWeekends: boolean;
  defaultTimeframe: "day" | "week" | "month";
  highlightImpacts: boolean[];
  alertEnabled: boolean;
}

// Sentiment Analysis
export interface SentimentScore {
  overall: number; // 0-100
  bullish: number; // 0-100
  bearish: number; // 0-100
  neutral: number; // 0-100
  confidence: number; // 0-100
  trend: "bullish" | "bearish" | "neutral";
  trendStrength: number; // 0-100
  lastUpdated: Date;
}

export interface SentimentSource {
  platform: string;
  sentiment: number;
  volume: number;
  trend: "up" | "down" | "flat";
  mentionCount: number;
  postCount: number;
  uniqueAuthors: number;
  topKeywords: string[];
  topHashtags: string[];
  reach: number;
  engagement: number;
  sentimentHistory: SentimentHistoryPoint[];
}

export interface SentimentHistoryPoint {
  timestamp: Date;
  sentiment: number;
  volume: number;
}

export interface NewsAggregation {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: Date;
  sentiment: number; // -1 to 1
  relevance: number; // 0-100
  category: string;
  author?: string;
  readingTime?: number;
}

export interface SentimentAlert {
  id: string;
  type: "threshold" | "trend" | "keyword" | "source";
  condition: string;
  threshold?: number;
  keywords?: string[];
  sources?: string[];
  isActive: boolean;
  createdAt: Date;
  lastTriggered?: Date;
  notificationMethods: ("email" | "push" | "sms")[];
}

export interface SentimentTrend {
  direction: "improving" | "declining" | "stable";
  change24h: number;
  change7d: number;
  change30d: number;
  momentum: number; // 0-100
}

export interface SocialMediaMetrics {
  twitter: SentimentSource;
  reddit: SentimentSource;
  telegram: SentimentSource;
  discord: SentimentSource;
  youtube: SentimentSource;
  news: SentimentSource;
}

export interface SentimentDashboard {
  overallScore: SentimentScore;
  sources: SentimentSource[];
  recentNews: NewsAggregation[];
  trends: SentimentTrend;
  alerts: SentimentAlert[];
}
