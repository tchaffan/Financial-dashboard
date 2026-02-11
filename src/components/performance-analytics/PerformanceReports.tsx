"use client";

import React, { useState } from "react";
import { PerformanceReport, ReportTemplate } from "@/types/performance-analytics";

interface PerformanceReportsProps {
  reports?: PerformanceReport[];
  templates?: ReportTemplate[];
  onGenerateReport?: (template: ReportTemplate) => void;
}

export default function PerformanceReports({
  reports,
  templates,
  onGenerateReport,
}: PerformanceReportsProps) {
  const [selectedReport, setSelectedReport] = useState<PerformanceReport | null>(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);

  // Mock data if no reports provided
  const mockReports: PerformanceReport[] = [
    {
      id: "1",
      name: "Monthly Performance - January 2026",
      type: "monthly",
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-01-31"),
      summary: {
        totalTrades: 85,
        winningTrades: 50,
        losingTrades: 35,
        winRate: 58.8,
        totalPnL: 18500,
        totalReturn: 16.2,
        averageWin: 485,
        averageLoss: -295,
        profitFactor: 2.35,
        maxDrawdown: 8.5,
        maxDrawdownPercent: 8.5,
        sharpeRatio: 2.15,
        sortinoRatio: 2.85,
        calmarRatio: 1.91,
      },
      metrics: {
        tradingStats: {
          totalTrades: 85,
          averageTradesPerDay: 2.74,
          averageTradeDuration: 18.5,
          averageRiskPerTrade: 200,
        },
        riskMetrics: {
          riskOfRuin: 0.8,
          expectedValue: 85,
          kellyCriterion: 12.5,
          var95: 2500,
        },
        psychologicalMetrics: {
          averageConfidence: 7.5,
          emotionalStability: 8.2,
          disciplineScore: 7.8,
        },
      },
      attribution: {
        bySymbol: [],
        byTimePeriod: [],
        byReason: [],
        byMarketCondition: [],
        byTimeOfDay: [],
        lastUpdated: new Date(),
      },
      visualization: {
        trades: [],
        equityCurve: [],
        cumulativePnLBySymbol: [],
        pnlDistribution: [],
        streaks: [],
        lastUpdated: new Date(),
      },
      topPerformers: {
        bestTrade: {} as any,
        worstTrade: {} as any,
        bestSymbol: "BTC",
        worstSymbol: "XRP",
        bestDay: new Date("2026-01-15"),
        worstDay: new Date("2026-01-08"),
      },
      recommendations: [
        "Focus on BTC and ETH trades which show highest profitability",
        "Consider reducing position sizes during high volatility periods",
        "Improve discipline on stop-loss execution",
        "Maintain current risk management approach",
      ],
      generatedAt: new Date("2026-02-01"),
    },
    {
      id: "2",
      name: "Weekly Performance - Week 4",
      type: "weekly",
      startDate: new Date("2026-01-20"),
      endDate: new Date("2026-01-26"),
      summary: {
        totalTrades: 18,
        winningTrades: 11,
        losingTrades: 7,
        winRate: 61.1,
        totalPnL: 3200,
        totalReturn: 2.8,
        averageWin: 420,
        averageLoss: -280,
        profitFactor: 2.65,
        maxDrawdown: 3.2,
        maxDrawdownPercent: 3.2,
        sharpeRatio: 2.45,
        sortinoRatio: 3.15,
        calmarRatio: 2.35,
      },
      metrics: {
        tradingStats: {
          totalTrades: 18,
          averageTradesPerDay: 2.57,
          averageTradeDuration: 16.2,
          averageRiskPerTrade: 180,
        },
        riskMetrics: {
          riskOfRuin: 0.5,
          expectedValue: 95,
          kellyCriterion: 14.2,
          var95: 1800,
        },
        psychologicalMetrics: {
          averageConfidence: 8.0,
          emotionalStability: 8.5,
          disciplineScore: 8.2,
        },
      },
      attribution: {
        bySymbol: [],
        byTimePeriod: [],
        byReason: [],
        byMarketCondition: [],
        byTimeOfDay: [],
        lastUpdated: new Date(),
      },
      visualization: {
        trades: [],
        equityCurve: [],
        cumulativePnLBySymbol: [],
        pnlDistribution: [],
        streaks: [],
        lastUpdated: new Date(),
      },
      topPerformers: {
        bestTrade: {} as any,
        worstTrade: {} as any,
        bestSymbol: "ETH",
        worstSymbol: "BNB",
        bestDay: new Date("2026-01-22"),
        worstDay: new Date("2026-01-24"),
      },
      recommendations: [
        "Excellent performance this week",
        "Continue current trading strategy",
        "Consider increasing position sizes slightly",
      ],
      generatedAt: new Date("2026-01-27"),
    },
  ];

  const mockTemplates: ReportTemplate[] = [
    {
      id: "1",
      name: "Daily Report",
      description: "Daily performance summary with key metrics",
      type: "daily",
      sections: {
        summary: true,
        metrics: true,
        attribution: false,
        visualization: false,
        topPerformers: true,
        recommendations: true,
      },
      createdAt: new Date("2026-01-01"),
    },
    {
      id: "2",
      name: "Weekly Report",
      description: "Comprehensive weekly analysis",
      type: "weekly",
      sections: {
        summary: true,
        metrics: true,
        attribution: true,
        visualization: true,
        topPerformers: true,
        recommendations: true,
      },
      createdAt: new Date("2026-01-01"),
    },
    {
      id: "3",
      name: "Monthly Report",
      description: "In-depth monthly performance review",
      type: "monthly",
      sections: {
        summary: true,
        metrics: true,
        attribution: true,
        visualization: true,
        topPerformers: true,
        recommendations: true,
      },
      createdAt: new Date("2026-01-01"),
    },
  ];

  const data = reports || mockReports;
  const templateData = templates || mockTemplates;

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
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Performance Reports
        </h3>
        <button
          onClick={() => setShowGenerateModal(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Generate Report
        </button>
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {data.map((report) => (
          <div
            key={report.id}
            className="bg-gray-700 rounded-lg p-4 border border-gray-600 hover:border-gray-500 transition-colors cursor-pointer"
            onClick={() => setSelectedReport(report)}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-lg font-semibold text-white">{report.name}</h4>
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-sm text-gray-400 capitalize">{report.type}</span>
                  <span className="text-sm text-gray-400">
                    {report.startDate.toLocaleDateString()} - {report.endDate.toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-bold ${getPnLColor(report.summary.totalPnL)}`}>
                  ${report.summary.totalPnL.toLocaleString()}
                </div>
                <div className={`text-sm ${getPnLColor(report.summary.totalReturn)}`}>
                  {report.summary.totalReturn >= 0 ? "+" : ""}{report.summary.totalReturn.toFixed(2)}%
                </div>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-800 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">Total Trades</div>
                <div className="text-lg font-bold text-white">{report.summary.totalTrades}</div>
                <div className={`text-xs ${getWinRateColor(report.summary.winRate)}`}>
                  {report.summary.winRate.toFixed(1)}% win rate
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">Profit Factor</div>
                <div className="text-lg font-bold text-blue-400">{report.summary.profitFactor.toFixed(2)}</div>
                <div className="text-xs text-gray-400">
                  Avg: ${report.summary.averageWin.toFixed(0)} / ${report.summary.averageLoss.toFixed(0)}
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">Sharpe Ratio</div>
                <div className="text-lg font-bold text-green-400">{report.summary.sharpeRatio.toFixed(2)}</div>
                <div className="text-xs text-gray-400">
                  Sortino: {report.summary.sortinoRatio?.toFixed(2)}
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1">Max Drawdown</div>
                <div className="text-lg font-bold text-red-400">{report.summary.maxDrawdownPercent.toFixed(2)}%</div>
                <div className="text-xs text-gray-400">
                  ${report.summary.maxDrawdown.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-2xl font-bold text-white">{selectedReport.name}</h4>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Summary */}
            <div className="mb-6">
              <h5 className="text-lg font-semibold text-gray-300 mb-4">Summary</h5>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Total P&L</div>
                  <div className={`text-2xl font-bold ${getPnLColor(selectedReport.summary.totalPnL)}`}>
                    ${selectedReport.summary.totalPnL.toLocaleString()}
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Win Rate</div>
                  <div className={`text-2xl font-bold ${getWinRateColor(selectedReport.summary.winRate)}`}>
                    {selectedReport.summary.winRate.toFixed(1)}%
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Profit Factor</div>
                  <div className="text-2xl font-bold text-blue-400">
                    {selectedReport.summary.profitFactor.toFixed(2)}
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Sharpe Ratio</div>
                  <div className="text-2xl font-bold text-green-400">
                    {selectedReport.summary.sharpeRatio.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Trading Stats */}
            <div className="mb-6">
              <h5 className="text-lg font-semibold text-gray-300 mb-4">Trading Statistics</h5>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Total Trades</div>
                  <div className="text-xl font-bold text-white">
                    {selectedReport.metrics.tradingStats.totalTrades}
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Avg Trades/Day</div>
                  <div className="text-xl font-bold text-white">
                    {selectedReport.metrics.tradingStats.averageTradesPerDay.toFixed(2)}
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Avg Duration</div>
                  <div className="text-xl font-bold text-white">
                    {selectedReport.metrics.tradingStats.averageTradeDuration.toFixed(1)}h
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Avg Risk/Trade</div>
                  <div className="text-xl font-bold text-white">
                    ${selectedReport.metrics.tradingStats.averageRiskPerTrade}
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Metrics */}
            <div className="mb-6">
              <h5 className="text-lg font-semibold text-gray-300 mb-4">Risk Metrics</h5>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Risk of Ruin</div>
                  <div className="text-xl font-bold text-yellow-400">
                    {selectedReport.metrics.riskMetrics.riskOfRuin.toFixed(2)}%
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Expected Value</div>
                  <div className="text-xl font-bold text-white">
                    ${selectedReport.metrics.riskMetrics.expectedValue}
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Kelly Criterion</div>
                  <div className="text-xl font-bold text-blue-400">
                    {selectedReport.metrics.riskMetrics.kellyCriterion?.toFixed(1)}%
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">VaR (95%)</div>
                  <div className="text-xl font-bold text-red-400">
                    ${selectedReport.metrics.riskMetrics.var95?.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Top Performers */}
            <div className="mb-6">
              <h5 className="text-lg font-semibold text-gray-300 mb-4">Top Performers</h5>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Best Symbol</div>
                  <div className="text-xl font-bold text-green-400">
                    {selectedReport.topPerformers.bestSymbol}
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Worst Symbol</div>
                  <div className="text-xl font-bold text-red-400">
                    {selectedReport.topPerformers.worstSymbol}
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Best Day</div>
                  <div className="text-xl font-bold text-white">
                    {selectedReport.topPerformers.bestDay.toLocaleDateString()}
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Worst Day</div>
                  <div className="text-xl font-bold text-white">
                    {selectedReport.topPerformers.worstDay.toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            {selectedReport.recommendations && selectedReport.recommendations.length > 0 && (
              <div className="mb-6">
                <h5 className="text-lg font-semibold text-gray-300 mb-4">Recommendations</h5>
                <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                  <ul className="space-y-2">
                    {selectedReport.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <svg className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-gray-300">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Generated At */}
            <div className="text-center text-sm text-gray-500">
              Generated: {selectedReport.generatedAt.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* Generate Report Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xl font-bold text-white">Generate Report</h4>
              <button
                onClick={() => setShowGenerateModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-3">
              {templateData.map((template) => (
                <button
                  key={template.id}
                  onClick={() => {
                    onGenerateReport?.(template);
                    setShowGenerateModal(false);
                  }}
                  className="w-full p-4 bg-gray-700 hover:bg-gray-600 rounded-lg text-left transition-colors"
                >
                  <div className="font-semibold text-white">{template.name}</div>
                  <div className="text-sm text-gray-400 mt-1">{template.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
