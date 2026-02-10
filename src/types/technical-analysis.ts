// Types for Technical Analysis features

// Multi-Timeframe Analysis
export interface MultiTimeframeData {
  symbol: string;
  timeframes: {
    timeframe: Timeframe;
    trend: TrendDirection;
    strength: number; // 0-100
    supportLevels: number[];
    resistanceLevels: number[];
    keyIndicators: TrendIndicator[];
    lastUpdated: Date;
  }[];
}

export type Timeframe = "1m" | "5m" | "15m" | "1h" | "4h" | "1d" | "1w" | "1M";

export type TrendDirection = "bullish" | "bearish" | "neutral" | "strong_bullish" | "strong_bearish";

export interface TrendIndicator {
  name: string;
  value: number;
  signal: "bullish" | "bearish" | "neutral";
}

export interface TrendOverlay {
  id: string;
  timeframe: Timeframe;
  indicator: "SMA" | "EMA" | "VWAP" | "EMA_9" | "EMA_21" | "EMA_50" | "EMA_200" | "SMA_20" | "SMA_50" | "SMA_200";
  period: number;
  color: string;
  visible: boolean;
  data: { timestamp: Date; value: number }[];
}

export interface DivergenceSignal {
  id: string;
  type: "regular" | "hidden";
  direction: "bullish" | "bearish";
  timeframe: Timeframe;
  priceAction: {
    highs: { timestamp: Date; price: number }[];
    lows: { timestamp: Date; price: number }[];
  };
  indicatorAction: {
    highs: { timestamp: Date; value: number }[];
    lows: { timestamp: Date; value: number }[];
  };
  indicator: string;
  strength: number; // 0-100
  status: "potential" | "confirmed" | "failed";
  createdAt: Date;
}

export interface SupportResistance {
  id: string;
  price: number;
  type: "support" | "resistance";
  timeframe: Timeframe;
  strength: number; // 0-100 based on touch count
  touchCount: number;
  lastTouched: Date;
  isDynamic: boolean;
}

// Custom Indicators Builder
export interface IndicatorConfig {
  id: string;
  name: string;
  description: string;
  formula: FormulaDefinition;
  parameters: IndicatorParameter[];
  visualization: IndicatorVisualization;
  isCustom: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface FormulaDefinition {
  expression: string;
  variables: FormulaVariable[];
  operators: string[];
  functions: string[];
}

export interface FormulaVariable {
  name: string;
  description: string;
  source: "price" | "volume" | "time" | "indicator" | "constant";
  defaultValue?: number;
}

export interface IndicatorParameter {
  name: string;
  displayName: string;
  type: "number" | "boolean" | "select";
  defaultValue: number | boolean | string;
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: string }[];
}

export interface IndicatorVisualization {
  type: "line" | "histogram" | "area" | "bands" | "scatter";
  colors: {
    primary: string;
    secondary?: string;
    fill?: string;
    background?: string;
  };
  lineWidth: number;
  opacity: number;
  panel: "main" | "separate";
}

export interface IndicatorTemplate {
  id: string;
  name: string;
  category: "trend" | "momentum" | "volatility" | "volume" | "custom";
  description: string;
  config?: Partial<IndicatorConfig>;
  parameters: IndicatorParameter[];
  formula?: string;
}

export interface SavedIndicator {
  id: string;
  name: string;
  config: IndicatorConfig;
  createdAt: Date;
  updatedAt: Date;
}

// Drawing Tools
export type DrawingToolType = 
  | "trendline"
  | "horizontal_line"
  | "vertical_line"
  | "fibonacci_retracement"
  | "fibonacci_extension"
  | "pitchfork"
  | "gann_fan"
  | "elliott_wave"
  | "channel"
  | "rectangle"
  | "triangle"
  | "parallel_channel"
  | "resistance_zone"
  | "support_zone"
  | "arrow"
  | "text"
  | "price_label"
  | "time_marker";

export interface DrawingTool {
  id: string;
  type: DrawingToolType;
  name: string;
  points: DrawingPoint[];
  style: DrawingStyle;
  properties: DrawingProperties;
  annotations: Annotation[];
  locked: boolean;
  visible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DrawingPoint {
  x: number;
  y: number;
  timestamp?: Date;
  price?: number;
}

export interface DrawingStyle {
  color: string;
  lineWidth: number;
  lineStyle: "solid" | "dashed" | "dotted";
  opacity: number;
  fillColor?: string;
  fillOpacity?: number;
  labelBackground?: string;
  labelTextColor?: string;
}

export interface DrawingProperties {
  extendLeft?: boolean;
  extendRight?: boolean;
  ray?: boolean;
  showLabels?: boolean;
  showPrices?: boolean;
  showTimes?: boolean;
  backgroundOpacity?: number;
  borderWidth?: number;
}

export interface Annotation {
  id: string;
  text: string;
  position: "above" | "below" | "left" | "right" | "center";
  fontSize: number;
  fontFamily: string;
  bold: boolean;
  italic: boolean;
  color: string;
  backgroundColor: string;
  rotation: number;
}

export interface DrawingTemplate {
  id: string;
  name: string;
  description: string;
  category: "trend" | "fibonacci" | "gann" | "elliott" | "patterns" | "custom";
  drawing: Partial<DrawingTool>;
  preview?: string;
}

export interface SavedDrawings {
  id: string;
  name: string;
  symbol: string;
  timeframe: Timeframe;
  drawings: DrawingTool[];
  createdAt: Date;
  updatedAt: Date;
}

// Chart Configuration
export interface ChartConfig {
  symbol: string;
  timeframe: Timeframe;
  visibleOverlays: TrendOverlay[];
  activeIndicators: IndicatorConfig[];
  activeDrawings: DrawingTool[];
  chartType: "candlestick" | "line" | "area" | "bars";
  showVolume: boolean;
  showGrid: boolean;
  showCrosshair: boolean;
  priceScale: "logarithmic" | "linear";
  timezone: string;
}
