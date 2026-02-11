/**
 * Calculate percentage change between two values
 */
export function calculatePercentageChange(
  oldValue: number,
  newValue: number
): number {
  if (oldValue === 0) return newValue > 0 ? 100 : 0;
  return ((newValue - oldValue) / oldValue) * 100;
}

/**
 * Calculate average of an array of numbers
 */
export function calculateAverage(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

/**
 * Calculate median of an array of numbers
 */
export function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Calculate standard deviation
 */
export function calculateStandardDeviation(values: number[]): number {
  if (values.length === 0) return 0;
  const avg = calculateAverage(values);
  const squareDiffs = values.map((value) => Math.pow(value - avg, 2));
  return Math.sqrt(calculateAverage(squareDiffs));
}

/**
 * Calculate variance
 */
export function calculateVariance(values: number[]): number {
  return Math.pow(calculateStandardDeviation(values), 2);
}

/**
 * Calculate Simple Moving Average (SMA)
 */
export function calculateSMA(values: number[], period: number): number[] {
  const result: number[] = [];
  for (let i = period - 1; i < values.length; i++) {
    const sum = values.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(sum / period);
  }
  return result;
}

/**
 * Calculate Exponential Moving Average (EMA)
 */
export function calculateEMA(values: number[], period: number): number[] {
  if (values.length < period) return [];
  const result: number[] = [];
  const multiplier = 2 / (period + 1);
  let ema = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  result.push(ema);
  for (let i = period; i < values.length; i++) {
    ema = (values[i] - ema) * multiplier + ema;
    result.push(ema);
  }
  return result;
}

/**
 * Calculate Relative Strength Index (RSI)
 */
export function calculateRSI(values: number[], period: number = 14): number[] {
  if (values.length < period + 1) return [];
  const result: number[] = [];
  let gains = 0;
  let losses = 0;

  // Calculate initial average gain and loss
  for (let i = 1; i <= period; i++) {
    const change = values[i] - values[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  // Calculate RSI
  for (let i = period; i < values.length; i++) {
    const change = values[i] - values[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const rsi = 100 - 100 / (1 + rs);
    result.push(rsi);
  }

  return result;
}

/**
 * Calculate Bollinger Bands
 */
export function calculateBollingerBands(
  values: number[],
  period: number = 20,
  stdDev: number = 2
): { middle: number[]; upper: number[]; lower: number[] } {
  const sma = calculateSMA(values, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < sma.length; i++) {
    const slice = values.slice(i, i + period);
    const std = calculateStandardDeviation(slice);
    upper.push(sma[i] + stdDev * std);
    lower.push(sma[i] - stdDev * std);
  }

  return { middle: sma, upper, lower };
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 */
export function calculateMACD(
  values: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): { macd: number[]; signal: number[]; histogram: number[] } {
  const fastEMA = calculateEMA(values, fastPeriod);
  const slowEMA = calculateEMA(values, slowPeriod);
  const macd: number[] = [];

  const minLength = Math.min(fastEMA.length, slowEMA.length);
  for (let i = 0; i < minLength; i++) {
    macd.push(fastEMA[i + (fastEMA.length - minLength)] - slowEMA[i]);
  }

  const signal = calculateEMA(macd, signalPeriod);
  const histogram: number[] = [];

  for (let i = 0; i < signal.length; i++) {
    histogram.push(macd[i + (macd.length - signal.length)] - signal[i]);
  }

  return { macd, signal, histogram };
}

/**
 * Calculate Volume Weighted Average Price (VWAP)
 */
export function calculateVWAP(
  prices: number[],
  volumes: number[]
): number[] {
  if (prices.length !== volumes.length || prices.length === 0) return [];
  const result: number[] = [];
  let cumulativeTPV = 0;
  let cumulativeVolume = 0;

  for (let i = 0; i < prices.length; i++) {
    cumulativeTPV += prices[i] * volumes[i];
    cumulativeVolume += volumes[i];
    result.push(cumulativeTPV / cumulativeVolume);
  }

  return result;
}

/**
 * Calculate position size based on risk
 */
export function calculatePositionSize(
  accountBalance: number,
  riskPercentage: number,
  stopLossDistance: number
): number {
  const riskAmount = accountBalance * (riskPercentage / 100);
  return riskAmount / stopLossDistance;
}

/**
 * Calculate risk/reward ratio
 */
export function calculateRiskRewardRatio(
  entryPrice: number,
  stopLoss: number,
  takeProfit: number
): number {
  const risk = Math.abs(entryPrice - stopLoss);
  const reward = Math.abs(takeProfit - entryPrice);
  return risk === 0 ? 0 : reward / risk;
}

/**
 * Calculate profit/loss
 */
export function calculateProfitLoss(
  entryPrice: number,
  exitPrice: number,
  quantity: number,
  side: "buy" | "sell"
): number {
  if (side === "buy") {
    return (exitPrice - entryPrice) * quantity;
  } else {
    return (entryPrice - exitPrice) * quantity;
  }
}

/**
 * Calculate profit/loss percentage
 */
export function calculateProfitLossPercentage(
  entryPrice: number,
  exitPrice: number,
  side: "buy" | "sell"
): number {
  if (side === "buy") {
    return ((exitPrice - entryPrice) / entryPrice) * 100;
  } else {
    return ((entryPrice - exitPrice) / entryPrice) * 100;
  }
}

/**
 * Calculate total portfolio value
 */
export function calculatePortfolioValue(
  positions: Array<{ quantity: number; currentPrice: number }>
): number {
  return positions.reduce((total, pos) => total + pos.quantity * pos.currentPrice, 0);
}

/**
 * Calculate portfolio return
 */
export function calculatePortfolioReturn(
  initialValue: number,
  currentValue: number
): number {
  if (initialValue === 0) return 0;
  return ((currentValue - initialValue) / initialValue) * 100;
}

/**
 * Calculate annualized return
 */
export function calculateAnnualizedReturn(
  totalReturn: number,
  days: number
): number {
  if (days === 0) return 0;
  return (Math.pow(1 + totalReturn / 100, 365 / days) - 1) * 100;
}

/**
 * Calculate Sharpe Ratio
 */
export function calculateSharpeRatio(
  returns: number[],
  riskFreeRate: number = 0
): number {
  if (returns.length === 0) return 0;
  const avgReturn = calculateAverage(returns);
  const stdDev = calculateStandardDeviation(returns);
  if (stdDev === 0) return 0;
  return (avgReturn - riskFreeRate) / stdDev;
}

/**
 * Calculate Sortino Ratio
 */
export function calculateSortinoRatio(
  returns: number[],
  riskFreeRate: number = 0
): number {
  if (returns.length === 0) return 0;
  const avgReturn = calculateAverage(returns);
  const downsideReturns = returns.filter((r) => r < riskFreeRate);
  const downsideDeviation = calculateStandardDeviation(downsideReturns);
  if (downsideDeviation === 0) return 0;
  return (avgReturn - riskFreeRate) / downsideDeviation;
}

/**
 * Calculate Maximum Drawdown
 */
export function calculateMaxDrawdown(values: number[]): number {
  if (values.length === 0) return 0;
  let maxDrawdown = 0;
  let peak = values[0];

  for (let i = 1; i < values.length; i++) {
    if (values[i] > peak) {
      peak = values[i];
    } else {
      const drawdown = ((peak - values[i]) / peak) * 100;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }
  }

  return maxDrawdown;
}

/**
 * Calculate win rate
 */
export function calculateWinRate(trades: Array<{ profit: number }>): number {
  if (trades.length === 0) return 0;
  const wins = trades.filter((t) => t.profit > 0).length;
  return (wins / trades.length) * 100;
}

/**
 * Calculate average win
 */
export function calculateAverageWin(trades: Array<{ profit: number }>): number {
  const wins = trades.filter((t) => t.profit > 0);
  if (wins.length === 0) return 0;
  return calculateAverage(wins.map((t) => t.profit));
}

/**
 * Calculate average loss
 */
export function calculateAverageLoss(trades: Array<{ profit: number }>): number {
  const losses = trades.filter((t) => t.profit < 0);
  if (losses.length === 0) return 0;
  return calculateAverage(losses.map((t) => t.profit));
}

/**
 * Calculate profit factor
 */
export function calculateProfitFactor(trades: Array<{ profit: number }>): number {
  const grossProfit = trades
    .filter((t) => t.profit > 0)
    .reduce((sum, t) => sum + t.profit, 0);
  const grossLoss = Math.abs(
    trades.filter((t) => t.profit < 0).reduce((sum, t) => sum + t.profit, 0)
  );
  return grossLoss === 0 ? grossProfit : grossProfit / grossLoss;
}

/**
 * Calculate expected value
 */
export function calculateExpectedValue(
  winRate: number,
  averageWin: number,
  averageLoss: number
): number {
  return (winRate / 100) * averageWin + ((100 - winRate) / 100) * averageLoss;
}

/**
 * Calculate Kelly Criterion
 */
export function calculateKellyCriterion(
  winRate: number,
  averageWin: number,
  averageLoss: number
): number {
  const winProbability = winRate / 100;
  const lossProbability = 1 - winProbability;
  const winLossRatio = Math.abs(averageWin / averageLoss);
  return (winProbability * winLossRatio - lossProbability) / winLossRatio;
}

/**
 * Calculate Value at Risk (VaR) - Historical Method
 */
export function calculateVaRHistorical(
  returns: number[],
  confidenceLevel: number = 95
): number {
  if (returns.length === 0) return 0;
  const sorted = [...returns].sort((a, b) => a - b);
  const index = Math.floor((1 - confidenceLevel / 100) * sorted.length);
  return sorted[index];
}

/**
 * Calculate Value at Risk (VaR) - Parametric Method
 */
export function calculateVaRParametric(
  returns: number[],
  confidenceLevel: number = 95
): number {
  if (returns.length === 0) return 0;
  const mean = calculateAverage(returns);
  const stdDev = calculateStandardDeviation(returns);
  const zScore = getZScore(confidenceLevel);
  return mean - zScore * stdDev;
}

/**
 * Get Z-Score for confidence level
 */
function getZScore(confidenceLevel: number): number {
  const zScores: Record<number, number> = {
    90: 1.645,
    95: 1.96,
    99: 2.576,
  };
  return zScores[confidenceLevel] || 1.96;
}

/**
 * Calculate Herfindahl-Hirschman Index (HHI) for concentration
 */
export function calculateHHI(weights: number[]): number {
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (total === 0) return 0;
  const normalizedWeights = weights.map((w) => w / total);
  return normalizedWeights.reduce((sum, w) => sum + w * w, 0) * 10000;
}

/**
 * Calculate correlation coefficient between two arrays
 */
export function calculateCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length === 0) return 0;
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  return denominator === 0 ? 0 : numerator / denominator;
}
