// Types for Risk Management & Execution features

// ============================================================================
// Position Sizing
// ============================================================================

/**
 * Input parameters for calculating position size
 */
export interface PositionSizeInput {
  /** Account balance in USD or crypto amount */
  accountBalance: number;
  /** Risk percentage per trade (e.g., 1 for 1%, 2 for 2%) */
  riskPercentage: number;
  /** Stop-loss price level */
  stopLossPrice: number;
  /** Entry price level */
  entryPrice: number;
  /** Account currency mode - 'USD' for dollar-based, 'CRYPTO' for token-based */
  accountMode: "USD" | "CRYPTO";
  /** Optional: Leverage multiplier (default 1x) */
  leverage?: number;
}

/**
 * Calculated position size results
 */
export interface PositionSizeResult {
  /** Position size in tokens/coins */
  positionSizeInTokens: number;
  /** Position size in USD value */
  positionSizeInUSD: number;
  /** Total risk amount in USD */
  riskAmountUSD: number;
  /** Risk amount in tokens (for crypto-denominated accounts) */
  riskAmountInTokens?: number;
  /** Risk/reward ratio used in calculation */
  riskRewardRatio?: number;
  /** Required margin for the position (when using leverage) */
  requiredMargin?: number;
  /** Liquidation price (for leveraged positions) */
  liquidationPrice?: number;
}

/**
 * Complete position sizing calculation with input and results
 */
export interface PositionSizing {
  input: PositionSizeInput;
  result: PositionSizeResult;
  /** Timestamp of calculation */
  calculatedAt: Date;
}

// ============================================================================
// Risk/Reward Ratio
// ============================================================================

/**
 * Risk/Reward ratio calculation parameters
 */
export interface RiskRewardInput {
  /** Entry price level */
  entryPrice: number;
  /** Stop-loss price level */
  stopLossPrice: number;
  /** Primary take-profit price level */
  takeProfitPrice: number;
  /** Optional: Additional take-profit targets */
  additionalTargets?: number[];
}

/**
 * Individual target analysis
 */
export interface TargetAnalysis {
  /** Target price level */
  price: number;
  /** Distance from entry in percentage */
  distancePercent: number;
  /** Potential reward in USD */
  rewardUSD: number;
  /** Risk/reward ratio for this target */
  ratio: number;
  /** Probability estimate (0-100) */
  probability?: number;
}

/**
 * Calculated risk/reward analysis
 */
export interface RiskRewardResult {
  /** Entry price */
  entryPrice: number;
  /** Stop-loss price */
  stopLossPrice: number;
  /** Primary take-profit price */
  takeProfitPrice: number;
  /** Risk amount (distance from entry to stop-loss) */
  riskAmount: number;
  /** Reward amount (distance from entry to take-profit) */
  rewardAmount: number;
  /** Overall risk/reward ratio */
  ratio: number;
  /** Breakeven win rate needed */
  breakevenWinRate: number;
  /** Analysis of all take-profit targets */
  targets: TargetAnalysis[];
  /** Estimated probability of hitting the target */
  winProbability?: number;
  /** Risk assessment: 'favorable' | 'acceptable' | 'risky' | 'unfavorable' */
  assessment: "favorable" | "acceptable" | "risky" | "unfavorable";
}

/**
 * Complete risk/reward ratio analysis
 */
export interface RiskRewardAnalysis {
  input: RiskRewardInput;
  result: RiskRewardResult;
  /** Timestamp of calculation */
  calculatedAt: Date;
}

// ============================================================================
// Stop-Loss / Take-Profit
// ============================================================================

/**
 * Position direction type
 */
export type PositionType = "long" | "short";

/**
 * Stop-loss configuration
 */
export interface StopLossConfig {
  /** Stop-loss price level */
  price: number;
  /** Stop-loss type */
  type: "fixed" | "trailing" | "percent";
  /** Trailing stop distance in percentage (for trailing stops) */
  trailingDistance?: number;
  /** Trailing stop activation price (for trailing stops) */
  activationPrice?: number;
  /** Guaranteed stop (may have additional cost) */
  guaranteed?: boolean;
}

/**
 * Take-profit configuration
 */
export interface TakeProfitConfig {
  /** Target price levels */
  prices: number[];
  /** Size allocation per target (should sum to 100%) */
  allocations?: number[];
  /** Partial close enabled */
  partialClose?: {
    enabled: boolean;
    /** Percent of position to close at each target */
    closePercent: number;
  };
}

/**
 * Alert settings for stop-loss/take-profit
 */
export interface SLTPAlertSettings {
  /** Enable price alerts */
  alertsEnabled: boolean;
  /** Alert before stop-loss is hit (%) */
  preSLAlertPercent?: number;
  /** Alert when take-profit is approaching (%) */
  approachingTPPercent?: number;
  /** Notification methods */
  notificationMethods: ("email" | "push" | "sms" | "in_app")[];
  /** Alert cooldown in minutes */
  cooldownMinutes?: number;
}

/**
 * Complete stop-loss/take-profit configuration
 */
export interface SLTPConfig {
  /** Position type */
  positionType: PositionType;
  /** Entry price */
  entryPrice: number;
  /** Stop-loss configuration */
  stopLoss: StopLossConfig;
  /** Take-profit configuration */
  takeProfit: TakeProfitConfig;
  /** Alert settings */
  alerts: SLTPAlertSettings;
  /** Optional: Notes about the configuration */
  notes?: string;
}

/**
 * Active SL/TP order status
 */
export interface SLTPOrderStatus {
  /** Current order status */
  status: "pending" | "active" | "triggered" | "cancelled" | "expired";
  /** Current price distance to stop-loss */
  distanceToSL: number;
  /** Current price distance to take-profit */
  distanceToTP: number;
  /** Unrealized P&L if closed now */
  unrealizedPnL?: number;
  /** Trailing stop current distance (if applicable) */
  trailingStopCurrentDistance?: number;
  /** Last update timestamp */
  lastUpdated: Date;
}

// ============================================================================
// Portfolio Risk Metrics
// ============================================================================

/**
 * Portfolio value breakdown
 */
export interface PortfolioValue {
  /** Total portfolio value in USD */
  totalValueUSD: number;
  /** Total value in BTC */
  totalValueBTC: number;
  /** Day change in USD */
  dailyChangeUSD: number;
  /** Day change percentage */
  dailyChangePercent: number;
  /** Week change percentage */
  weeklyChangePercent: number;
  /** Month change percentage */
  monthlyChangePercent: number;
  /** All-time P&L in USD */
  totalPnLUSD: number;
  /** All-time P&L percentage */
  totalPnLPercent: number;
}

/**
 * Profit and loss breakdown
 */
export interface PnLBreakdown {
  /** Daily P&L */
  daily: {
    absolute: number;
    percent: number;
  };
  /** Weekly P&L */
  weekly: {
    absolute: number;
    percent: number;
  };
  /** Monthly P&L */
  monthly: {
    absolute: number;
    percent: number;
  };
  /** Year-to-date P&L */
  yearToDate: {
    absolute: number;
    percent: number;
  };
  /** All-time P&L */
  allTime: {
    absolute: number;
    percent: number;
  };
}

/**
 * Trading statistics
 */
export interface TradingStats {
  /** Total number of trades */
  totalTrades: number;
  /** Winning trades count */
  winningTrades: number;
  /** Losing trades count */
  losingTrades: number;
  /** Win rate percentage (0-100) */
  winRate: number;
  /** Average winning trade */
  averageWin: number;
  /** Average losing trade */
  averageLoss: number;
  /** Profit factor (gross profits / gross losses) */
  profitFactor: number;
  /** Average risk per trade */
  averageRiskPerTrade: number;
  /** Average trade duration in hours */
  averageTradeDuration?: number;
}

/**
 * Drawdown metrics
 */
export interface DrawdownMetrics {
  /** Current drawdown percentage */
  currentDrawdown: number;
  /** Current drawdown in USD */
  currentDrawdownUSD: number;
  /** Maximum drawdown percentage */
  maxDrawdown: number;
  /** Maximum drawdown in USD */
  maxDrawdownUSD: number;
  /** Maximum drawdown date */
  maxDrawdownDate: Date;
  /** Time to recover from max drawdown (hours) */
  recoveryTimeHours?: number;
  /** Average drawdown */
  averageDrawdown: number;
  /** Drawdown streak count */
  streakCount: number;
  /** Longest drawdown period (hours) */
  longestDrawdownHours?: number;
}

/**
 * Risk-adjusted performance metrics
 */
export interface RiskAdjustedMetrics {
  /** Sharpe ratio estimate */
  sharpeRatio: number;
  /** Sortino ratio (downside risk only) */
  sortinoRatio?: number;
  /** Calmar ratio (annualized return / max drawdown) */
  calmarRatio?: number;
  /** Risk of ruin probability (0-100) */
  riskOfRuin: number;
  /** Expected value per trade */
  expectedValue: number;
  /** Kelly criterion optimal position size % */
  kellyCriterion?: number;
  /** Adjusted Kelly (safer version) */
  adjustedKelly?: number;
  /** Value at Risk (95% confidence) */
  var95?: number;
  /** Maximum adverse excursion (average) */
  maxAdverseExcursion?: number;
  /** Maximum favorable excursion (average) */
  maxFavorableExcursion?: number;
}

/**
 * Asset allocation breakdown
 */
export interface AssetAllocation {
  /** Token symbol */
  symbol: string;
  /** Token name */
  name: string;
  /** Position size in tokens */
  amount: number;
  /** Position value in USD */
  valueUSD: number;
  /** Percentage of portfolio */
  percentage: number;
  /** Average entry price */
  averageEntryPrice: number;
  /** Current P&L for this asset */
  unrealizedPnL: number;
  /** Unrealized P&L percentage */
  unrealizedPnLPercent: number;
  /** 24h volume */
  volume24h?: number;
  /** Market cap */
  marketCap?: number;
}

/**
 * Correlation data between assets
 */
export interface CorrelationData {
  /** Asset symbol */
  symbol: string;
  /** Correlation with other assets (0-1 scale) */
  correlations: {
    symbol: string;
    correlation: number;
  }[];
  /** Correlation with market index */
  marketCorrelation?: number;
  /** Risk contribution to portfolio */
  riskContribution: number;
}

/**
 * Complete portfolio risk metrics
 */
export interface PortfolioRiskMetrics {
  /** Portfolio value breakdown */
  portfolioValue: PortfolioValue;
  /** P&L breakdown */
  pnl: PnLBreakdown;
  /** Trading statistics */
  tradingStats: TradingStats;
  /** Drawdown metrics */
  drawdowns: DrawdownMetrics;
  /** Risk-adjusted performance metrics */
  riskAdjustedMetrics: RiskAdjustedMetrics;
  /** Asset allocation */
  allocations: AssetAllocation[];
  /** Correlation data (optional) */
  correlations?: CorrelationData[];
  /** Last update timestamp */
  lastUpdated: Date;
}

// ============================================================================
// Trade Log Entry
// ============================================================================

/**
 * Trade status
 */
export type TradeStatus = "open" | "closed" | "partial" | "cancelled";

/**
 * Trade reason/opening rationale
 */
export type TradeReason =
  | "breakout"
  | "pullback"
  | "trend_following"
  | "mean_reversion"
  | "support_resistance"
  | "news_based"
  | "pattern_recognition"
  | "indicator_signal"
  | "other";

/**
 * Trade log entry
 */
export interface TradeLogEntry {
  /** Unique trade identifier */
  id: string;
  /** Trading session this trade belongs to */
  sessionId?: string;
  /** Token symbol (e.g., BTC, ETH) */
  symbol: string;
  /** Token pair (e.g., BTC/USDT) */
  pair: string;
  /** Position direction */
  direction: PositionType;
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
  status: TradeStatus;
  /** Exit reason */
  exitReason?: "stop_loss" | "take_profit" | "manual" | "liquidation" | "time_stop" | "signal_change" | "other";
  /** Opening rationale */
  reason?: TradeReason;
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
  /** Timestamp when entry was created */
  createdAt: Date;
  /** Timestamp when entry was last updated */
  updatedAt: Date;
}

/**
 * Trade log with all entries
 */
export interface TradeLog {
  /** All trade entries */
  entries: TradeLogEntry[];
  /** Filtered/sorted entries */
  filteredEntries?: TradeLogEntry[];
  /** Summary statistics */
  summary: {
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: number;
    totalPnL: number;
    averagePnL: number;
    bestTrade: TradeLogEntry;
    worstTrade: TradeLogEntry;
    averageWin: number;
    averageLoss: number;
    profitFactor: number;
  };
  /** Filter applied */
  filters?: {
    symbol?: string;
    direction?: PositionType;
    status?: TradeStatus;
    dateFrom?: Date;
    dateTo?: Date;
    minPnL?: number;
    maxPnL?: number;
    tags?: string[];
  };
  /** Last update timestamp */
  lastUpdated: Date;
}

// ============================================================================
// Risk Management Configuration
// ============================================================================

/**
 * Global risk management settings
 */
export interface RiskManagementSettings {
  /** Maximum risk per trade percentage */
  maxRiskPerTrade: number;
  /** Maximum position size percentage of portfolio */
  maxPositionSize: number;
  /** Maximum daily loss limit (USD) */
  dailyLossLimit?: number;
  /** Maximum daily loss percentage */
  dailyLossPercentLimit?: number;
  /** Maximum number of concurrent positions */
  maxConcurrentPositions: number;
  /** Maximum leverage allowed */
  maxLeverage: number;
  /** Minimum risk/reward ratio required */
  minRiskRewardRatio: number;
  /** Stop-loss required for new trades */
  requireStopLoss: boolean;
  /** Maximum drawdown limit (%) - pause trading if exceeded */
  maxDrawdownLimit?: number;
  /** Risk of ruin warning threshold */
  riskOfRuinWarning: number;
  /** Enable position sizing calculator */
  enablePositionSizing: boolean;
  /** Enable trade logging */
  enableTradeLogging: boolean;
  /** Default alert settings */
  defaultAlertSettings: SLTPAlertSettings;
}


