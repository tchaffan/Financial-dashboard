"use client";

import { useMemo, useCallback } from 'react';
import { useStore } from '../store';

export interface PositionSizingInput {
  accountBalance: number;
  riskPercentage: number;
  entryPrice: number;
  stopLossPrice: number;
  leverage?: number;
}

export interface PositionSizingResult {
  positionSize: number;
  riskAmount: number;
  requiredMargin: number;
  liquidationPrice: number;
  riskRewardRatio?: number;
}

export interface RiskRewardInput {
  entryPrice: number;
  stopLossPrice: number;
  takeProfitPrices: number[];
}

export interface RiskRewardResult {
  riskAmount: number;
  rewardAmount: number;
  riskRewardRatio: number;
  breakevenWinRate: number;
  partialTargets: Array<{ price: number; reward: number; ratio: number }>;
}

export function useRiskCalculator() {
  const riskPerTrade = useStore((state) => state.riskPerTrade);
  const dailyLossLimit = useStore((state) => state.dailyLossLimit);
  const maxDrawdownLimit = useStore((state) => state.maxDrawdownLimit);
  const metrics = useStore((state) => state.metrics);

  // Calculate position size based on risk
  const calculatePositionSize = useCallback(
    (input: PositionSizingInput): PositionSizingResult => {
      const { accountBalance, riskPercentage, entryPrice, stopLossPrice, leverage = 1 } = input;

      // Calculate risk amount
      const riskAmount = accountBalance * (riskPercentage / 100);

      // Calculate price difference
      const priceDiff = Math.abs(entryPrice - stopLossPrice);

      // Calculate position size (in base currency)
      const positionSize = riskAmount / priceDiff;

      // Calculate required margin
      const positionValue = positionSize * entryPrice;
      const requiredMargin = positionValue / leverage;

      // Calculate liquidation price (simplified)
      const liquidationPrice = entryPrice * (1 - (1 / leverage) * (riskPercentage / 100));

      return {
        positionSize,
        riskAmount,
        requiredMargin,
        liquidationPrice,
      };
    },
    []
  );

  // Calculate risk/reward ratio
  const calculateRiskReward = useCallback(
    (input: RiskRewardInput): RiskRewardResult => {
      const { entryPrice, stopLossPrice, takeProfitPrices } = input;

      const riskAmount = Math.abs(entryPrice - stopLossPrice);
      const rewardAmount = takeProfitPrices.length > 0
        ? takeProfitPrices.reduce((sum, tp) => sum + Math.abs(tp - entryPrice), 0) / takeProfitPrices.length
        : 0;

      const riskRewardRatio = riskAmount > 0 ? rewardAmount / riskAmount : 0;
      const breakevenWinRate = riskRewardRatio > 0 ? 1 / (1 + riskRewardRatio) : 0;

      const partialTargets = takeProfitPrices.map((price) => ({
        price,
        reward: Math.abs(price - entryPrice),
        ratio: riskAmount > 0 ? Math.abs(price - entryPrice) / riskAmount : 0,
      }));

      return {
        riskAmount,
        rewardAmount,
        riskRewardRatio,
        breakevenWinRate,
        partialTargets,
      };
    },
    []
  );

  // Calculate Value at Risk (VaR)
  const calculateVaR = useCallback(
    (confidenceLevel: number = 0.95, timeHorizon: number = 1): number => {
      // Simplified VaR calculation using historical simulation approach
      // In production, this would use actual historical returns
      const dailyVolatility = 0.02; // 2% daily volatility (example)
      const zScore = confidenceLevel === 0.95 ? 1.645 : confidenceLevel === 0.99 ? 2.326 : 1.645;
      
      const portfolioValue = metrics.totalEquity;
      const varValue = portfolioValue * dailyVolatility * zScore * Math.sqrt(timeHorizon);
      
      return varValue;
    },
    [metrics.totalEquity]
  );

  // Calculate concentration risk
  const calculateConcentration = useCallback(
    (positions: Array<{ symbol: string; value: number }>): Record<string, number> => {
      const totalValue = positions.reduce((sum, pos) => sum + pos.value, 0);
      
      return positions.reduce((acc, pos) => {
        acc[pos.symbol] = totalValue > 0 ? (pos.value / totalValue) * 100 : 0;
        return acc;
      }, {} as Record<string, number>);
    },
    []
  );

  // Check if trade is within risk limits
  const isWithinRiskLimits = useCallback(
    (riskAmount: number): boolean => {
      const dailyPnL = metrics.dailyPnL;
      const remainingDailyLoss = dailyLossLimit - Math.min(0, dailyPnL);
      
      return riskAmount <= remainingDailyLoss && riskAmount <= metrics.totalEquity * riskPerTrade;
    },
    [dailyLossLimit, riskPerTrade, metrics.dailyPnL, metrics.totalEquity]
  );

  // Calculate margin level
  const calculateMarginLevel = useCallback(
    (usedMargin: number, equity: number): number => {
      return usedMargin > 0 ? (equity / usedMargin) * 100 : 0;
    },
    []
  );

  // Calculate drawdown
  const calculateDrawdown = useCallback(
    (currentEquity: number, peakEquity: number): number => {
      return peakEquity > 0 ? ((peakEquity - currentEquity) / peakEquity) * 100 : 0;
    },
    []
  );

  // Get risk summary
  const riskSummary = useMemo(() => {
    const var95 = calculateVaR(0.95, 1);
    const var99 = calculateVaR(0.99, 1);
    const marginLevel = calculateMarginLevel(metrics.usedMargin, metrics.totalEquity);
    const drawdown = calculateDrawdown(metrics.totalEquity, metrics.totalEquity + metrics.maxDrawdown);

    return {
      var95,
      var99,
      marginLevel,
      drawdown,
      dailyLossRemaining: dailyLossLimit - Math.min(0, metrics.dailyPnL),
      maxDrawdownRemaining: (metrics.totalEquity * maxDrawdownLimit) - Math.abs(metrics.openDrawdown),
      isMarginCall: marginLevel < 100,
      isLiquidation: marginLevel < 50,
    };
  }, [
    calculateVaR,
    calculateMarginLevel,
    calculateDrawdown,
    metrics,
    dailyLossLimit,
    maxDrawdownLimit,
  ]);

  return {
    calculatePositionSize,
    calculateRiskReward,
    calculateVaR,
    calculateConcentration,
    isWithinRiskLimits,
    calculateMarginLevel,
    calculateDrawdown,
    riskSummary,
    riskPerTrade,
    dailyLossLimit,
    maxDrawdownLimit,
  };
}
