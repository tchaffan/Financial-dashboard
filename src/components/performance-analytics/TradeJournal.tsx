"use client";

import React, { useState } from "react";
import type { JournalEntry, TradeJournal as TradeJournalType } from "@/types/performance-analytics";

interface TradeJournalProps {
  journal?: TradeJournalType;
  onAddEntry?: (entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => void;
  onUpdateEntry?: (id: string, updates: Partial<JournalEntry>) => void;
  onDeleteEntry?: (id: string) => void;
}

// Mock data defined outside component
const MOCK_NOW = Date.now();
const mockJournal: TradeJournalType = {
  entries: [
    {
      id: "1",
      symbol: "BTC",
      pair: "BTC/USDT",
      direction: "long",
      entryPrice: 48500,
      exitPrice: 50250,
      positionSize: 0.5,
      positionSizeUSD: 24250,
      stopLoss: 47500,
      takeProfit: [52000],
      riskAmountUSD: 500,
      pnlUSD: 875,
      pnlPercent: 3.61,
      fees: 24.25,
      netPnL: 850.75,
      entryTimestamp: new Date(MOCK_NOW - 86400000),
      exitTimestamp: new Date(MOCK_NOW - 43200000),
      durationHours: 12,
      status: "closed",
      exitReason: "take_profit",
      reason: "breakout",
      setup: "Breakout above resistance with volume confirmation",
      notes: "Good entry timing, held through minor pullback",
      emotions: {
        entry: "confident",
        during: "patient",
        exit: "satisfied",
      },
      reflection: {
        whatWentWell: ["Entry timing", "Risk management", "Patience"],
        whatCouldImprove: ["Could have taken partial profit earlier"],
        lessonsLearned: "Breakout trades work best with volume confirmation",
      },
      confidence: 8,
      marketConditions: {
        trend: "bullish",
        volatility: "medium",
        volume: "above_average",
      },
      riskRewardRatio: 1.75,
      createdAt: new Date(MOCK_NOW - 86400000),
      updatedAt: new Date(MOCK_NOW - 43200000),
    },
    {
      id: "2",
      symbol: "ETH",
      pair: "ETH/USDT",
      direction: "short",
      entryPrice: 2650,
      exitPrice: 2580,
      positionSize: 5,
      positionSizeUSD: 13250,
      stopLoss: 2700,
      takeProfit: [2500],
      riskAmountUSD: 250,
      pnlUSD: 350,
      pnlPercent: 2.64,
      fees: 13.25,
      netPnL: 336.75,
      entryTimestamp: new Date(MOCK_NOW - 172800000),
      exitTimestamp: new Date(MOCK_NOW - 86400000),
      durationHours: 24,
      status: "closed",
      exitReason: "manual",
      reason: "trend_following",
      setup: "Downtrend continuation after rejection at resistance",
      notes: "Exited early due to support level",
      emotions: {
        entry: "cautious",
        during: "focused",
        exit: "relieved",
      },
      confidence: 7,
      marketConditions: {
        trend: "bearish",
        volatility: "low",
        volume: "average",
      },
      riskRewardRatio: 1.4,
      createdAt: new Date(MOCK_NOW - 172800000),
      updatedAt: new Date(MOCK_NOW - 86400000),
    },
  ],
  summary: {
    totalTrades: 2,
    winningTrades: 2,
    losingTrades: 0,
    winRate: 100,
    totalPnL: 1225,
    averagePnL: 612.5,
    bestTrade: {} as JournalEntry,
    worstTrade: {} as JournalEntry,
    averageWin: 612.5,
    averageLoss: 0,
    profitFactor: Infinity,
    averageRiskReward: 1.575,
  },
  lastUpdated: new Date(),
};

export default function TradeJournal({
  journal,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}: TradeJournalProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [filters, setFilters] = useState({
    symbol: "",
    status: "all",
    dateFrom: "",
    dateTo: "",
  });

  const data = journal || mockJournal;

  const filteredEntries = data.entries.filter((entry) => {
    if (filters.symbol && !entry.symbol.toLowerCase().includes(filters.symbol.toLowerCase())) {
      return false;
    }
    if (filters.status !== "all" && entry.status !== filters.status) {
      return false;
    }
    if (filters.dateFrom && new Date(entry.entryTimestamp) < new Date(filters.dateFrom)) {
      return false;
    }
    if (filters.dateTo && new Date(entry.entryTimestamp) > new Date(filters.dateTo)) {
      return false;
    }
    return true;
  });

  const getPnLColor = (pnl: number) => {
    return pnl >= 0 ? "text-green-400" : "text-red-400";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "closed":
        return "bg-green-900/50 text-green-400";
      case "open":
        return "bg-blue-900/50 text-blue-400";
      case "partial":
        return "bg-yellow-900/50 text-yellow-400";
      case "cancelled":
        return "bg-gray-900/50 text-gray-400";
      default:
        return "bg-gray-700 text-gray-300";
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          Trade Journal
        </h3>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Add Entry
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <div className="text-sm text-gray-400 mb-1">Total Trades</div>
          <div className="text-2xl font-bold text-white">{data.summary.totalTrades}</div>
          <div className="text-sm text-gray-500 mt-1">
            {data.summary.winningTrades}W / {data.summary.losingTrades}L
          </div>
        </div>
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <div className="text-sm text-gray-400 mb-1">Win Rate</div>
          <div className="text-2xl font-bold text-green-400">{data.summary.winRate.toFixed(1)}%</div>
          <div className="text-sm text-gray-500 mt-1">
            Avg: {data.summary.averagePnL.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <div className="text-sm text-gray-400 mb-1">Total P&L</div>
          <div className={`text-2xl font-bold ${getPnLColor(data.summary.totalPnL)}`}>
            ${data.summary.totalPnL.toFixed(2)}
          </div>
          <div className="text-sm text-gray-500 mt-1">
            PF: {data.summary.profitFactor === Infinity ? "∞" : data.summary.profitFactor.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
          <div className="text-sm text-gray-400 mb-1">Avg R/R</div>
          <div className="text-2xl font-bold text-blue-400">
            1:{data.summary.averageRiskReward.toFixed(2)}
          </div>
          <div className="text-sm text-gray-500 mt-1">
            Risk/Reward
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-700 rounded-lg p-4 border border-gray-600 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Symbol</label>
            <input
              type="text"
              value={filters.symbol}
              onChange={(e) => setFilters({ ...filters, symbol: e.target.value })}
              className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              placeholder="Filter by symbol"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            >
              <option value="all">All</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="partial">Partial</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">From Date</label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">To Date</label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Journal Entries */}
      <div className="space-y-4">
        {filteredEntries.length === 0 ? (
          <div className="bg-gray-700 rounded-lg p-8 border border-gray-600 text-center">
            <svg className="w-16 h-16 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <p className="text-gray-400">No journal entries found</p>
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="bg-gray-700 rounded-lg p-4 border border-gray-600 hover:border-gray-500 transition-colors cursor-pointer"
              onClick={() => setSelectedEntry(entry)}
            >
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                {/* Symbol & Direction */}
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${
                    entry.direction === "long" ? "bg-green-600" : "bg-red-600"
                  }`}>
                    {entry.direction === "long" ? "L" : "S"}
                  </div>
                  <div>
                    <div className="font-semibold text-white">{entry.symbol}</div>
                    <div className={`text-sm ${entry.direction === "long" ? "text-green-400" : "text-red-400"}`}>
                      {entry.direction.toUpperCase()}
                    </div>
                  </div>
                </div>

                {/* Entry & Exit */}
                <div>
                  <div className="text-sm text-gray-400 mb-1">Entry</div>
                  <div className="text-white font-semibold">${entry.entryPrice.toFixed(2)}</div>
                  <div className="text-sm text-gray-400 mt-1">
                    Exit: {entry.exitPrice ? `$${entry.exitPrice.toFixed(2)}` : "N/A"}
                  </div>
                </div>

                {/* P&L */}
                <div>
                  <div className="text-sm text-gray-400 mb-1">P&L</div>
                  <div className={`text-lg font-bold ${getPnLColor(entry.pnlUSD)}`}>
                    ${entry.pnlUSD.toFixed(2)}
                  </div>
                  <div className={`text-sm ${getPnLColor(entry.pnlPercent)}`}>
                    {entry.pnlPercent >= 0 ? "+" : ""}{entry.pnlPercent.toFixed(2)}%
                  </div>
                </div>

                {/* Risk/Reward */}
                <div>
                  <div className="text-sm text-gray-400 mb-1">R/R Ratio</div>
                  <div className="text-white font-semibold">
                    {entry.riskRewardRatio ? `1:${entry.riskRewardRatio.toFixed(2)}` : "N/A"}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    Risk: ${entry.riskAmountUSD}
                  </div>
                </div>

                {/* Status & Duration */}
                <div>
                  <div className="text-sm text-gray-400 mb-1">Status</div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(entry.status)}`}>
                    {entry.status}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    {entry.durationHours ? `${entry.durationHours}h` : "N/A"}
                  </div>
                </div>

                {/* Date */}
                <div>
                  <div className="text-sm text-gray-400 mb-1">Date</div>
                  <div className="text-white font-semibold">
                    {new Date(entry.entryTimestamp).toLocaleDateString()}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">
                    {entry.reason || "N/A"}
                  </div>
                </div>
              </div>

              {/* Notes Preview */}
              {entry.notes && (
                <div className="mt-3 pt-3 border-t border-gray-600">
                  <p className="text-sm text-gray-400 line-clamp-1">{entry.notes}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Entry Detail Modal */}
      {selectedEntry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xl font-bold text-white">Trade Details</h4>
              <button
                onClick={() => setSelectedEntry(null)}
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-gray-400">Symbol:</span>
                  <span className="text-white ml-2">{selectedEntry.symbol}</span>
                </div>
                <div>
                  <span className="text-gray-400">Direction:</span>
                  <span className={`ml-2 ${selectedEntry.direction === "long" ? "text-green-400" : "text-red-400"}`}>
                    {selectedEntry.direction.toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Entry Price:</span>
                  <span className="text-white ml-2">${selectedEntry.entryPrice.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-gray-400">Exit Price:</span>
                  <span className="text-white ml-2">
                    {selectedEntry.exitPrice ? `$${selectedEntry.exitPrice.toFixed(2)}` : "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Position Size:</span>
                  <span className="text-white ml-2">{selectedEntry.positionSize}</span>
                </div>
                <div>
                  <span className="text-gray-400">P&L:</span>
                  <span className={`ml-2 ${getPnLColor(selectedEntry.pnlUSD)}`}>
                    ${selectedEntry.pnlUSD.toFixed(2)}
                  </span>
                </div>
              </div>

              {selectedEntry.setup && (
                <div>
                  <span className="text-gray-400">Setup:</span>
                  <p className="text-white mt-1">{selectedEntry.setup}</p>
                </div>
              )}

              {selectedEntry.notes && (
                <div>
                  <span className="text-gray-400">Notes:</span>
                  <p className="text-white mt-1">{selectedEntry.notes}</p>
                </div>
              )}

              {selectedEntry.emotions && (
                <div>
                  <span className="text-gray-400">Emotions:</span>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <div className="bg-gray-700 rounded p-2 text-center">
                      <div className="text-xs text-gray-400">Entry</div>
                      <div className="text-white">{selectedEntry.emotions.entry}</div>
                    </div>
                    <div className="bg-gray-700 rounded p-2 text-center">
                      <div className="text-xs text-gray-400">During</div>
                      <div className="text-white">{selectedEntry.emotions.during}</div>
                    </div>
                    <div className="bg-gray-700 rounded p-2 text-center">
                      <div className="text-xs text-gray-400">Exit</div>
                      <div className="text-white">{selectedEntry.emotions.exit}</div>
                    </div>
                  </div>
                </div>
              )}

              {selectedEntry.reflection && (
                <div>
                  <span className="text-gray-400">Reflection:</span>
                  <div className="mt-2 space-y-2">
                    <div>
                      <span className="text-green-400">What went well:</span>
                      <ul className="text-white mt-1 list-disc list-inside">
                        {selectedEntry.reflection.whatWentWell.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="text-yellow-400">What could improve:</span>
                      <ul className="text-white mt-1 list-disc list-inside">
                        {selectedEntry.reflection.whatCouldImprove.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="text-blue-400">Lessons learned:</span>
                      <p className="text-white mt-1">{selectedEntry.reflection.lessonsLearned}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
