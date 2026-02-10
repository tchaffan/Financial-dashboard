# Trading Platform Implementation Plan

## Executive Summary

This document provides a comprehensive implementation plan for extending the existing Next.js 16 crypto dashboard into a full-featured trading platform. The current ~2000-line single-file dashboard will be refactored into a modular, scalable architecture while adding advanced trading features.

---

## Current State Analysis

### Existing Features
- **TradingView Chart Integration**: Interactive charts with pre-loaded indicators (MA, RSI, MACD, Bollinger Bands)
- **Price Information**: Real-time price display, 24h change, market cap, volume, supply
- **Watchlist Management**: 100+ stock/crypto symbols with TradingView import capability
- **ATH/ATL Display**: All-time high/low with distance calculations
- **Whale Alerts**: Mock whale movement tracking
- **Technical Analysis**: Mock indicators for 1D/1W/1M timeframes
- **Market Overview**: Top gainers/losers display
- **Fear & Greed Index**: Market sentiment gauge
- **News Feed**: Aggregated crypto news with sentiment
- **Social Sentiment**: Multi-platform sentiment analysis
- **Portfolio Tab**: Asset allocation, P&L metrics, transaction history
- **Price Alerts**: Configurable price and volatility alerts

### Current Architecture Issues
1. **Single File Bloat**: All components in one 2000+ line file
2. **No State Management**: Local state only, no global state solution
3. **Mock Data Only**: No real API integrations
4. **Limited Type Safety**: Some types defined but not comprehensive
5. **No Testing Infrastructure**: No test files or testing strategy
6. **No Error Boundaries**: Missing error handling patterns

---

## Technical Architecture

### Directory Structure

```
src/
├── app/
│   ├── layout.tsx                 # Root layout with providers
│   ├── page.tsx                   # Main dashboard page (refactored)
│   ├── globals.css                # Global styles + CSS variables
│   ├── error.tsx                  # Error boundary
│   └── loading.tsx                # Loading states
├── components/
│   ├── ui/                        # Reusable UI primitives
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   ├── Tabs.tsx
│   │   ├── Tooltip.tsx
│   │   └── Skeleton.tsx
│   ├── layout/                    # Layout components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Footer.tsx
│   │   └── GridLayout.tsx
│   ├── charts/                    # Chart-related components
│   │   ├── TradingViewWidget.tsx
│   │   ├── PriceChart.tsx
│   │   ├── VolumeChart.tsx
│   │   ├── TechnicalIndicator.tsx
│   │   └── DrawingToolbar.tsx
│   ├── trading/                   # Trading-specific components
│   │   ├── OrderEntry.tsx
│   │   ├── OrderBook.tsx
│   │   ├── PositionPanel.tsx
│   │   ├── StopLossCalculator.tsx
│   │   ├── RiskMonitor.tsx
│   │   └── ExposureChart.tsx
│   ├── market/                    # Market data components
│   │   ├── PriceTicker.tsx
│   │   ├── MarketOverview.tsx
│   │   ├── WhaleAlerts.tsx
│   │   ├── EconomicCalendar.tsx
│   │   ├── FearGreedIndex.tsx
│   │   └── MarketDepth.tsx
│   ├── analysis/                  # Analysis components
│   │   ├── TechnicalAnalysis.tsx
│   │   ├── SentimentAnalysis.tsx
│   │   ├── MultiTimeframe.tsx
│   │   ├── IndicatorBuilder.tsx
│   │   └── DivergenceDetector.tsx
│   ├── portfolio/                 # Portfolio components
│   │   ├── AssetAllocation.tsx
│   │   ├── PnLMetrics.tsx
│   │   ├── TransactionHistory.tsx
│   │   ├── TradeJournal.tsx
│   │   └── AttributionAnalysis.tsx
│   └── alerts/                    # Alert components
│       ├── PriceAlerts.tsx
│       ├── AlertManager.tsx
│       └── NotificationCenter.tsx
├── hooks/                         # Custom React hooks
│   ├── useWebSocket.ts
│   ├── usePriceStream.ts
│   ├── useTradingView.ts
│   ├── useIndicators.ts
│   ├── useRiskCalculator.ts
│   ├── usePortfolio.ts
│   └── useLocalStorage.ts
├── lib/                           # Utilities and helpers
│   ├── utils.ts
│   ├── formatters.ts
│   ├── calculations.ts
│   ├── validators.ts
│   └── constants.ts
├── types/                         # TypeScript type definitions
│   ├── index.ts                   # Main exports
│   ├── trading.ts
│   ├── market.ts
│   ├── portfolio.ts
│   ├── analysis.ts
│   └── api.ts
├── store/                         # State management
│   ├── index.ts                   # Store configuration
│   ├── slices/
│   │   ├── marketSlice.ts
│   │   ├── tradingSlice.ts
│   │   ├── portfolioSlice.ts
│   │   ├── alertsSlice.ts
│   │   └── uiSlice.ts
│   └── middleware/
│       ├── websocketMiddleware.ts
│       └── persistenceMiddleware.ts
├── services/                      # API and external services
│   ├── api/
│   │   ├── client.ts
│   │   ├── marketApi.ts
│   │   ├── tradingApi.ts
│   │   └── portfolioApi.ts
│   ├── websocket/
│   │   ├── priceStream.ts
│   │   └── orderStream.ts
│   └── adapters/
│       ├── coingeckoAdapter.ts
│       ├── coinmarketcapAdapter.ts
│       └── whaleAlertAdapter.ts
└── styles/                        # Additional styles
    ├── animations.css
    ├── components.css
    └── utilities.css
```

### State Management Architecture

```mermaid
flowchart TB
    subgraph Store[Zustand Store]
        direction TB
        MS[marketSlice]
        TS[tradingSlice]
        PS[portfolioSlice]
        AS[alertsSlice]
        US[uiSlice]
    end

    subgraph Middleware[Middleware Layer]
        WM[websocketMiddleware]
        PM[persistenceMiddleware]
    end

    subgraph Services[External Services]
        WS[WebSocket Price Stream]
        API[REST API Clients]
        TV[TradingView Widget]
    end

    subgraph Components[React Components]
        CC[Chart Components]
        TC[Trading Components]
        PC[Portfolio Components]
        AC[Alert Components]
    end

    Services --> Middleware
    Middleware --> Store
    Store --> Components
    Components --> Store
```

### Data Flow Architecture

```mermaid
flowchart LR
    subgraph DataSources[Data Sources]
        CG[CoinGecko API]
        CMC[CoinMarketCap API]
        WA[Whale Alert API]
        WS[WebSocket Streams]
    end

    subgraph Adapters[Service Adapters]
        direction TB
        A1[Data Normalization]
        A2[Error Handling]
        A3[Rate Limiting]
    end

    subgraph State[Global State]
        direction TB
        S1[Market Data]
        S2[Trading State]
        S3[Portfolio State]
    end

    subgraph UI[UI Layer]
        direction TB
        U1[Real-time Updates]
        U2[User Interactions]
        U3[Optimistic Updates]
    end

    DataSources --> Adapters
    Adapters --> State
    State --> UI
    UI --> State
```

---

## Component Extraction Strategy

### Phase 1: Foundation Components
Extract reusable UI primitives first to establish the design system.

| Component | Current Location | New Location | Lines |
|-----------|-----------------|--------------|-------|
| Button | Inline in page.tsx | components/ui/Button.tsx | ~50 |
| Card (glass-card) | CSS class | components/ui/Card.tsx | ~30 |
| Input | Inline | components/ui/Input.tsx | ~40 |
| Badge | Inline styles | components/ui/Badge.tsx | ~25 |
| Modal | ImportWatchlistModal base | components/ui/Modal.tsx | ~60 |

### Phase 2: Feature Components
Extract feature-specific components from the monolithic page.

| Component | Current Location | New Location | Complexity |
|-----------|-----------------|--------------|------------|
| TradingViewChart | page.tsx:897-946 | components/charts/TradingViewWidget.tsx | Medium |
| WatchlistTickerList | page.tsx:726-820 | components/market/WatchlistTickerList.tsx | Medium |
| PriceInfo | page.tsx:948-975 | components/market/PriceTicker.tsx | Low |
| ATHInfo | page.tsx:977-1009 | components/market/ATHInfo.tsx | Low |
| WhaleAlerts | page.tsx:1011-1052 | components/market/WhaleAlerts.tsx | Low |
| TechnicalAnalysis | page.tsx:1054-1106 | components/analysis/TechnicalAnalysis.tsx | Medium |
| MarketOverview | page.tsx:1108-1159 | components/market/MarketOverview.tsx | Low |
| FearGreedIndex | page.tsx:1161-1186 | components/market/FearGreedIndex.tsx | Low |
| CryptoNewsFeed | page.tsx:1188-1235 | components/market/NewsFeed.tsx | Low |
| SocialSentiment | page.tsx:1237-1293 | components/analysis/SocialSentiment.tsx | Low |
| PriceVolatilityAlerts | page.tsx:1295-1445 | components/alerts/PriceAlerts.tsx | Medium |
| AssetAllocationOverview | page.tsx:1447-1564 | components/portfolio/AssetAllocation.tsx | Medium |
| PnLPerformanceMetrics | page.tsx:1567-1671 | components/portfolio/PnLMetrics.tsx | Medium |
| TransactionHistoryLog | page.tsx:1674-1770 | components/portfolio/TransactionHistory.tsx | Medium |

### Phase 3: New Trading Components
Create new components for trading platform features.

| Component | Purpose | Location |
|-----------|---------|----------|
| OrderEntry | One-click order execution | components/trading/OrderEntry.tsx |
| OrderBook | Bid/ask display | components/trading/OrderBook.tsx |
| PositionPanel | Open positions monitor | components/trading/PositionPanel.tsx |
| StopLossCalculator | ATR-based stop calculator | components/trading/StopLossCalculator.tsx |
| RiskMonitor | Real-time exposure tracking | components/trading/RiskMonitor.tsx |
| ExposureChart | Portfolio exposure visualization | components/trading/ExposureChart.tsx |
| EconomicCalendar | Event feed with impact scoring | components/market/EconomicCalendar.tsx |
| MarketDepth | Level 2 data display | components/market/MarketDepth.tsx |
| MultiTimeframeOverlay | Higher/lower TF indicators | components/analysis/MultiTimeframe.tsx |
| IndicatorBuilder | Custom indicator creator | components/analysis/IndicatorBuilder.tsx |
| DrawingToolbar | Chart annotation tools | components/charts/DrawingToolbar.tsx |
| TradeJournal | Automated journaling | components/portfolio/TradeJournal.tsx |
| AttributionAnalysis | P&L attribution | components/portfolio/AttributionAnalysis.tsx |
| TradeHistoryViz | Enhanced trade visualization | components/portfolio/TradeHistoryViz.tsx |

---

## TypeScript Interface Definitions

### Core Types

```typescript
// types/index.ts
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TimeFrame = '1m' | '5m' | '15m' | '1h' | '4h' | '1D' | '1W' | '1M';
export type SignalType = 'bullish' | 'bearish' | 'neutral';
export type OrderSide = 'buy' | 'sell';
export type OrderType = 'market' | 'limit' | 'stop' | 'stop_limit' | 'trailing_stop';
export type OrderStatus = 'pending' | 'open' | 'filled' | 'partially_filled' | 'cancelled' | 'rejected';
export type PositionStatus = 'open' | 'closed';
```

### Market Data Types

```typescript
// types/market.ts
export interface PriceData {
  symbol: string;
  price: number;
  bid: number;
  ask: number;
  spread: number;
  spreadPercent: number;
  change24h: number;
  changePercent24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  open24h: number;
  timestamp: number;
}

export interface PriceTick {
  symbol: string;
  price: number;
  size: number;
  side: 'bid' | 'ask';
  timestamp: number;
}

export interface OrderBookLevel {
  price: number;
  size: number;
  total: number;
  count: number;
}

export interface OrderBook {
  symbol: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  lastUpdateId: number;
  timestamp: number;
}

export interface VolatilityMetrics {
  symbol: string;
  atr14: number;           // Average True Range (14 periods)
  atrPercent: number;      // ATR as percentage of price
  bbWidth: number;         // Bollinger Band width
  historicalVolatility: number;
  impliedVolatility?: number;
  timestamp: number;
}

export interface MarketDepth {
  symbol: string;
  levels: number;
  bidDepth: number;        // Total bid volume
  askDepth: number;        // Total ask volume
  depthRatio: number;      // bidDepth / askDepth
  timestamp: number;
}
```

### Trading Types

```typescript
// types/trading.ts
export interface Order {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  status: OrderStatus;
  quantity: number;
  filledQuantity: number;
  remainingQuantity: number;
  price?: number;          // For limit orders
  stopPrice?: number;      // For stop orders
  avgFillPrice?: number;
  totalValue?: number;
  fees: number;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
  timeInForce: 'GTC' | 'IOC' | 'FOK';
  reduceOnly: boolean;
  postOnly: boolean;
}

export interface OrderTemplate {
  id: string;
  name: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price?: number;
  stopPrice?: number;
  timeInForce: 'GTC' | 'IOC' | 'FOK';
}

export interface Position {
  id: string;
  symbol: string;
  side: OrderSide;
  status: PositionStatus;
  quantity: number;
  avgEntryPrice: number;
  currentPrice: number;
  liquidationPrice?: number;
  marginUsed: number;
  leverage: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  realizedPnl: number;
  fees: number;
  funding: number;
  openedAt: Date;
  closedAt?: Date;
  stopLoss?: number;
  takeProfit?: number;
}

export interface StopLossConfig {
  type: 'fixed' | 'atr' | 'volatility' | 'support';
  value: number;           // Fixed price or multiplier
  atrPeriod?: number;      // For ATR-based stops
  atrMultiplier?: number;  // For ATR-based stops
  volatilityPeriod?: number;
  volatilityMultiplier?: number;
  trailing?: boolean;
  trailingDistance?: number;
  activationPrice?: number;
}

export interface RiskMetrics {
  totalExposure: number;
  maxExposure: number;
  exposureByAsset: Record<string, number>;
  exposureByType: Record<string, number>;
  marginUsed: number;
  marginAvailable: number;
  marginRatio: number;
  liquidationRisk: 'low' | 'medium' | 'high' | 'critical';
  var95: number;           // Value at Risk (95% confidence)
  var99: number;           // Value at Risk (99% confidence)
  expectedShortfall: number;
  concentrationRisk: number;
  correlationRisk: number;
}
```

### Analysis Types

```typescript
// types/analysis.ts
export interface TechnicalIndicator {
  id: string;
  name: string;
  type: 'trend' | 'momentum' | 'volatility' | 'volume' | 'custom';
  timeframe: TimeFrame;
  parameters: Record<string, number>;
  value: number | number[];
  signal: SignalType;
  strength: number;        // 0-100 signal strength
  divergence?: 'bullish' | 'bearish' | null;
  timestamp: number;
}

export interface MultiTimeframeAnalysis {
  symbol: string;
  timeframes: Record<TimeFrame, {
    trend: SignalType;
    momentum: SignalType;
    alignment: boolean;
    indicators: TechnicalIndicator[];
  }>;
  overallAlignment: number;  // Percentage of timeframes aligned
  dominantTrend: SignalType;
  timestamp: number;
}

export interface Divergence {
  type: 'bullish' | 'bearish';
  indicator: string;
  priceSwing: { high: number; low: number; timestamp: number };
  indicatorSwing: { high: number; low: number; timestamp: number };
  strength: number;
  confirmed: boolean;
}

export interface CustomIndicator {
  id: string;
  name: string;
  description: string;
  formula: string;
  parameters: IndicatorParameter[];
  code: string;            // JavaScript/TypeScript code
  validated: boolean;
  createdAt: Date;
}

export interface IndicatorParameter {
  name: string;
  type: 'number' | 'boolean' | 'select';
  default: unknown;
  min?: number;
  max?: number;
  options?: string[];
}

export interface ChartAnnotation {
  id: string;
  type: 'line' | 'ray' | 'horizontal' | 'vertical' | 'rectangle' | 'circle' | 'text' | 'fibonacci';
  symbol: string;
  timeframe: TimeFrame;
  points: { x: number; y: number; timestamp: number; price: number }[];
  properties: {
    color?: string;
    lineWidth?: number;
    lineStyle?: 'solid' | 'dashed' | 'dotted';
    fillColor?: string;
    text?: string;
    fontSize?: number;
  };
  createdAt: Date;
}
```

### Economic Calendar Types

```typescript
// types/market.ts (continued)
export interface EconomicEvent {
  id: string;
  title: string;
  country: string;
  currency: string;
  impact: 'low' | 'medium' | 'high';
  category: string;
  actual?: number;
  forecast?: number;
  previous?: number;
  timestamp: Date;
  timezone: string;
  source: string;
  importance: number;      // 1-10 scale
}

export interface EventAlert {
  id: string;
  eventId: string;
  userId: string;
  alertBeforeMinutes: number;
  notifyVia: ('app' | 'email' | 'sms')[];
  triggered: boolean;
}
```

### Sentiment Analysis Types

```typescript
// types/analysis.ts (continued)
export interface SentimentScore {
  platform: string;
  symbol: string;
  score: number;           // -100 to 100
  volume: number;          // Mention count
  trend: 'up' | 'down' | 'flat';
  change24h: number;
  keywords: KeywordData[];
  timestamp: number;
}

export interface KeywordData {
  word: string;
  count: number;
  sentiment: number;
  trending: boolean;
}

export interface AggregatedSentiment {
  symbol: string;
  overallScore: number;
  overallTrend: 'up' | 'down' | 'flat';
  platformBreakdown: SentimentScore[];
  topKeywords: KeywordData[];
  newsSentiment: number;
  socialSentiment: number;
  fearGreedIndex: number;
  timestamp: number;
}
```

### Portfolio & Journal Types

```typescript
// types/portfolio.ts
export interface Trade {
  id: string;
  orderId: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  total: number;
  fees: number;
  pnl?: number;
  pnlPercent?: number;
  executedAt: Date;
  exchange: string;
  strategy?: string;
  tags: string[];
}

export interface TradeJournalEntry {
  id: string;
  tradeId: string;
  entryTrigger: string;
  exitTrigger?: string;
  strategy: string;
  setupQuality: number;    // 1-10 rating
  executionQuality: number;
  emotionalState: 'calm' | 'anxious' | 'excited' | 'frustrated';
  notes: string;
  lessons: string[];
  screenshots: string[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PerformanceMetrics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  maxDrawdownPercent: number;
  recoveryFactor: number;
  expectancy: number;
  rMultiple: number;
  avgTradeDuration: number;
  avgHoldingPeriod: number;
}

export interface AttributionAnalysis {
  period: string;
  totalReturn: number;
  benchmarkReturn: number;
  alpha: number;
  beta: number;
  factorAttribution: FactorAttribution[];
  sectorAttribution: SectorAttribution[];
  assetAttribution: AssetAttribution[];
}

export interface FactorAttribution {
  factor: string;
  exposure: number;
  return: number;
  contribution: number;
}

export interface SectorAttribution {
  sector: string;
  allocation: number;
  return: number;
  contribution: number;
}

export interface AssetAttribution {
  symbol: string;
  allocation: number;
  return: number;
  contribution: number;
}

export interface StrategyAdherence {
  strategyId: string;
  totalTrades: number;
  ruleFollowingTrades: number;
  adherenceScore: number;
  commonViolations: string[];
  improvementSuggestions: string[];
}
```

### Alert Types

```typescript
// types/alerts.ts
export interface Alert {
  id: string;
  type: 'price' | 'volatility' | 'indicator' | 'whale' | 'news' | 'event';
  symbol: string;
  condition: AlertCondition;
  status: 'active' | 'triggered' | 'paused' | 'expired';
  priority: 'low' | 'medium' | 'high';
  notifications: NotificationConfig;
  createdAt: Date;
  expiresAt?: Date;
  triggeredAt?: Date;
  triggerCount: number;
  maxTriggers?: number;
}

export interface AlertCondition {
  type: 'above' | 'below' | 'crosses_above' | 'crosses_below' | 'increases_by' | 'decreases_by' | 'equals';
  targetValue: number;
  currentValue: number;
  indicator?: string;
  timeframe?: TimeFrame;
}

export interface NotificationConfig {
  inApp: boolean;
  email: boolean;
  sms: boolean;
  webhook?: string;
  sound: boolean;
}

export interface AlertHistory {
  id: string;
  alertId: string;
  triggeredAt: Date;
  triggerValue: number;
  acknowledged: boolean;
  acknowledgedAt?: Date;
}
```

---

## State Management Plan

### Zustand Store Structure

```typescript
// store/index.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { createMarketSlice, MarketSlice } from './slices/marketSlice';
import { createTradingSlice, TradingSlice } from './slices/tradingSlice';
import { createPortfolioSlice, PortfolioSlice } from './slices/portfolioSlice';
import { createAlertsSlice, AlertsSlice } from './slices/alertsSlice';
import { createUISlice, UISlice } from './slices/uiSlice';

export type RootState = MarketSlice & TradingSlice & PortfolioSlice & AlertsSlice & UISlice;

export const useStore = create<RootState>()(
  devtools(
    immer(
      persist(
        (...args) => ({
          ...createMarketSlice(...args),
          ...createTradingSlice(...args),
          ...createPortfolioSlice(...args),
          ...createAlertsSlice(...args),
          ...createUISlice(...args),
        }),
        {
          name: 'trading-platform-storage',
          partialize: (state) => ({
            // Only persist these slices
            portfolio: state.portfolio,
            alerts: state.alerts,
            ui: state.ui,
          }),
        }
      )
    ),
    { name: 'TradingPlatform' }
  )
);
```

### Slice Definitions

#### Market Slice
```typescript
// store/slices/marketSlice.ts
export interface MarketSlice {
  // Price data
  prices: Record<string, PriceData>;
  orderBooks: Record<string, OrderBook>;
  volatility: Record<string, VolatilityMetrics>;
  
  // Market overview
  topGainers: string[];
  topLosers: string[];
  fearGreedIndex: number;
  
  // Actions
  updatePrice: (symbol: string, data: Partial<PriceData>) => void;
  updateOrderBook: (symbol: string, data: OrderBook) => void;
  setFearGreedIndex: (value: number) => void;
  subscribeToSymbol: (symbol: string) => void;
  unsubscribeFromSymbol: (symbol: string) => void;
}

export const createMarketSlice: StateCreator<RootState, [], [], MarketSlice> = (set, get) => ({
  prices: {},
  orderBooks: {},
  volatility: {},
  topGainers: [],
  topLosers: [],
  fearGreedIndex: 50,
  
  updatePrice: (symbol, data) => {
    set((state) => {
      state.prices[symbol] = { ...state.prices[symbol], ...data };
    });
  },
  
  updateOrderBook: (symbol, data) => {
    set((state) => {
      state.orderBooks[symbol] = data;
    });
  },
  
  setFearGreedIndex: (value) => {
    set((state) => {
      state.fearGreedIndex = value;
    });
  },
  
  subscribeToSymbol: (symbol) => {
    // WebSocket subscription logic
  },
  
  unsubscribeFromSymbol: (symbol) => {
    // WebSocket unsubscription logic
  },
});
```

#### Trading Slice
```typescript
// store/slices/tradingSlice.ts
export interface TradingSlice {
  // Orders
  orders: Order[];
  orderTemplates: OrderTemplate[];
  
  // Positions
  positions: Position[];
  closedPositions: Position[];
  
  // Risk
  riskMetrics: RiskMetrics;
  
  // UI State
  selectedSymbol: string;
  selectedTimeframe: TimeFrame;
  
  // Actions
  placeOrder: (order: Omit<Order, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  updateOrder: (orderId: string, updates: Partial<Order>) => void;
  closePosition: (positionId: string) => Promise<void>;
  updateStopLoss: (positionId: string, config: StopLossConfig) => void;
  setSelectedSymbol: (symbol: string) => void;
  setSelectedTimeframe: (timeframe: TimeFrame) => void;
}

export const createTradingSlice: StateCreator<RootState, [], [], TradingSlice> = (set, get) => ({
  orders: [],
  orderTemplates: [],
  positions: [],
  closedPositions: [],
  riskMetrics: {
    totalExposure: 0,
    maxExposure: 100000,
    exposureByAsset: {},
    exposureByType: {},
    marginUsed: 0,
    marginAvailable: 100000,
    marginRatio: 0,
    liquidationRisk: 'low',
    var95: 0,
    var99: 0,
    expectedShortfall: 0,
    concentrationRisk: 0,
    correlationRisk: 0,
  },
  selectedSymbol: 'BTCUSDT',
  selectedTimeframe: '1D',
  
  placeOrder: async (order) => {
    // API call to place order
    // Optimistic update
  },
  
  cancelOrder: async (orderId) => {
    // API call to cancel order
  },
  
  updateOrder: (orderId, updates) => {
    set((state) => {
      const order = state.orders.find(o => o.id === orderId);
      if (order) {
        Object.assign(order, updates);
      }
    });
  },
  
  closePosition: async (positionId) => {
    // Close position logic
  },
  
  updateStopLoss: (positionId, config) => {
    set((state) => {
      const position = state.positions.find(p => p.id === positionId);
      if (position) {
        position.stopLoss = config.value;
      }
    });
  },
  
  setSelectedSymbol: (symbol) => {
    set((state) => {
      state.selectedSymbol = symbol;
    });
  },
  
  setSelectedTimeframe: (timeframe) => {
    set((state) => {
      state.selectedTimeframe = timeframe;
    });
  },
});
```

---

## Implementation Priority & Phases

### Phase 1: Foundation (Week 1-2)
**Goal**: Refactor existing code into modular architecture

| Task | Priority | Effort | Dependencies |
|------|----------|--------|--------------|
| Set up Zustand store with slices | High | Medium | None |
| Extract UI primitives (Button, Card, Input, etc.) | High | Low | None |
| Extract existing components from page.tsx | High | High | UI primitives |
| Create type definitions | High | Medium | None |
| Set up API client structure | High | Medium | Types |
| Create custom hooks (useWebSocket, usePriceStream) | High | Medium | Store |
| Add error boundaries | Medium | Low | None |
| Add loading states | Medium | Low | None |

**Deliverable**: Refactored codebase with clean component structure, all existing features working

### Phase 2: Real-time Data (Week 3-4)
**Goal**: Implement WebSocket price streaming and order book

| Task | Priority | Effort | Dependencies |
|------|----------|--------|--------------|
| Implement WebSocket price stream service | High | High | Store |
| Add bid-ask spread display | High | Low | Price stream |
| Implement volatility indicators (ATR, BB Width) | High | Medium | Price data |
| Create order book component | High | High | Price stream |
| Add market depth visualization | Medium | Medium | Order book |
| Implement price tick history | Medium | Medium | Price stream |
| Add connection status indicator | Medium | Low | WebSocket |

**Deliverable**: Real-time price updates, order book display, volatility metrics

### Phase 3: Trading Features (Week 5-6)
**Goal**: Add order entry and position management

| Task | Priority | Effort | Dependencies |
|------|----------|--------|--------------|
| Create order entry component | High | High | Store |
| Implement order templates | High | Medium | Order entry |
| Add position panel | High | Medium | Store |
| Create stop-loss calculator (ATR-based) | High | Medium | Volatility |
| Implement trailing stops | Medium | High | Stop-loss |
| Add one-click order execution | High | Medium | Order entry |
| Create order confirmation flow | Medium | Low | Order entry |
| Add order history view | Medium | Low | Orders |

**Deliverable**: Working order entry, position management, stop-loss calculator

### Phase 4: Risk Management (Week 7)
**Goal**: Implement comprehensive risk monitoring

| Task | Priority | Effort | Dependencies |
|------|----------|--------|--------------|
| Create exposure monitoring dashboard | High | High | Positions |
| Implement VaR calculations | High | High | Positions, prices |
| Add concentration analysis | High | Medium | Exposure |
| Create risk alerts | High | Medium | Risk metrics |
| Add margin monitoring | Medium | Medium | Positions |
| Implement liquidation risk warnings | Medium | Medium | Margin |
| Create risk report export | Low | Low | All risk features |

**Deliverable**: Risk dashboard with exposure, VaR, and concentration metrics

### Phase 5: Market Intelligence (Week 8-9)
**Goal**: Add economic calendar and enhanced sentiment

| Task | Priority | Effort | Dependencies |
|------|----------|--------|--------------|
| Integrate economic calendar API | High | Medium | API client |
| Create event feed component | High | Medium | Calendar API |
| Add event impact scoring | High | Low | Events |
| Implement event alerts | Medium | Medium | Alert system |
| Enhance sentiment analysis | Medium | High | Existing sentiment |
| Add news aggregation | Medium | Medium | News API |
| Create sentiment trend visualization | Medium | Medium | Sentiment |

**Deliverable**: Economic calendar, enhanced sentiment tools, news aggregation

### Phase 6: Technical Analysis (Week 10-11)
**Goal**: Advanced charting and indicator features

| Task | Priority | Effort | Dependencies |
|------|----------|--------|--------------|
| Implement multi-timeframe overlays | High | High | Charts |
| Add divergence detection | High | High | Indicators |
| Create momentum analysis | Medium | Medium | Indicators |
| Build custom indicator builder | Medium | High | Chart API |
| Add chart drawing tools | Medium | High | TradingView |
| Implement annotation persistence | Low | Medium | Drawing tools |
| Create indicator backtesting | Low | High | Indicators |

**Deliverable**: Multi-timeframe analysis, custom indicators, drawing tools

### Phase 7: Performance Analytics (Week 12-13)
**Goal**: Trade journaling and attribution analysis

| Task | Priority | Effort | Dependencies |
|------|----------|--------|--------------|
| Create enhanced trade history visualization | High | Medium | Trades |
| Implement trade journal | High | Medium | Trades |
| Add entry/exit trigger tracking | High | Low | Journal |
| Create strategy adherence scoring | Medium | High | Journal |
| Implement P&L attribution analysis | Medium | High | Trades |
| Add factor exposure tracking | Medium | Medium | Attribution |
| Create performance reports | Medium | Medium | All analytics |
| Add post-trade review workflow | Low | Medium | Journal |

**Deliverable**: Trade journal, attribution analysis, performance reports

### Phase 8: Polish & Optimization (Week 14)
**Goal**: Testing, optimization, and documentation

| Task | Priority | Effort | Dependencies |
|------|----------|--------|--------------|
| Add comprehensive tests | High | High | All features |
| Optimize bundle size | Medium | Medium | All code |
| Add performance monitoring | Medium | Low | None |
| Create user documentation | Medium | Medium | All features |
| Add keyboard shortcuts | Low | Low | None |
| Implement feature flags | Low | Low | None |
| Final bug fixes | High | High | All features |

**Deliverable**: Production-ready trading platform with documentation

---

## Dependencies

### Core Dependencies (Add to package.json)

```json
{
  "dependencies": {
    "zustand": "^5.0.0",
    "immer": "^10.0.0",
    "@tanstack/react-query": "^5.0.0",
    "axios": "^1.7.0",
    "ws": "^8.18.0",
    "date-fns": "^3.6.0",
    "lodash-es": "^4.17.21",
    "uuid": "^9.0.0",
    "decimal.js": "^10.4.3",
    "simple-statistics": "^7.8.0",
    "recharts": "^2.12.0",
    "@radix-ui/react-dialog": "^1.0.0",
    "@radix-ui/react-dropdown-menu": "^1.0.0",
    "@radix-ui/react-tabs": "^1.0.0",
    "@radix-ui/react-tooltip": "^1.0.0",
    "@radix-ui/react-select": "^1.0.0",
    "@radix-ui/react-slider": "^1.0.0",
    "@radix-ui/react-switch": "^1.0.0",
    "@radix-ui/react-toast": "^1.0.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "@types/ws": "^8.5.0",
    "@types/lodash-es": "^4.17.0",
    "@types/uuid": "^9.0.0",
    "vitest": "^2.0.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.4.0",
    "msw": "^2.3.0"
  }
}
```

### Dependency Justification

| Package | Purpose |
|---------|---------|
| zustand | Lightweight state management with minimal boilerplate |
| immer | Immutable state updates with mutable syntax |
| @tanstack/react-query | Server state management, caching, synchronization |
| axios | HTTP client for REST API calls |
| ws | WebSocket client for real-time data |
| date-fns | Date formatting and manipulation |
| lodash-es | Utility functions (tree-shakeable) |
| decimal.js | Precise decimal arithmetic for financial calculations |
| simple-statistics | Statistical calculations for indicators |
| recharts | Charting library for portfolio/analytics visualizations |
| @radix-ui/* | Accessible, unstyled UI primitives |
| class-variance-authority | Component variant management |
| vitest | Testing framework |
| msw | API mocking for tests |

---

## API Integration Plan

### Data Sources

| Service | Purpose | Integration Method |
|---------|---------|-------------------|
| CoinGecko | Price data, market cap, volume | REST API |
| CoinMarketCap | Alternative price data, rankings | REST API |
| Binance API | Real-time prices, order book | WebSocket + REST |
| TradingView | Chart widget, technical analysis | Widget SDK |
| Whale Alert | Large transaction alerts | REST API |
| ForexFactory/EconomicCalendar | Economic events | REST API |
| CryptoPanic | News aggregation | REST API |
| LunarCrush | Social sentiment | REST API |

### API Client Structure

```typescript
// services/api/client.ts
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';

export class ApiClient {
  private client: AxiosInstance;
  
  constructor(baseURL: string, config?: AxiosRequestConfig) {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      ...config,
    });
    
    this.setupInterceptors();
  }
  
  private setupInterceptors() {
    // Request/response interceptors for auth, error handling, etc.
  }
  
  async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    const response = await this.client.get<T>(path, { params });
    return response.data;
  }
  
  async post<T>(path: string, data?: unknown): Promise<T> {
    const response = await this.client.post<T>(path, data);
    return response.data;
  }
}

// services/api/marketApi.ts
export class MarketApi {
  private client: ApiClient;
  
  constructor() {
    this.client = new ApiClient(process.env.NEXT_PUBLIC_API_URL || '');
  }
  
  async getPrice(symbol: string): Promise<PriceData> {
    return this.client.get<PriceData>(`/prices/${symbol}`);
  }
  
  async getOrderBook(symbol: string): Promise<OrderBook> {
    return this.client.get<OrderBook>(`/orderbook/${symbol}`);
  }
  
  async getTopMovers(): Promise<{ gainers: string[]; losers: string[] }> {
    return this.client.get('/market/movers');
  }
}
```

---

## WebSocket Architecture

### Price Stream Service

```typescript
// services/websocket/priceStream.ts
export class PriceStreamService {
  private ws: WebSocket | null = null;
  private subscriptions: Set<string> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  
  constructor(private url: string) {}
  
  connect() {
    this.ws = new WebSocket(this.url);
    
    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.resubscribeAll();
    };
    
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.handleMessage(data);
    };
    
    this.ws.onclose = () => {
      this.attemptReconnect();
    };
    
    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }
  
  subscribe(symbol: string) {
    this.subscriptions.add(symbol);
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ action: 'subscribe', symbol }));
    }
  }
  
  unsubscribe(symbol: string) {
    this.subscriptions.delete(symbol);
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ action: 'unsubscribe', symbol }));
    }
  }
  
  private handleMessage(data: unknown) {
    // Dispatch to store or callbacks
  }
  
  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        this.reconnectAttempts++;
        this.connect();
      }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
    }
  }
  
  private resubscribeAll() {
    this.subscriptions.forEach(symbol => {
      this.ws?.send(JSON.stringify({ action: 'subscribe', symbol }));
    });
  }
  
  disconnect() {
    this.ws?.close();
  }
}
```

---

## Testing Strategy

### Test Structure

```
src/
├── __tests__/
│   ├── unit/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── store/
│   ├── integration/
│   │   ├── api/
│   │   ├── websocket/
│   │   └── features/
│   └── e2e/
│       └── trading-flows/
├── test/
│   ├── setup.ts
│   ├── mocks/
│   │   ├── api.ts
│   │   ├── websocket.ts
│   │   └── data.ts
│   └── utils/
│       └── render.tsx
```

### Key Test Areas

1. **Unit Tests**
   - Component rendering and interactions
   - Hook behavior
   - Utility functions
   - Store actions and reducers

2. **Integration Tests**
   - API client error handling
   - WebSocket reconnection logic
   - End-to-end feature flows

3. **E2E Tests**
   - Complete trading workflows
   - Order placement and execution
   - Portfolio calculations

---

## Performance Considerations

### Optimization Strategies

1. **Code Splitting**
   - Dynamic imports for heavy components (charts, TradingView)
   - Route-based splitting for different sections

2. **Memoization**
   - React.memo for expensive components
   - useMemo for calculations
   - useCallback for event handlers

3. **Virtualization**
   - Virtual lists for large datasets (transactions, order book)

4. **Web Workers**
   - Heavy calculations (VaR, attribution) in workers

5. **Debouncing/Throttling**
   - Price updates throttled to 100ms
   - Search inputs debounced

6. **Image Optimization**
   - Use next/image for all images
   - Lazy load below-fold content

---

## Security Considerations

1. **API Key Management**
   - Store API keys in environment variables
   - Use server-side API calls for sensitive operations
   - Implement rate limiting

2. **Input Validation**
   - Validate all user inputs with Zod
   - Sanitize data before display

3. **XSS Prevention**
   - Escape user-generated content
   - Use React's built-in XSS protection

4. **CSRF Protection**
   - Implement CSRF tokens for mutations

5. **Secure WebSocket**
   - Use wss:// for production
   - Implement authentication

---

## Migration Guide

### From Current State to New Architecture

1. **Step 1**: Create new directory structure alongside existing code
2. **Step 2**: Extract types first (they can coexist)
3. **Step 3**: Create store and move state incrementally
4. **Step 4**: Extract components one at a time
5. **Step 5**: Update page.tsx to use new components
6. **Step 6**: Add new features using new architecture
7. **Step 7**: Remove old code once migration complete

### Backward Compatibility

- Keep existing mock data during transition
- Maintain current feature set while refactoring
- Use feature flags for new functionality

---

## Success Metrics

### Technical Metrics
- Bundle size < 500KB (initial load)
- Time to Interactive < 3s
- WebSocket latency < 100ms
- Test coverage > 80%
- Zero TypeScript errors
- Lighthouse score > 90

### Feature Metrics
- All existing features preserved
- Real-time price updates working
- Order entry functional
- Risk calculations accurate
- Trade journal recording correctly

---

## Conclusion

This implementation plan provides a roadmap for transforming the existing crypto dashboard into a comprehensive trading platform. The modular architecture ensures scalability, while the phased approach allows for incremental delivery and testing.

Key success factors:
1. Strict adherence to TypeScript for type safety
2. Comprehensive testing at each phase
3. Regular code reviews and refactoring
4. Performance monitoring throughout
5. User feedback integration

The estimated timeline of 14 weeks assumes a single developer working full-time. Adjust timelines based on team size and availability.
