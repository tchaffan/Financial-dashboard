"use client";

import React, { useState } from "react";
import { AttributionAnalysis, SymbolAttribution, TimePeriodAttribution, ReasonAttribution } from "@/types/performance-analytics";

interface AttributionAnalysisProps {
  attribution?: AttributionAnalysis;
}

// Mock data defined outside component
const MOCK_NOW = Date.now();
const mockAttribution: AttributionAnalysis = {
  bySymbol: [
    { symbol: "BTC", tradeCount: 45, totalPnL: 12500, winRate: 62.2, averagePnL: 277.78, contributionPercent: 45.5, bestTrade: 2500, worstTrade: -800 },
    { symbol: "ETH", tradeCount: 38, totalPnL: 8750, winRate: 57.9, averagePnL: 230.26, contributionPercent: 31.8, bestTrade: 1800, worstTrade: -650 },
    { symbol: "SOL", tradeCount: 28, totalPnL: 4200, winRate: 53.6, averagePnL: 150.00, contributionPercent: 15.3, bestTrade: 1200, worstTrade: -400 },
    { symbol: "BNB", tradeCount: 15, totalPnL: 1250, winRate: 46.7, averagePnL: 83.33, contributionPercent: 4.5, bestTrade: 500, worstTrade: -300 },
    { symbol: "XRP", tradeCount: 12, totalPnL: 800, winRate: 50.0, averagePnL: 66.67, contributionPercent: 2.9, bestTrade: 350, worstTrade: -200 },
  ],
  byTimePeriod: [
    { period: "This Week", startDate: new Date(MOCK_NOW - 604800000), endDate: new Date(), tradeCount: 18, totalPnL: 3200, winRate: 61.1, averagePnL: 177.78, returnPercent: 2.8 },
    { period: "Last Week", startDate: new Date(MOCK_NOW - 1209600000), endDate: new Date(MOCK_NOW - 604800000), tradeCount: 22, totalPnL: 4100, winRate: 54.5, averagePnL: 186.36, returnPercent: 3.6 },
    { period: "This Month", startDate: new Date(MOCK_NOW - 2592000000), endDate: new Date(), tradeCount: 85, totalPnL: 18500, winRate: 58.8, averagePnL: 217.65, returnPercent: 16.2 },
    { period: "Last Month", startDate: new Date(MOCK_NOW - 5184000000), endDate: new Date(MOCK_NOW - 2592000000), tradeCount: 78, totalPnL: 14200, winRate: 55.1, averagePnL: 182.05, returnPercent: 12.4 },
  ],
    byReason: [
      { reason: "breakout", tradeCount: 35, totalPnL: 8750, winRate: 65.7, averagePnL: 250.00, successRate: 65.7 },
      { reason: "trend_following", tradeCount: 42, totalPnL: 9450, winRate: 59.5, averagePnL: 225.00, successRate: 59.5 },
      { reason: "pullback", tradeCount: 28, totalPnL: 4200, winRate: 53.6, averagePnL: 150.00, successRate: 53.6 },
      { reason: "support_resistance", tradeCount: 22, totalPnL: 2800, winRate: 50.0, averagePnL: 127.27, successRate: 50.0 },
      { reason: "mean_reversion", tradeCount: 11, totalPnL: 800, winRate: 45.5, averagePnL: 72.73, successRate: 45.5 },
    ],
    byMarketCondition: [
      { trend: "bullish", volatility: "low", tradeCount: 18, totalPnL: 4200, winRate: 66.7, averagePnL: 233.33 },
      { trend: "bullish", volatility: "medium", tradeCount: 25, totalPnL: 5800, winRate: 60.0, averagePnL: 232.00 },
      { trend: "bullish", volatility: "high", tradeCount: 15, totalPnL: 3200, winRate: 53.3, averagePnL: 213.33 },
      { trend: "bearish", volatility: "low", tradeCount: 12, totalPnL: 1800, winRate: 58.3, averagePnL: 150.00 },
      { trend: "bearish", volatility: "medium", tradeCount: 20, totalPnL: 3800, winRate: 55.0, averagePnL: 190.00 },
      { trend: "bearish", volatility: "high", tradeCount: 14, totalPnL: 2100, winRate: 42.9, averagePnL: 150.00 },
      { trend: "sideways", volatility: "low", tradeCount: 10, totalPnL: 800, winRate: 40.0, averagePnL: 80.00 },
      { trend: "sideways", volatility: "medium", tradeCount: 15, totalPnL: 1200, winRate: 46.7, averagePnL: 80.00 },
      { trend: "sideways", volatility: "high", tradeCount: 8, totalPnL: 400, winRate: 37.5, averagePnL: 50.00 },
    ],
    byTimeOfDay: [
      { period: "Asian Session", startHour: 0, endHour: 8, tradeCount: 12, totalPnL: 1800, winRate: 50.0, averagePnL: 150.00 },
      { period: "London Open", startHour: 8, endHour: 12, tradeCount: 28, totalPnL: 5600, winRate: 60.7, averagePnL: 200.00 },
      { period: "London Session", startHour: 12, endHour: 16, tradeCount: 35, totalPnL: 7700, winRate: 62.9, averagePnL: 220.00 },
      { period: "NY Open", startHour: 16, endHour: 20, tradeCount: 42, totalPnL: 9450, winRate: 59.5, averagePnL: 225.00 },
      { period: "NY Session", startHour: 20, endHour: 24, tradeCount: 18, totalPnL: 3600, winRate: 55.6, averagePnL: 200.00 },
    ],
    lastUpdated: new Date(),
  };

export default function AttributionAnalysisComponent({
  attribution,
}: AttributionAnalysisProps) {
  const [activeTab, setActiveTab] = useState<"symbol" | "time" | "reason" | "market" | "timeOfDay">("symbol");

  const data = attribution || mockAttribution;

  const getPnLColor = (pnl: number) => {
    return pnl >= 0 ? "text-green-400" : "text-red-400";
  };

  const getWinRateColor = (winRate: number) => {
    if (winRate >= 60) return "text-green-400";
    if (winRate >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Attribution Analysis
      </h3>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 bg-gray-700 rounded-lg p-1 mb-6">
        <button
          onClick={() => setActiveTab("symbol")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "symbol" ? "bg-teal-600 text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          By Symbol
        </button>
        <button
          onClick={() => setActiveTab("time")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "time" ? "bg-teal-600 text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          By Time Period
        </button>
        <button
          onClick={() => setActiveTab("reason")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "reason" ? "bg-teal-600 text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          By Reason
        </button>
        <button
          onClick={() => setActiveTab("market")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "market" ? "bg-teal-600 text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          By Market
        </button>
        <button
          onClick={() => setActiveTab("timeOfDay")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "timeOfDay" ? "bg-teal-600 text-white" : "text-gray-400 hover:text-white"
          }`}
        >
          By Time of Day
        </button>
      </div>

      {/* Content */}
      {activeTab === "symbol" && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-600">
                <th className="pb-3">Symbol</th>
                <th className="pb-3">Trades</th>
                <th className="pb-3">Win Rate</th>
                <th className="pb-3">Avg P&L</th>
                <th className="pb-3">Total P&L</th>
                <th className="pb-3">Contribution</th>
                <th className="pb-3">Best</th>
                <th className="pb-3">Worst</th>
              </tr>
            </thead>
            <tbody>
              {data.bySymbol.map((item) => (
                <tr key={item.symbol} className="border-b border-gray-700">
                  <td className="py-3 font-semibold text-white">{item.symbol}</td>
                  <td className="py-3 text-white">{item.tradeCount}</td>
                  <td className={`py-3 ${getWinRateColor(item.winRate)}`}>{item.winRate.toFixed(1)}%</td>
                  <td className={`py-3 ${getPnLColor(item.averagePnL)}`}>${item.averagePnL.toFixed(2)}</td>
                  <td className={`py-3 ${getPnLColor(item.totalPnL)}`}>${item.totalPnL.toFixed(2)}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-600 rounded-full h-2">
                        <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${item.contributionPercent}%` }} />
                      </div>
                      <span className="text-white">{item.contributionPercent.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className={`py-3 ${getPnLColor(item.bestTrade)}`}>${item.bestTrade}</td>
                  <td className={`py-3 ${getPnLColor(item.worstTrade)}`}>${item.worstTrade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "time" && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-600">
                <th className="pb-3">Period</th>
                <th className="pb-3">Date Range</th>
                <th className="pb-3">Trades</th>
                <th className="pb-3">Win Rate</th>
                <th className="pb-3">Avg P&L</th>
                <th className="pb-3">Total P&L</th>
                <th className="pb-3">Return</th>
              </tr>
            </thead>
            <tbody>
              {data.byTimePeriod.map((item) => (
                <tr key={item.period} className="border-b border-gray-700">
                  <td className="py-3 font-semibold text-white">{item.period}</td>
                  <td className="py-3 text-gray-400 text-sm">
                    {item.startDate.toLocaleDateString()} - {item.endDate.toLocaleDateString()}
                  </td>
                  <td className="py-3 text-white">{item.tradeCount}</td>
                  <td className={`py-3 ${getWinRateColor(item.winRate)}`}>{item.winRate.toFixed(1)}%</td>
                  <td className={`py-3 ${getPnLColor(item.averagePnL)}`}>${item.averagePnL.toFixed(2)}</td>
                  <td className={`py-3 ${getPnLColor(item.totalPnL)}`}>${item.totalPnL.toFixed(2)}</td>
                  <td className={`py-3 ${getPnLColor(item.returnPercent)}`}>{item.returnPercent.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "reason" && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-600">
                <th className="pb-3">Reason</th>
                <th className="pb-3">Trades</th>
                <th className="pb-3">Win Rate</th>
                <th className="pb-3">Success Rate</th>
                <th className="pb-3">Avg P&L</th>
                <th className="pb-3">Total P&L</th>
              </tr>
            </thead>
            <tbody>
              {data.byReason.map((item) => (
                <tr key={item.reason} className="border-b border-gray-700">
                  <td className="py-3 font-semibold text-white capitalize">{item.reason.replace("_", " ")}</td>
                  <td className="py-3 text-white">{item.tradeCount}</td>
                  <td className={`py-3 ${getWinRateColor(item.winRate)}`}>{item.winRate.toFixed(1)}%</td>
                  <td className={`py-3 ${getWinRateColor(item.successRate)}`}>{item.successRate.toFixed(1)}%</td>
                  <td className={`py-3 ${getPnLColor(item.averagePnL)}`}>${item.averagePnL.toFixed(2)}</td>
                  <td className={`py-3 ${getPnLColor(item.totalPnL)}`}>${item.totalPnL.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "market" && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-600">
                <th className="pb-3">Trend</th>
                <th className="pb-3">Volatility</th>
                <th className="pb-3">Trades</th>
                <th className="pb-3">Win Rate</th>
                <th className="pb-3">Avg P&L</th>
                <th className="pb-3">Total P&L</th>
              </tr>
            </thead>
            <tbody>
              {data.byMarketCondition.map((item, index) => (
                <tr key={index} className="border-b border-gray-700">
                  <td className="py-3 font-semibold text-white capitalize">{item.trend}</td>
                  <td className="py-3 text-white capitalize">{item.volatility}</td>
                  <td className="py-3 text-white">{item.tradeCount}</td>
                  <td className={`py-3 ${getWinRateColor(item.winRate)}`}>{item.winRate.toFixed(1)}%</td>
                  <td className={`py-3 ${getPnLColor(item.averagePnL)}`}>${item.averagePnL.toFixed(2)}</td>
                  <td className={`py-3 ${getPnLColor(item.totalPnL)}`}>${item.totalPnL.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "timeOfDay" && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-600">
                <th className="pb-3">Period</th>
                <th className="pb-3">Time Range</th>
                <th className="pb-3">Trades</th>
                <th className="pb-3">Win Rate</th>
                <th className="pb-3">Avg P&L</th>
                <th className="pb-3">Total P&L</th>
              </tr>
            </thead>
            <tbody>
              {data.byTimeOfDay.map((item) => (
                <tr key={item.period} className="border-b border-gray-700">
                  <td className="py-3 font-semibold text-white">{item.period}</td>
                  <td className="py-3 text-gray-400 text-sm">
                    {item.startHour.toString().padStart(2, "0")}:00 - {item.endHour.toString().padStart(2, "0")}:00
                  </td>
                  <td className="py-3 text-white">{item.tradeCount}</td>
                  <td className={`py-3 ${getWinRateColor(item.winRate)}`}>{item.winRate.toFixed(1)}%</td>
                  <td className={`py-3 ${getPnLColor(item.averagePnL)}`}>${item.averagePnL.toFixed(2)}</td>
                  <td className={`py-3 ${getPnLColor(item.totalPnL)}`}>${item.totalPnL.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Last Updated */}
      <div className="mt-6 text-center text-sm text-gray-500">
        Last updated: {data.lastUpdated.toLocaleString()}
      </div>
    </div>
  );
}
