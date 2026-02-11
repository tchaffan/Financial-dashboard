"use client";

import React from "react";
import type {
  PortfolioRiskMetrics as PortfolioRiskMetricsType,
  AssetAllocation,
} from "@/types/risk-management";

interface PortfolioRiskMetricsProps {
  metrics?: PortfolioRiskMetricsType;
}

export default function PortfolioRiskMetrics({
  metrics,
}: PortfolioRiskMetricsProps) {
  // Mock data if no metrics provided
  const mockMetrics: PortfolioRiskMetricsType = {
    portfolioValue: {
      totalValueUSD: 125000,
      totalValueBTC: 2.5,
      dailyChangeUSD: 1250,
      dailyChangePercent: 1.0,
      weeklyChangePercent: 3.5,
      monthlyChangePercent: 8.2,
      totalPnLUSD: 25000,
      totalPnLPercent: 25.0,
    },
    pnl: {
      daily: { absolute: 1250, percent: 1.0 },
      weekly: { absolute: 4250, percent: 3.5 },
      monthly: { absolute: 9500, percent: 8.2 },
      yearToDate: { absolute: 18500, percent: 17.4 },
      allTime: { absolute: 25000, percent: 25.0 },
    },
    tradingStats: {
      totalTrades: 156,
      winningTrades: 94,
      losingTrades: 62,
      winRate: 60.3,
      averageWin: 485,
      averageLoss: -295,
      profitFactor: 2.45,
      averageRiskPerTrade: 200,
      averageTradeDuration: 24,
    },
    drawdowns: {
      currentDrawdown: 2.5,
      currentDrawdownUSD: 3125,
      maxDrawdown: 12.3,
      maxDrawdownUSD: 15375,
      maxDrawdownDate: new Date("2025-12-15"),
      recoveryTimeHours: 72,
      averageDrawdown: 4.2,
      streakCount: 3,
      longestDrawdownHours: 120,
    },
    riskAdjustedMetrics: {
      sharpeRatio: 2.15,
      sortinoRatio: 2.85,
      calmarRatio: 1.75,
      riskOfRuin: 0.8,
      expectedValue: 85,
      kellyCriterion: 12.5,
      adjustedKelly: 8.3,
      var95: 2500,
      maxAdverseExcursion: 450,
      maxFavorableExcursion: 1200,
    },
    allocations: [
      {
        symbol: "BTC",
        name: "Bitcoin",
        amount: 1.5,
        valueUSD: 75000,
        percentage: 60,
        averageEntryPrice: 42000,
        unrealizedPnL: 12000,
        unrealizedPnLPercent: 19.0,
        volume24h: 28000000000,
        marketCap: 1400000000000,
      },
      {
        symbol: "ETH",
        name: "Ethereum",
        amount: 15,
        valueUSD: 37500,
        percentage: 30,
        averageEntryPrice: 2200,
        unrealizedPnL: 4500,
        unrealizedPnLPercent: 13.6,
        volume24h: 15000000000,
        marketCap: 450000000000,
      },
      {
        symbol: "SOL",
        name: "Solana",
        amount: 50,
        valueUSD: 7500,
        percentage: 6,
        averageEntryPrice: 130,
        unrealizedPnL: 1000,
        unrealizedPnLPercent: 15.4,
        volume24h: 3000000000,
        marketCap: 75000000000,
      },
      {
        symbol: "USDT",
        name: "Tether",
        amount: 5000,
        valueUSD: 5000,
        percentage: 4,
        averageEntryPrice: 1,
        unrealizedPnL: 0,
        unrealizedPnLPercent: 0,
      },
    ],
    lastUpdated: new Date(),
  };

  const data = metrics || mockMetrics;

  const getMetricColor = (value: number, isPositiveGood: boolean = true) => {
    if (isPositiveGood) {
      return value >= 0 ? "text-green-400" : "text-red-400";
    } else {
      return value <= 0 ? "text-green-400" : "text-red-400";
    }
  };

  const getRiskLevelColor = (value: number, thresholds: { good: number; warning: number }) => {
    if (value <= thresholds.good) return "text-green-400";
    if (value <= thresholds.warning) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="space-y-6">
      {/* Portfolio Value Overview */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Portfolio Value
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Total Value</div>
            <div className="text-2xl font-bold text-white">
              ${data.portfolioValue.totalValueUSD.toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {data.portfolioValue.totalValueBTC.toFixed(3)} BTC
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Daily Change</div>
            <div className={`text-2xl font-bold ${getMetricColor(data.portfolioValue.dailyChangeUSD)}`}>
              {data.portfolioValue.dailyChangeUSD >= 0 ? "+" : ""}
              ${data.portfolioValue.dailyChangeUSD.toLocaleString()}
            </div>
            <div className={`text-sm mt-1 ${getMetricColor(data.portfolioValue.dailyChangePercent)}`}>
              {data.portfolioValue.dailyChangePercent >= 0 ? "+" : ""}
              {data.portfolioValue.dailyChangePercent.toFixed(2)}%
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">All-Time P&L</div>
            <div className={`text-2xl font-bold ${getMetricColor(data.portfolioValue.totalPnLUSD)}`}>
              {data.portfolioValue.totalPnLUSD >= 0 ? "+" : ""}
              ${data.portfolioValue.totalPnLUSD.toLocaleString()}
            </div>
            <div className={`text-sm mt-1 ${getMetricColor(data.portfolioValue.totalPnLPercent)}`}>
              {data.portfolioValue.totalPnLPercent >= 0 ? "+" : ""}
              {data.portfolioValue.totalPnLPercent.toFixed(2)}%
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Monthly Change</div>
            <div className={`text-2xl font-bold ${getMetricColor(data.portfolioValue.monthlyChangePercent)}`}>
              {data.portfolioValue.monthlyChangePercent >= 0 ? "+" : ""}
              {data.portfolioValue.monthlyChangePercent.toFixed(2)}%
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Weekly: {data.portfolioValue.weeklyChangePercent >= 0 ? "+" : ""}
              {data.portfolioValue.weeklyChangePercent.toFixed(2)}%
            </div>
          </div>
        </div>
      </div>

      {/* Trading Statistics */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Trading Statistics
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Total Trades</div>
            <div className="text-2xl font-bold text-white">
              {data.tradingStats.totalTrades}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {data.tradingStats.winningTrades}W / {data.tradingStats.losingTrades}L
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Win Rate</div>
            <div className="text-2xl font-bold text-green-400">
              {data.tradingStats.winRate.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Breakeven: {((1 / (1 + data.tradingStats.profitFactor)) * 100).toFixed(1)}%
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Profit Factor</div>
            <div className="text-2xl font-bold text-blue-400">
              {data.tradingStats.profitFactor.toFixed(2)}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Avg Win: ${data.tradingStats.averageWin}
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Avg Trade Duration</div>
            <div className="text-2xl font-bold text-white">
              {data.tradingStats.averageTradeDuration}h
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Avg Risk: ${data.tradingStats.averageRiskPerTrade}
            </div>
          </div>
        </div>
      </div>

      {/* Drawdown Analysis */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
          </svg>
          Drawdown Analysis
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Current Drawdown</div>
            <div className={`text-2xl font-bold ${getRiskLevelColor(data.drawdowns.currentDrawdown, { good: 5, warning: 10 })}`}>
              {data.drawdowns.currentDrawdown.toFixed(2)}%
            </div>
            <div className="text-sm text-gray-500 mt-1">
              ${data.drawdowns.currentDrawdownUSD.toLocaleString()}
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Max Drawdown</div>
            <div className={`text-2xl font-bold ${getRiskLevelColor(data.drawdowns.maxDrawdown, { good: 10, warning: 20 })}`}>
              {data.drawdowns.maxDrawdown.toFixed(2)}%
            </div>
            <div className="text-sm text-gray-500 mt-1">
              ${data.drawdowns.maxDrawdownUSD.toLocaleString()}
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Recovery Time</div>
            <div className="text-2xl font-bold text-white">
              {data.drawdowns.recoveryTimeHours}h
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Longest: {data.drawdowns.longestDrawdownHours}h
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Drawdown Streak</div>
            <div className="text-2xl font-bold text-yellow-400">
              {data.drawdowns.streakCount}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Avg: {data.drawdowns.averageDrawdown.toFixed(2)}%
            </div>
          </div>
        </div>
      </div>

      {/* Risk-Adjusted Metrics */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          Risk-Adjusted Performance
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Sharpe Ratio</div>
            <div className="text-2xl font-bold text-green-400">
              {data.riskAdjustedMetrics.sharpeRatio.toFixed(2)}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Sortino: {data.riskAdjustedMetrics.sortinoRatio?.toFixed(2)}
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Calmar Ratio</div>
            <div className="text-2xl font-bold text-blue-400">
              {data.riskAdjustedMetrics.calmarRatio?.toFixed(2)}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Return / Max DD
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Risk of Ruin</div>
            <div className={`text-2xl font-bold ${getRiskLevelColor(data.riskAdjustedMetrics.riskOfRuin, { good: 1, warning: 5 })}`}>
              {data.riskAdjustedMetrics.riskOfRuin.toFixed(2)}%
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Expected Value: ${data.riskAdjustedMetrics.expectedValue}
            </div>
          </div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="text-sm text-gray-400 mb-1">Kelly Criterion</div>
            <div className="text-2xl font-bold text-yellow-400">
              {data.riskAdjustedMetrics.kellyCriterion?.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Adjusted: {data.riskAdjustedMetrics.adjustedKelly?.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {/* Asset Allocation */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          Asset Allocation
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-600">
                <th className="pb-3">Asset</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Value</th>
                <th className="pb-3">Allocation</th>
                <th className="pb-3">Avg Entry</th>
                <th className="pb-3">Unrealized P&L</th>
              </tr>
            </thead>
            <tbody>
              {data.allocations.map((asset) => (
                <tr key={asset.symbol} className="border-b border-gray-700">
                  <td className="py-3">
                    <div className="font-semibold text-white">{asset.symbol}</div>
                    <div className="text-sm text-gray-400">{asset.name}</div>
                  </td>
                  <td className="py-3 text-white">{asset.amount.toFixed(4)}</td>
                  <td className="py-3 text-white">${asset.valueUSD.toLocaleString()}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-600 rounded-full h-2">
                        <div
                          className="bg-cyan-500 h-2 rounded-full"
                          style={{ width: `${asset.percentage}%` }}
                        />
                      </div>
                      <span className="text-white">{asset.percentage}%</span>
                    </div>
                  </td>
                  <td className="py-3 text-white">${asset.averageEntryPrice.toFixed(2)}</td>
                  <td className="py-3">
                    <div className={getMetricColor(asset.unrealizedPnL)}>
                      {asset.unrealizedPnL >= 0 ? "+" : ""}
                      ${asset.unrealizedPnL.toLocaleString()}
                    </div>
                    <div className={`text-sm ${getMetricColor(asset.unrealizedPnLPercent)}`}>
                      {asset.unrealizedPnLPercent >= 0 ? "+" : ""}
                      {asset.unrealizedPnLPercent.toFixed(2)}%
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Last Updated */}
      <div className="text-center text-sm text-gray-500">
        Last updated: {data.lastUpdated.toLocaleString()}
      </div>
    </div>
  );
}
