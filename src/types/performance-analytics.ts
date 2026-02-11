// Types for Performance Analytics & Journaling features

// ============================================================================
// Trade Journal
// ============================================================================

/**
 * Trade journal entry with detailed information
 */
export interface JournalEntry {
  /** Unique entry identifier */
  id: string;
  /** Trading session this entry belongs to */
  sessionId?: string;
  /** Token symbol (e.g., BTC, ETH) */
  symbol: string;
  /** Token pair (e.g., BTC/USDT) */
  pair: string;
  /** Position direction */
  direction: "long" | "short";
  /** Entry price */
  entryPrice: number;
  /** Exit price (null if still open) */
  exitPrice?: number;
  /** Position size in tokens */
  positionSize: number;
  /** Position size in USD */
  positionSizeUSD: number;
  /** Stop-loss price */
  stopLoss?: number;
  /** Take-profit price(s) */
  takeProfit?: number[];
  /** Risk amount in USD */
  riskAmountUSD: number;
  /** Realized P&L in USD */
  pnlUSD: number;
  /** Realized P&L percentage */
  pnlPercent: number;
  /** Trading fees paid */
  fees: number;
  /** Net P&L after fees */
  netPnL?: number;
  /** Entry timestamp */
  entryTimestamp: Date;
  /** Exit timestamp (null if still open) */
  exitTimestamp?: Date;
  /** Trade duration in hours */
  durationHours?: number;
  /** Trade status */
  status: "open" | "closed" | "partial" | "cancelled";
  /** Exit reason */
  exitReason?: "stop_loss" | "take_profit" | "manual" | "liquidation" | "time_stop" | "signal_change" | "other";
  /** Opening rationale */
  reason?: "breakout" | "pullback" | "trend_following" | "mean_reversion" | "support_resistance" | "news_based" | "pattern_recognition" | "indicator_signal" | "other";
  /** Technical analysis notes */
  setup?: string;
  /** Personal notes */
  notes?: string;
  /** Chart screenshot URL */
  chartUrl?: string;
  /** Tags for filtering */
  tags?: string[];
  /** Emotions during trade */
  emotions?: {
    entry: string;
    during: string;
    exit: string;
  };
  /** Post-trade reflection */
  reflection?: {
    whatWentWell: string[];
    whatCouldImprove: string[];
    lessonsLearned: string;
  };
  /** Confidence level (1-10) */
  confidence?: number;
  /** Market conditions */
  marketConditions?: {
    trend: "bullish" | "bearish" | "sideways";
    volatility: "low" | "medium" | "high";
    volume: "below_average" | "average" | "above_average";
  };
  /** Risk/reward ratio */
  riskRewardRatio?: number;
  /** Timestamp when entry was created */
  createdAt: Date;
  /** Timestamp when entry was last updated */
  updatedAt: Date;
}

/**
 * Trade journal with all entries
 */
export interface TradeJournal {
  /** All journal entries */
  entries: JournalEntry[];
  /** Filtered/sorted entries */
  filteredEntries?: JournalEntry[];
  /** Summary statistics */
  summary: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    totalPnL: number;
    averagePnL: number;
    bestTrade: JournalEntry;
    worstTrade: JournalEntry;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    averageRiskReward: number;
  };
  /** Filter applied */
  filters?: {
    symbol?: string;
    direction?: "long" | "short";
    status?: "open" | "closed" | "partial" | "cancelled";
    dateFrom?: Date;
    dateTo?: Date;
    minPnL?: number;
    maxPnL?: number;
    tags?: string[];
    reason?: string;
  };
  /** Last update timestamp */
  lastUpdated: Date;
}

// ============================================================================
// Attribution Analysis
// ============================================================================

/**
 * Performance attribution by different dimensions
 */
export interface AttributionAnalysis {
  /** Attribution by symbol */
  bySymbol: SymbolAttribution[];
  /** Attribution by time period */
  byTimePeriod: TimePeriodAttribution[];
  /** Attribution by trade reason */
  byReason: ReasonAttribution[];
  /** Attribution by market condition */
  byMarketCondition: MarketConditionAttribution[];
  /** Attribution by time of day */
  byTimeOfDay: TimeOfDayAttribution[];
  /** Last update timestamp */
  lastUpdated: Date;
}

/**
 * Symbol attribution data
 */
export interface SymbolAttribution {
  /** Token symbol */
  symbol: string;
  /** Number of trades */
  tradeCount: number;
  /** Total P&L */
  totalPnL: number;
  /** Win rate */
  winRate: number;
  /** Average P&L per trade */
  averagePnL: number;
  /** Contribution to total P&L (%) */
  contributionPercent: number;
  /** Best trade */
  bestTrade: number;
  /** Worst trade */
  worstTrade: number;
}

/**
 * Time period attribution data
 */
export interface TimePeriodAttribution {
  /** Period identifier */
  period: string;
  /** Start date */
  startDate: Date;
  /** End date */
  endDate: Date;
  /** Number of trades */
  tradeCount: number;
  /** Total P&L */
  totalPnL: number;
  /** Win rate */
  winRate: number;
  /** Average P&L per trade */
  averagePnL: number;
  /** Return percentage */
  returnPercent: number;
}

/**
 * Trade reason attribution data
 */
export interface ReasonAttribution {
  /** Trade reason */
  reason: string;
  /** Number of trades */
  tradeCount: number;
  /** Total P&L */
  totalPnL: number;
  /** Win rate */
  winRate: number;
  /** Average P&L per trade */
  averagePnL: number;
  /** Success rate */
  successRate: number;
}

/**
 * Market condition attribution data
 */
export interface MarketConditionAttribution {
  /** Market trend */
  trend: "bullish" | "bearish" | "sideways";
  /** Volatility level */
  volatility: "low" | "medium" | "high";
  /** Number of trades */
  tradeCount: number;
  /** Total P&L */
  totalPnL: number;
  /** Win rate */
  winRate: number;
  /** Average P&L per trade */
  averagePnL: number;
}

/**
 * Time of day attribution data
 */
export interface TimeOfDayAttribution {
  /** Time period */
  period: string;
  /** Start hour (0-23) */
  startHour: number;
  /** End hour (0-23) */
  endHour: number;
  /** Number of trades */
  tradeCount: number;
  /** Total P&L */
  totalPnL: number;
  /** Win rate */
  winRate: number;
  /** Average P&L per trade */
  averagePnL: number;
}

// ============================================================================
// Trade Visualization
// ============================================================================

/**
 * Trade visualization data point
 */
export interface TradeVisualizationPoint {
  /** Trade ID */
  tradeId: string;
  /** Entry timestamp */
  entryTimestamp: Date;
  /** Exit timestamp */
  exitTimestamp: Date;
  /** Entry price */
  entryPrice: number;
  /** Exit price */
  exitPrice: number;
  /** P&L */
  pnl: number;
  /** Symbol */
  symbol: string;
  /** Direction */
  direction: "long" | "short";
  /** Position size */
  positionSize: number;
}

/**
 * Equity curve data point
 */
export interface EquityCurvePoint {
  /** Timestamp */
  timestamp: Date;
  /** Equity value */
  equity: number;
  /** Cumulative P&L */
  cumulativePnL: number;
  /** Drawdown percentage */
  drawdownPercent: number;
}

/**
 * Trade visualization data
 */
export interface TradeVisualization {
  /** All trade points */
  trades: TradeVisualizationPoint[];
  /** Equity curve */
  equityCurve: EquityCurvePoint[];
  /** Cumulative P&L by symbol */
  cumulativePnLBySymbol: {
    symbol: string;
    data: { timestamp: Date; pnl: number }[];
  }[];
  /** P&L distribution */
  pnlDistribution: {
    range: string;
    count: number;
    percentage: number;
  }[];
  /** Win/loss streak data */
  streaks: {
    type: "win" | "loss";
    length: number;
    startDate: Date;
    endDate: Date;
    pnl: number;
  }[];
  /** Last update timestamp */
  lastUpdated: Date;
}

// ============================================================================
// Performance Reports
// ============================================================================

/**
 * Performance report
 */
export interface PerformanceReport {
  /** Report ID */
  id: string;
  /** Report name */
  name: string;
  /** Report type */
  type: "daily" | "weekly" | "monthly" | "quarterly" | "yearly" | "custom";
  /** Start date */
  startDate: Date;
  /** End date */
  endDate: Date;
  /** Summary metrics */
  summary: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    totalPnL: number;
    totalReturn: number;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
    maxDrawdown: number;
    maxDrawdownPercent: number;
    sharpeRatio: number;
    sortinoRatio: number;
    calmarRatio: number;
  };
  /** Detailed metrics */
  metrics: {
    tradingStats: {
      totalTrades: number;
      averageTradesPerDay: number;
      averageTradeDuration: number;
      averageRiskPerTrade: number;
    };
    riskMetrics: {
      riskOfRuin: number;
      expectedValue: number;
      kellyCriterion: number;
      var95: number;
    };
    psychologicalMetrics: {
      averageConfidence: number;
      emotionalStability: number;
      disciplineScore: number;
    };
  };
  /** Attribution analysis */
  attribution: AttributionAnalysis;
  /** Trade visualization */
  visualization: TradeVisualization;
  /** Top performers */
  topPerformers: {
    bestTrade: JournalEntry;
    worstTrade: JournalEntry;
    bestSymbol: string;
    worstSymbol: string;
    bestDay: Date;
    worstDay: Date;
  };
  /** Recommendations */
  recommendations: string[];
  /** Report generated timestamp */
  generatedAt: Date;
}

/**
 * Report template
 */
export interface ReportTemplate {
  /** Template ID */
  id: string;
  /** Template name */
  name: string;
  /** Template description */
  description: string;
  /** Report type */
  type: "daily" | "weekly" | "monthly" | "quarterly" | "yearly" | "custom";
  /** Included sections */
  sections: {
    summary: boolean;
    metrics: boolean;
    attribution: boolean;
    visualization: boolean;
    topPerformers: boolean;
    recommendations: boolean;
  };
  /** Custom filters */
  filters?: {
    symbols?: string[];
    minTradeSize?: number;
    excludeWeekends?: boolean;
  };
  /** Created timestamp */
  createdAt: Date;
}
