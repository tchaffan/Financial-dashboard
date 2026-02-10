// Mock data for Technical Analysis features

import type {
  MultiTimeframeData,
  TrendOverlay,
  DivergenceSignal,
  SupportResistance,
  IndicatorConfig,
  IndicatorTemplate,
  DrawingTool,
  DrawingTemplate,
  SavedDrawings,
} from "@/types/technical-analysis";

// Multi-Timeframe Analysis Mock Data
export const mockMultiTimeframeData: MultiTimeframeData = {
  symbol: "BTC",
  timeframes: [
    {
      timeframe: "1d",
      trend: "bullish",
      strength: 72,
      supportLevels: [64200, 62800, 61500],
      resistanceLevels: [68500, 70000, 71500],
      keyIndicators: [
        { name: "EMA 9", value: 66850, signal: "bullish" },
        { name: "EMA 21", value: 65420, signal: "bullish" },
        { name: "EMA 50", value: 62800, signal: "bullish" },
        { name: "RSI 14", value: 58.4, signal: "neutral" },
        { name: "MACD", value: 125.5, signal: "bullish" },
      ],
      lastUpdated: new Date(),
    },
    {
      timeframe: "1w",
      trend: "strong_bullish",
      strength: 85,
      supportLevels: [62000, 58000, 55000],
      resistanceLevels: [70000, 75000, 80000],
      keyIndicators: [
        { name: "EMA 20", value: 64500, signal: "bullish" },
        { name: "EMA 50", value: 59200, signal: "bullish" },
        { name: "RSI 14", value: 62.1, signal: "bullish" },
        { name: "MACD", value: 450.2, signal: "bullish" },
      ],
      lastUpdated: new Date(),
    },
    {
      timeframe: "1M",
      trend: "bullish",
      strength: 68,
      supportLevels: [58000, 52000, 45000],
      resistanceLevels: [75000, 85000, 100000],
      keyIndicators: [
        { name: "EMA 20", value: 62000, signal: "bullish" },
        { name: "EMA 50", value: 55000, signal: "bullish" },
        { name: "RSI 14", value: 55.8, signal: "neutral" },
        { name: "MACD", value: 1250.5, signal: "bullish" },
      ],
      lastUpdated: new Date(),
    },
  ],
};

export const mockTrendOverlays: TrendOverlay[] = [
  {
    id: "overlay-1",
    timeframe: "1d",
    indicator: "EMA_9",
    period: 9,
    color: "#3b82f6",
    visible: true,
    data: Array.from({ length: 50 }, (_, i) => ({
      timestamp: new Date(Date.now() - (49 - i) * 86400000),
      value: 65000 + Math.random() * 5000,
    })),
  },
  {
    id: "overlay-2",
    timeframe: "1d",
    indicator: "EMA_21",
    period: 21,
    color: "#10b981",
    visible: true,
    data: Array.from({ length: 50 }, (_, i) => ({
      timestamp: new Date(Date.now() - (49 - i) * 86400000),
      value: 64000 + Math.random() * 5000,
    })),
  },
  {
    id: "overlay-3",
    timeframe: "1d",
    indicator: "EMA_50",
    period: 50,
    color: "#f59e0b",
    visible: true,
    data: Array.from({ length: 50 }, (_, i) => ({
      timestamp: new Date(Date.now() - (49 - i) * 86400000),
      value: 62000 + Math.random() * 5000,
    })),
  },
  {
    id: "overlay-4",
    timeframe: "1w",
    indicator: "SMA_200",
    period: 200,
    color: "#8b5cf6",
    visible: false,
    data: Array.from({ length: 50 }, (_, i) => ({
      timestamp: new Date(Date.now() - (49 - i) * 604800000),
      value: 58000 + Math.random() * 8000,
    })),
  },
];

export const mockDivergenceSignals: DivergenceSignal[] = [
  {
    id: "div-1",
    type: "regular",
    direction: "bullish",
    timeframe: "1d",
    priceAction: {
      highs: [
        { timestamp: new Date(Date.now() - 86400000 * 7), price: 69200 },
        { timestamp: new Date(Date.now() - 86400000 * 3), price: 68500 },
      ],
      lows: [
        { timestamp: new Date(Date.now() - 86400000 * 10), price: 65200 },
        { timestamp: new Date(Date.now() - 86400000 * 5), price: 64200 },
      ],
    },
    indicatorAction: {
      highs: [
        { timestamp: new Date(Date.now() - 86400000 * 7), value: 65 },
        { timestamp: new Date(Date.now() - 86400000 * 3), value: 58 },
      ],
      lows: [
        { timestamp: new Date(Date.now() - 86400000 * 10), value: 35 },
        { timestamp: new Date(Date.now() - 86400000 * 5), value: 32 },
      ],
    },
    indicator: "RSI 14",
    strength: 75,
    status: "confirmed",
    createdAt: new Date(Date.now() - 86400000 * 2),
  },
  {
    id: "div-2",
    type: "hidden",
    direction: "bullish",
    timeframe: "4h",
    priceAction: {
      highs: [
        { timestamp: new Date(Date.now() - 86400000 * 2), price: 68200 },
        { timestamp: new Date(Date.now() - 86400000), price: 68800 },
      ],
      lows: [
        { timestamp: new Date(Date.now() - 86400000 * 3), price: 66800 },
        { timestamp: new Date(Date.now() - 86400000 * 1.5), price: 67200 },
      ],
    },
    indicatorAction: {
      highs: [
        { timestamp: new Date(Date.now() - 86400000 * 2), value: 58 },
        { timestamp: new Date(Date.now() - 86400000), value: 62 },
      ],
      lows: [
        { timestamp: new Date(Date.now() - 86400000 * 3), value: 42 },
        { timestamp: new Date(Date.now() - 86400000 * 1.5), value: 45 },
      ],
    },
    indicator: "RSI 14",
    strength: 82,
    status: "confirmed",
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: "div-3",
    type: "regular",
    direction: "bearish",
    timeframe: "1d",
    priceAction: {
      highs: [
        { timestamp: new Date(Date.now() - 86400000 * 14), price: 72000 },
        { timestamp: new Date(Date.now() - 86400000 * 7), price: 71500 },
      ],
      lows: [
        { timestamp: new Date(Date.now() - 86400000 * 18), price: 65000 },
        { timestamp: new Date(Date.now() - 86400000 * 10), price: 64200 },
      ],
    },
    indicatorAction: {
      highs: [
        { timestamp: new Date(Date.now() - 86400000 * 14), value: 72 },
        { timestamp: new Date(Date.now() - 86400000 * 7), value: 68 },
      ],
      lows: [
        { timestamp: new Date(Date.now() - 86400000 * 18), value: 45 },
        { timestamp: new Date(Date.now() - 86400000 * 10), value: 40 },
      ],
    },
    indicator: "MACD",
    strength: 65,
    status: "potential",
    createdAt: new Date(),
  },
];

export const mockSupportResistance: SupportResistance[] = [
  { id: "sr-1", price: 70000, type: "resistance", timeframe: "1w", strength: 95, touchCount: 12, lastTouched: new Date(Date.now() - 86400000 * 3), isDynamic: false },
  { id: "sr-2", price: 68500, type: "resistance", timeframe: "1d", strength: 78, touchCount: 8, lastTouched: new Date(Date.now() - 86400000), isDynamic: false },
  { id: "sr-3", price: 64200, type: "support", timeframe: "1d", strength: 85, touchCount: 10, lastTouched: new Date(Date.now() - 86400000 * 2), isDynamic: false },
  { id: "sr-4", price: 62000, type: "support", timeframe: "1w", strength: 72, touchCount: 6, lastTouched: new Date(Date.now() - 86400000 * 7), isDynamic: false },
  { id: "sr-5", price: 58000, type: "support", timeframe: "1M", strength: 88, touchCount: 15, lastTouched: new Date(Date.now() - 86400000 * 14), isDynamic: false },
];

// Indicator Templates Mock Data
export const mockIndicatorTemplates: IndicatorTemplate[] = [
  {
    id: "ma-cross",
    name: "MA Crossover",
    category: "trend",
    description: "Simple moving average crossover strategy",
    parameters: [
      { name: "fastPeriod", displayName: "Fast Period", type: "number", defaultValue: 9, min: 2, max: 50, step: 1 },
      { name: "slowPeriod", displayName: "Slow Period", type: "number", defaultValue: 21, min: 10, max: 200, step: 1 },
    ],
  },
  {
    id: "rsi-divergence",
    name: "RSI Divergence",
    category: "momentum",
    description: "RSI with divergence detection",
    parameters: [
      { name: "period", displayName: "Period", type: "number", defaultValue: 14, min: 2, max: 50, step: 1 },
      { name: "overbought", displayName: "Overbought", type: "number", defaultValue: 70, min: 50, max: 95, step: 5 },
      { name: "oversold", displayName: "Oversold", type: "number", defaultValue: 30, min: 5, max: 50, step: 5 },
    ],
  },
  {
    id: "bb-squeeze",
    name: "Bollinger Band Squeeze",
    category: "volatility",
    description: "Bollinger Bands with squeeze detection",
    parameters: [
      { name: "period", displayName: "Period", type: "number", defaultValue: 20, min: 5, max: 100, step: 1 },
      { name: "stdDev", displayName: "Standard Deviation", type: "number", defaultValue: 2, min: 1, max: 5, step: 0.1 },
    ],
  },
  {
    id: "macd-classic",
    name: "MACD Classic",
    category: "momentum",
    description: "Moving Average Convergence Divergence",
    parameters: [
      { name: "fastPeriod", displayName: "Fast Period", type: "number", defaultValue: 12, min: 2, max: 50, step: 1 },
      { name: "slowPeriod", displayName: "Slow Period", type: "number", defaultValue: 26, min: 10, max: 100, step: 1 },
      { name: "signalPeriod", displayName: "Signal Period", type: "number", defaultValue: 9, min: 2, max: 50, step: 1 },
    ],
  },
  {
    id: "stochastic",
    name: "Stochastic Oscillator",
    category: "momentum",
    description: "Stochastic oscillator with overbought/oversold levels",
    parameters: [
      { name: "kPeriod", displayName: "%K Period", type: "number", defaultValue: 14, min: 5, max: 50, step: 1 },
      { name: "dPeriod", displayName: "%D Period", type: "number", defaultValue: 3, min: 2, max: 20, step: 1 },
    ],
  },
];

export const mockCustomIndicators: IndicatorConfig[] = [
  {
    id: "custom-1",
    name: "Custom MA Combo",
    description: "Multiple moving averages combination",
    formula: {
      expression: "SMA(close, 9) - SMA(close, 21)",
      variables: [
        { name: "close", description: "Closing Price", source: "price" },
      ],
      operators: ["-"],
      functions: ["SMA"],
    },
    parameters: [
      { name: "fastPeriod", displayName: "Fast Period", type: "number", defaultValue: 9, min: 2, max: 50, step: 1 },
      { name: "slowPeriod", displayName: "Slow Period", type: "number", defaultValue: 21, min: 10, max: 200, step: 1 },
    ],
    visualization: {
      type: "line",
      colors: { primary: "#3b82f6", secondary: "#10b981" },
      lineWidth: 2,
      opacity: 1,
      panel: "main",
    },
    isCustom: true,
    createdAt: new Date(Date.now() - 86400000 * 7),
    updatedAt: new Date(Date.now() - 86400000 * 2),
  },
];

// Drawing Tools Mock Data
export const mockDrawingTemplates: DrawingTemplate[] = [
  {
    id: "trendline-template",
    name: "Trend Line",
    description: "Draw trend lines to identify direction",
    category: "trend",
    drawing: {
      type: "trendline",
      style: { color: "#3b82f6", lineWidth: 2, lineStyle: "solid", opacity: 1 },
    },
  },
  {
    id: "fibonacci-template",
    name: "Fibonacci Retracement",
    description: "Fibonacci retracement levels",
    category: "fibonacci",
    drawing: {
      type: "fibonacci_retracement",
      style: { color: "#8b5cf6", lineWidth: 1, lineStyle: "dashed", opacity: 0.8 },
    },
  },
  {
    id: "gann-fan-template",
    name: "Gann Fan",
    description: "Gann fan lines at various angles",
    category: "gann",
    drawing: {
      type: "gann_fan",
      style: { color: "#f59e0b", lineWidth: 1, lineStyle: "solid", opacity: 0.8 },
    },
  },
  {
    id: "elliott-wave-template",
    name: "Elliott Wave",
    description: "Mark Elliott wave counts",
    category: "elliott",
    drawing: {
      type: "elliott_wave",
      style: { color: "#10b981", lineWidth: 2, lineStyle: "solid", opacity: 1 },
    },
  },
  {
    id: "channel-template",
    name: "Price Channel",
    description: "Parallel channels for price ranges",
    category: "patterns",
    drawing: {
      type: "channel",
      style: { color: "#ef4444", lineWidth: 1, lineStyle: "solid", opacity: 0.7 },
    },
  },
];

export const mockSavedDrawings: SavedDrawings = {
  id: "drawings-1",
  name: "BTC Analysis",
  symbol: "BTC",
  timeframe: "1d",
  drawings: [
    {
      id: "drawing-1",
      type: "trendline",
      name: "Uptrend Line",
      points: [
        { x: 100, y: 200, timestamp: new Date(Date.now() - 86400000 * 10), price: 62000 },
        { x: 300, y: 150, timestamp: new Date(Date.now() - 86400000 * 5), price: 66000 },
      ],
      style: { color: "#3b82f6", lineWidth: 2, lineStyle: "solid", opacity: 1 },
      properties: { extendRight: true },
      annotations: [],
      locked: false,
      visible: true,
      createdAt: new Date(Date.now() - 86400000 * 5),
      updatedAt: new Date(Date.now() - 86400000 * 2),
    },
    {
      id: "drawing-2",
      type: "horizontal_line",
      name: "Support Level",
      points: [{ x: 0, y: 300, timestamp: new Date(), price: 64200 }],
      style: { color: "#10b981", lineWidth: 2, lineStyle: "dashed", opacity: 0.8 },
      properties: { extendLeft: true, extendRight: true, showLabels: true },
      annotations: [
        {
          id: "ann-1",
          text: "Strong Support",
          position: "above",
          fontSize: 12,
          fontFamily: "Arial",
          bold: true,
          italic: false,
          color: "#10b981",
          backgroundColor: "transparent",
          rotation: 0,
        },
      ],
      locked: false,
      visible: true,
      createdAt: new Date(Date.now() - 86400000 * 3),
      updatedAt: new Date(Date.now() - 86400000),
    },
    {
      id: "drawing-3",
      type: "fibonacci_retracement",
      name: "Fib Levels",
      points: [
        { x: 50, y: 100, timestamp: new Date(Date.now() - 86400000 * 15), price: 58000 },
        { x: 350, y: 400, timestamp: new Date(), price: 72000 },
      ],
      style: { color: "#8b5cf6", lineWidth: 1, lineStyle: "dashed", opacity: 0.7 },
      properties: {},
      annotations: [],
      locked: false,
      visible: true,
      createdAt: new Date(Date.now() - 86400000 * 7),
      updatedAt: new Date(),
    },
  ],
  createdAt: new Date(Date.now() - 86400000 * 14),
  updatedAt: new Date(),
};

// Price data for charts
export const mockPriceData = Array.from({ length: 100 }, (_, i) => ({
  timestamp: new Date(Date.now() - (99 - i) * 86400000),
  open: 65000 + Math.random() * 5000,
  high: 68000 + Math.random() * 5000,
  low: 64000 + Math.random() * 5000,
  close: 66000 + Math.random() * 5000,
  volume: Math.random() * 1000000000,
}));
