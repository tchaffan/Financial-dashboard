import { describe, it, expect } from "vitest";
import {
  calculatePercentageChange,
  calculateAverage,
  calculateMedian,
  calculateStandardDeviation,
  calculateVariance,
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateBollingerBands,
  calculateMACD,
  calculateVWAP,
  calculatePositionSize,
  calculateRiskRewardRatio,
  calculateProfitLoss,
  calculateProfitLossPercentage,
  calculatePortfolioValue,
  calculatePortfolioReturn,
  calculateAnnualizedReturn,
  calculateSharpeRatio,
  calculateSortinoRatio,
  calculateMaxDrawdown,
  calculateWinRate,
  calculateAverageWin,
  calculateAverageLoss,
  calculateProfitFactor,
  calculateExpectedValue,
  calculateKellyCriterion,
  calculateVaRHistorical,
  calculateVaRParametric,
  calculateHHI,
  calculateCorrelation,
} from "./calculations";

describe("calculatePercentageChange", () => {
  it("should calculate positive percentage change", () => {
    expect(calculatePercentageChange(100, 150)).toBe(50);
  });

  it("should calculate negative percentage change", () => {
    expect(calculatePercentageChange(100, 50)).toBe(-50);
  });

  it("should handle zero old value with positive new value", () => {
    expect(calculatePercentageChange(0, 100)).toBe(100);
  });

  it("should handle zero old value with zero new value", () => {
    expect(calculatePercentageChange(0, 0)).toBe(0);
  });

  it("should handle zero old value with negative new value", () => {
    expect(calculatePercentageChange(0, -50)).toBe(0);
  });
});

describe("calculateAverage", () => {
  it("should calculate average correctly", () => {
    expect(calculateAverage([1, 2, 3, 4, 5])).toBe(3);
  });

  it("should handle empty array", () => {
    expect(calculateAverage([])).toBe(0);
  });

  it("should handle single element", () => {
    expect(calculateAverage([5])).toBe(5);
  });
});

describe("calculateMedian", () => {
  it("should calculate median for odd number of elements", () => {
    expect(calculateMedian([1, 2, 3, 4, 5])).toBe(3);
  });

  it("should calculate median for even number of elements", () => {
    expect(calculateMedian([1, 2, 3, 4])).toBe(2.5);
  });

  it("should handle empty array", () => {
    expect(calculateMedian([])).toBe(0);
  });

  it("should handle unsorted array", () => {
    expect(calculateMedian([5, 1, 3, 2, 4])).toBe(3);
  });
});

describe("calculateStandardDeviation", () => {
  it("should calculate standard deviation", () => {
    expect(calculateStandardDeviation([2, 4, 4, 4, 5, 5, 7, 9])).toBe(2);
  });

  it("should handle empty array", () => {
    expect(calculateStandardDeviation([])).toBe(0);
  });
});

describe("calculateVariance", () => {
  it("should calculate variance", () => {
    expect(calculateVariance([2, 4, 4, 4, 5, 5, 7, 9])).toBe(4);
  });

  it("should handle empty array", () => {
    expect(calculateVariance([])).toBe(0);
  });
});

describe("calculateSMA", () => {
  it("should calculate SMA", () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = calculateSMA(values, 3);
    expect(result).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("should return empty array when values length is less than period", () => {
    expect(calculateSMA([1, 2], 5)).toEqual([]);
  });
});

describe("calculateEMA", () => {
  it("should calculate EMA", () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = calculateEMA(values, 5);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should return empty array when values length is less than period", () => {
    expect(calculateEMA([1, 2], 5)).toEqual([]);
  });
});

describe("calculateRSI", () => {
  it("should calculate RSI", () => {
    const values = [100, 102, 101, 103, 105, 104, 106, 108, 107, 109, 110, 108, 111, 113, 112];
    const result = calculateRSI(values, 14);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should return empty array when insufficient data", () => {
    expect(calculateRSI([100, 101], 14)).toEqual([]);
  });
});

describe("calculateBollingerBands", () => {
  it("should calculate Bollinger Bands", () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
    const result = calculateBollingerBands(values, 20, 2);
    expect(result.middle.length).toBeGreaterThan(0);
    expect(result.upper.length).toBe(result.middle.length);
    expect(result.lower.length).toBe(result.middle.length);
  });
});

describe("calculateMACD", () => {
  it("should calculate MACD", () => {
    const values = Array.from({ length: 50 }, (_, i) => 100 + Math.sin(i * 0.1) * 10);
    const result = calculateMACD(values);
    // MACD needs at least slowPeriod + signalPeriod data points
    expect(result.macd.length).toBeGreaterThan(0);
  });
});

describe("calculateVWAP", () => {
  it("should calculate VWAP", () => {
    const prices = [100, 101, 102, 103, 104];
    const volumes = [1000, 2000, 1500, 3000, 2500];
    const result = calculateVWAP(prices, volumes);
    expect(result.length).toBe(5);
  });

  it("should return empty array for mismatched lengths", () => {
    expect(calculateVWAP([1, 2], [1])).toEqual([]);
  });

  it("should return empty array for empty input", () => {
    expect(calculateVWAP([], [])).toEqual([]);
  });
});

describe("calculatePositionSize", () => {
  it("should calculate position size", () => {
    // 10000 * 2% = 200 risk amount, 200 / 50 = 4
    const result = calculatePositionSize(10000, 2, 50);
    expect(result).toBe(4);
  });

  it("should handle zero stop loss distance (returns Infinity)", () => {
    // Division by zero returns Infinity
    expect(calculatePositionSize(10000, 2, 0)).toBe(Infinity);
  });
});

describe("calculateRiskRewardRatio", () => {
  it("should calculate risk/reward ratio", () => {
    expect(calculateRiskRewardRatio(100, 90, 120)).toBe(2);
  });

  it("should handle zero risk", () => {
    expect(calculateRiskRewardRatio(100, 100, 120)).toBe(0);
  });
});

describe("calculateProfitLoss", () => {
  it("should calculate profit for buy side", () => {
    expect(calculateProfitLoss(100, 150, 10, "buy")).toBe(500);
  });

  it("should calculate profit for sell side", () => {
    expect(calculateProfitLoss(150, 100, 10, "sell")).toBe(500);
  });

  it("should calculate loss for buy side", () => {
    expect(calculateProfitLoss(150, 100, 10, "buy")).toBe(-500);
  });
});

describe("calculateProfitLossPercentage", () => {
  it("should calculate profit percentage for buy", () => {
    expect(calculateProfitLossPercentage(100, 150, "buy")).toBe(50);
  });

  it("should calculate loss percentage for buy", () => {
    expect(calculateProfitLossPercentage(100, 50, "buy")).toBe(-50);
  });

  it("should calculate profit percentage for sell", () => {
    expect(calculateProfitLossPercentage(100, 150, "sell")).toBe(-50);
  });
});

describe("calculatePortfolioValue", () => {
  it("should calculate total portfolio value", () => {
    const positions = [
      { quantity: 10, currentPrice: 100 },
      { quantity: 5, currentPrice: 200 },
    ];
    expect(calculatePortfolioValue(positions)).toBe(2000);
  });

  it("should handle empty positions", () => {
    expect(calculatePortfolioValue([])).toBe(0);
  });
});

describe("calculatePortfolioReturn", () => {
  it("should calculate portfolio return", () => {
    expect(calculatePortfolioReturn(1000, 1500)).toBe(50);
  });

  it("should handle zero initial value", () => {
    expect(calculatePortfolioReturn(0, 1500)).toBe(0);
  });
});

describe("calculateAnnualizedReturn", () => {
  it("should calculate annualized return", () => {
    const result = calculateAnnualizedReturn(50, 365);
    expect(result).toBeGreaterThan(0);
  });

  it("should handle zero days", () => {
    expect(calculateAnnualizedReturn(50, 0)).toBe(0);
  });
});

describe("calculateSharpeRatio", () => {
  it("should calculate Sharpe ratio", () => {
    const returns = [0.1, 0.05, 0.08, 0.12, 0.07];
    const result = calculateSharpeRatio(returns);
    expect(result).toBeDefined();
  });

  it("should handle empty array", () => {
    expect(calculateSharpeRatio([])).toBe(0);
  });
});

describe("calculateSortinoRatio", () => {
  it("should calculate Sortino ratio", () => {
    const returns = [0.1, 0.05, 0.08, 0.12, 0.07];
    const result = calculateSortinoRatio(returns);
    expect(result).toBeDefined();
  });

  it("should handle empty array", () => {
    expect(calculateSortinoRatio([])).toBe(0);
  });
});

describe("calculateMaxDrawdown", () => {
  it("should calculate maximum drawdown", () => {
    const values = [100, 90, 95, 85, 110, 105, 80, 120];
    expect(calculateMaxDrawdown(values)).toBeGreaterThan(0);
  });

  it("should handle empty array", () => {
    expect(calculateMaxDrawdown([])).toBe(0);
  });
});

describe("calculateWinRate", () => {
  it("should calculate win rate", () => {
    const trades = [{ profit: 100 }, { profit: -50 }, { profit: 200 }, { profit: -30 }];
    expect(calculateWinRate(trades)).toBe(50);
  });

  it("should handle empty array", () => {
    expect(calculateWinRate([])).toBe(0);
  });
});

describe("calculateAverageWin", () => {
  it("should calculate average win", () => {
    const trades = [{ profit: 100 }, { profit: -50 }, { profit: 200 }];
    expect(calculateAverageWin(trades)).toBe(150);
  });

  it("should handle no winning trades", () => {
    const trades = [{ profit: -50 }, { profit: -30 }];
    expect(calculateAverageWin(trades)).toBe(0);
  });
});

describe("calculateAverageLoss", () => {
  it("should calculate average loss", () => {
    const trades = [{ profit: 100 }, { profit: -50 }, { profit: 200 }];
    expect(calculateAverageLoss(trades)).toBe(-50);
  });

  it("should handle no losing trades", () => {
    const trades = [{ profit: 100 }, { profit: 200 }];
    expect(calculateAverageLoss(trades)).toBe(0);
  });
});

describe("calculateProfitFactor", () => {
  it("should calculate profit factor", () => {
    const trades = [{ profit: 100 }, { profit: -50 }, { profit: 200 }, { profit: -25 }];
    expect(calculateProfitFactor(trades)).toBe(4);
  });

  it("should handle no losing trades", () => {
    const trades = [{ profit: 100 }, { profit: 200 }];
    expect(calculateProfitFactor(trades)).toBe(300);
  });
});

describe("calculateExpectedValue", () => {
  it("should calculate expected value", () => {
    expect(calculateExpectedValue(50, 100, -50)).toBe(25);
  });
});

describe("calculateKellyCriterion", () => {
  it("should calculate Kelly Criterion", () => {
    const result = calculateKellyCriterion(50, 100, 50);
    expect(result).toBeDefined();
  });
});

describe("calculateVaRHistorical", () => {
  it("should calculate historical VaR", () => {
    const returns = [0.1, 0.05, -0.02, -0.05, 0.08, 0.03, -0.01, 0.06];
    const result = calculateVaRHistorical(returns, 95);
    expect(result).toBeDefined();
  });

  it("should handle empty array", () => {
    expect(calculateVaRHistorical([])).toBe(0);
  });
});

describe("calculateVaRParametric", () => {
  it("should calculate parametric VaR", () => {
    const returns = [0.1, 0.05, -0.02, -0.05, 0.08, 0.03, -0.01, 0.06];
    const result = calculateVaRParametric(returns, 95);
    expect(result).toBeDefined();
  });

  it("should handle empty array", () => {
    expect(calculateVaRParametric([])).toBe(0);
  });
});

describe("calculateHHI", () => {
  it("should calculate HHI", () => {
    expect(calculateHHI([0.5, 0.3, 0.2])).toBeGreaterThan(0);
  });

  it("should handle empty array", () => {
    expect(calculateHHI([])).toBe(0);
  });

  it("should handle zero weights", () => {
    expect(calculateHHI([0])).toBe(0);
  });
});

describe("calculateCorrelation", () => {
  it("should calculate correlation", () => {
    const x = [1, 2, 3, 4, 5];
    const y = [2, 4, 5, 4, 5];
    const result = calculateCorrelation(x, y);
    expect(result).toBeDefined();
  });

  it("should handle empty arrays", () => {
    expect(calculateCorrelation([], [])).toBe(0);
  });

  it("should handle mismatched lengths", () => {
    expect(calculateCorrelation([1, 2, 3], [1, 2])).toBe(0);
  });
});
