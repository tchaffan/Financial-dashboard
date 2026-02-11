"use client";

import React, { useState } from "react";
import { TradeVisualization, EquityCurvePoint } from "@/types/performance-analytics";

interface TradeVisualizationProps {
  visualization?: TradeVisualization;
}

// Mock data defined outside component
const MOCK_NOW = Date.now();
const mockVisualization: TradeVisualization = {
  trades: [
    {
      tradeId: "1",
      entryTimestamp: new Date(MOCK_NOW - 86400000 * 30),
      exitTimestamp: new Date(MOCK_NOW - 86400000 * 29),
      entryPrice: 48500,
      exitPrice: 50250,
      pnl: 875,
      symbol: "BTC",
      direction: "long",
      positionSize: 0.5,
    },
    {
      tradeId: "2",
      entryTimestamp: new Date(MOCK_NOW - 86400000 * 28),
      exitTimestamp: new Date(MOCK_NOW - 86400000 * 27),
      entryPrice: 2650,
      exitPrice: 2580,
      pnl: 350,
      symbol: "ETH",
      direction: "short",
      positionSize: 5,
    },
    {
      tradeId: "3",
      entryTimestamp: new Date(MOCK_NOW - 86400000 * 26),
      exitTimestamp: new Date(MOCK_NOW - 86400000 * 25),
      entryPrice: 145,
      exitPrice: 152,
      pnl: 140,
      symbol: "SOL",
      direction: "long",
      positionSize: 20,
    },
    {
      tradeId: "4",
      entryTimestamp: new Date(MOCK_NOW - 86400000 * 24),
      exitTimestamp: new Date(MOCK_NOW - 86400000 * 23),
      entryPrice: 610,
      exitPrice: 595,
      pnl: -225,
      symbol: "BNB",
      direction: "long",
      positionSize: 15,
    },
    {
      tradeId: "5",
      entryTimestamp: new Date(MOCK_NOW - 86400000 * 22),
      exitTimestamp: new Date(MOCK_NOW - 86400000 * 21),
      entryPrice: 0.52,
      exitPrice: 0.55,
      pnl: 180,
      symbol: "XRP",
      direction: "long",
      positionSize: 6000,
    },
  ],
  equityCurve: [
    { timestamp: new Date(MOCK_NOW - 86400000 * 30), equity: 100000, cumulativePnL: 0, drawdownPercent: 0 },
    { timestamp: new Date(MOCK_NOW - 86400000 * 29), equity: 100875, cumulativePnL: 875, drawdownPercent: 0 },
    { timestamp: new Date(MOCK_NOW - 86400000 * 28), equity: 100875, cumulativePnL: 875, drawdownPercent: 0 },
    { timestamp: new Date(MOCK_NOW - 86400000 * 27), equity: 101225, cumulativePnL: 1225, drawdownPercent: 0 },
    { timestamp: new Date(MOCK_NOW - 86400000 * 26), equity: 101225, cumulativePnL: 1225, drawdownPercent: 0 },
    { timestamp: new Date(MOCK_NOW - 86400000 * 25), equity: 101365, cumulativePnL: 1365, drawdownPercent: 0 },
    { timestamp: new Date(MOCK_NOW - 86400000 * 24), equity: 101365, cumulativePnL: 1365, drawdownPercent: 0 },
    { timestamp: new Date(MOCK_NOW - 86400000 * 23), equity: 101140, cumulativePnL: 1140, drawdownPercent: 0.22 },
    { timestamp: new Date(MOCK_NOW - 86400000 * 22), equity: 101140, cumulativePnL: 1140, drawdownPercent: 0.22 },
    { timestamp: new Date(MOCK_NOW - 86400000 * 21), equity: 101320, cumulativePnL: 1320, drawdownPercent: 0 },
  ],
  cumulativePnLBySymbol: [
    {
      symbol: "BTC",
      data: [
        { timestamp: new Date(MOCK_NOW - 86400000 * 30), pnl: 0 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 29), pnl: 875 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 21), pnl: 875 },
      ],
    },
    {
      symbol: "ETH",
      data: [
        { timestamp: new Date(MOCK_NOW - 86400000 * 30), pnl: 0 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 28), pnl: 0 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 27), pnl: 350 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 21), pnl: 350 },
      ],
    },
    {
      symbol: "SOL",
      data: [
        { timestamp: new Date(MOCK_NOW - 86400000 * 30), pnl: 0 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 26), pnl: 0 },
        { timestamp: new Date(MOCK_NOW - 86400064 * 25), pnl: 140 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 21), pnl: 140 },
      ],
    },
    {
      symbol: "BNB",
      data: [
        { timestamp: new Date(MOCK_NOW - 86400000 * 30), pnl: 0 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 24), pnl: 0 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 23), pnl: -225 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 21), pnl: -225 },
      ],
    },
    {
      symbol: "XRP",
      data: [
        { timestamp: new Date(MOCK_NOW - 86400000 * 30), pnl: 0 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 22), pnl: 0 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 21), pnl: 180 },
        { timestamp: new Date(MOCK_NOW - 86400000 * 21), pnl: 180 },
      ],
    },
  ],
  pnlDistribution: [
    { range: "< -$500", count: 1, percentage: 20 },
    { range: "$0 - $500", count: 2, percentage: 40 },
    { range: "$500 - $1000", count: 2, percentage: 40 },
  ],
  streaks: [
    { type: "win", length: 3, startDate: new Date(MOCK_NOW - 86400000 * 30), endDate: new Date(MOCK_NOW - 86400000 * 25), pnl: 1365 },
    { type: "loss", length: 1, startDate: new Date(MOCK_NOW - 86400000 * 24), endDate: new Date(MOCK_NOW - 86400000 * 23), pnl: -225 },
    { type: "win", length: 1, startDate: new Date(MOCK_NOW - 86400000 * 22), endDate: new Date(MOCK_NOW - 86400000 * 21), pnl: 180 },
  ],
  lastUpdated: new Date(),
};

export default function TradeVisualizationComponent({
  visualization,
}: TradeVisualizationProps) {
  const [activeView, setActiveView] = useState<"equity" | "pnl" | "distribution" | "streaks">("equity");

  const data = visualization || mockVisualization;

  const getPnLColor = (pnl: number) => {
    return pnl >= 0 ? "text-green-400" : "text-red-400";
  };

  const getBarColor = (pnl: number) => {
    return pnl >= 0 ? "bg-green-500" : "bg-red-500";
  };

  const maxEquity = Math.max(...data.equityCurve.map((p) => p.equity));
  const minEquity = Math.min(...data.equityCurve.map((p) => p.equity));
  const equityRange = maxEquity - minEquity;

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
        </svg>
        Trade Visualization
      </h3>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 bg-gray-700 rounded-lg p-1 mb-6">
        <button
          onClick={() => setActiveView("equity")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeView === "equity" ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          Equity Curve
        </button>
        <button
          onClick={() => setActiveView("pnl")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeView === "pnl" ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          P&L by Symbol
        </button>
        <button
          onClick={() => setActiveView("distribution")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeView === "distribution" ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          Distribution
        </button>
        <button
          onClick={() => setActiveView("streaks")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeView === "streaks" ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          Streaks
        </button>
      </div>

      {/* Content */}
      {activeView === "equity" && (
        <div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600 mb-4">
            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="text-sm text-gray-400">Current Equity</div>
                <div className="text-2xl font-bold text-white">
                  ${data.equityCurve[data.equityCurve.length - 1].equity.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Total P&L</div>
                <div className={`text-2xl font-bold ${getPnLColor(data.equityCurve[data.equityCurve.length - 1].cumulativePnL)}`}>
                  ${data.equityCurve[data.equityCurve.length - 1].cumulativePnL.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Max Drawdown</div>
                <div className="text-2xl font-bold text-red-400">
                  {Math.max(...data.equityCurve.map((p) => p.drawdownPercent)).toFixed(2)}%
                </div>
              </div>
            </div>

            {/* Simple Equity Curve Visualization */}
            <div className="relative h-64 bg-gray-800 rounded-lg p-4">
              <div className="absolute inset-0 flex items-end justify-between px-4 pb-8 pt-4">
                {data.equityCurve.map((point, index) => {
                  const height = ((point.equity - minEquity) / equityRange) * 100;
                  return (
                    <div
                      key={index}
                      className="flex flex-col items-center flex-1 mx-1"
                    >
                      <div
                        className={`w-full rounded-t transition-all ${point.cumulativePnL >= 0 ? "bg-green-500" : "bg-red-500"}`}
                        style={{ height: `${Math.max(height, 5)}%` }}
                      />
                      <div className="text-xs text-gray-400 mt-2">
                        {point.timestamp.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Recent Trades */}
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-lg font-semibold text-gray-300 mb-4">Recent Trades</h4>
            <div className="space-y-2">
              {data.trades.slice(0, 5).map((trade) => (
                <div key={trade.tradeId} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold ${
                      trade.direction === "long" ? "bg-green-600" : "bg-red-600"
                    }`}>
                      {trade.direction === "long" ? "L" : "S"}
                    </div>
                    <div>
                      <div className="text-white font-medium">{trade.symbol}</div>
                      <div className="text-xs text-gray-400">
                        {trade.entryTimestamp.toLocaleDateString()} - {trade.exitTimestamp.toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className={`text-lg font-bold ${getPnLColor(trade.pnl)}`}>
                    ${trade.pnl.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeView === "pnl" && (
        <div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-lg font-semibold text-gray-300 mb-4">Cumulative P&L by Symbol</h4>
            <div className="space-y-4">
              {data.cumulativePnLBySymbol.map((symbolData) => {
                const finalPnL = symbolData.data[symbolData.data.length - 1].pnl;
                const maxPnL = Math.max(...data.cumulativePnLBySymbol.map((s) => Math.abs(s.data[s.data.length - 1].pnl)));
                const barWidth = (Math.abs(finalPnL) / maxPnL) * 100;
                
                return (
                  <div key={symbolData.symbol}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium">{symbolData.symbol}</span>
                      <span className={`font-bold ${getPnLColor(finalPnL)}`}>
                        ${finalPnL.toFixed(2)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-4">
                      <div
                        className={`h-4 rounded-full ${getBarColor(finalPnL)}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeView === "distribution" && (
        <div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-lg font-semibold text-gray-300 mb-4">P&L Distribution</h4>
            <div className="space-y-4">
              {data.pnlDistribution.map((item) => (
                <div key={item.range}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium">{item.range}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-gray-400">{item.count} trades</span>
                      <span className="text-white font-bold">{item.percentage}%</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-4">
                    <div
                      className="h-4 rounded-full bg-indigo-500"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeView === "streaks" && (
        <div>
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-lg font-semibold text-gray-300 mb-4">Win/Loss Streaks</h4>
            <div className="space-y-3">
              {data.streaks.map((streak, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${
                    streak.type === "win"
                      ? "bg-green-900/20 border-green-600"
                      : "bg-red-900/20 border-red-600"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        streak.type === "win" ? "bg-green-600" : "bg-red-600"
                      }`}>
                        {streak.type === "win" ? "W" : "L"}
                      </div>
                      <div>
                        <div className="text-white font-semibold capitalize">
                          {streak.type} Streak
                        </div>
                        <div className="text-sm text-gray-400">
                          {streak.length} trade{streak.length > 1 ? "s" : ""}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xl font-bold ${getPnLColor(streak.pnl)}`}>
                      ${streak.pnl.toFixed(2)}
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {streak.startDate.toLocaleDateString()} - {streak.endDate.toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Last Updated */}
      <div className="mt-6 text-center text-sm text-gray-500">
        Last updated: {data.lastUpdated.toLocaleString()}
      </div>
    </div>
  );
}
