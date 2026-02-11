"use client";

import React, { useState } from "react";
import { PositionType } from "@/types/risk-management";

interface Position {
  id: string;
  symbol: string;
  side: "buy" | "sell";
  positionType: PositionType;
  entryPrice: number;
  currentPrice: number;
  quantity: number;
  leverage: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  margin: number;
  liquidationPrice: number;
  stopLoss?: number;
  takeProfit?: number;
  openedAt: Date;
}

interface PositionPanelProps {
  positions?: Position[];
  onClosePosition?: (positionId: string) => void;
  onModifyPosition?: (positionId: string, updates: Partial<Position>) => void;
}

// Mock data defined outside component
const MOCK_NOW = Date.now();
const defaultPositions: Position[] = [
  {
    id: "1",
    symbol: "BTC",
    side: "buy",
    positionType: "long",
    entryPrice: 48500,
    currentPrice: 50250,
    quantity: 0.5,
    leverage: 2,
    unrealizedPnL: 875,
    unrealizedPnLPercent: 3.61,
    margin: 12125,
    liquidationPrice: 24250,
    stopLoss: 47500,
    takeProfit: 52000,
    openedAt: new Date(MOCK_NOW - 86400000),
  },
  {
    id: "2",
    symbol: "ETH",
    side: "sell",
    positionType: "short",
    entryPrice: 2650,
    currentPrice: 2580,
    quantity: 5,
    leverage: 3,
    unrealizedPnL: 350,
    unrealizedPnLPercent: 2.64,
    margin: 4416.67,
    liquidationPrice: 3533.33,
    stopLoss: 2700,
    takeProfit: 2500,
    openedAt: new Date(MOCK_NOW - 43200000),
  },
  {
    id: "3",
    symbol: "SOL",
    side: "buy",
    positionType: "long",
    entryPrice: 145,
    currentPrice: 152,
    quantity: 20,
    leverage: 5,
    unrealizedPnL: 140,
    unrealizedPnLPercent: 4.83,
    margin: 580,
    liquidationPrice: 116,
    stopLoss: 140,
    takeProfit: 165,
    openedAt: new Date(MOCK_NOW - 21600000),
  },
];

export default function PositionPanel({
  positions: initialPositions,
  onClosePosition,
  onModifyPosition,
}: PositionPanelProps) {
  const [positions, setPositions] = useState<Position[]>(initialPositions || defaultPositions);

  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [showModifyModal, setShowModifyModal] = useState(false);

  const totalUnrealizedPnL = positions.reduce((sum, p) => sum + p.unrealizedPnL, 0);
  const totalMargin = positions.reduce((sum, p) => sum + p.margin, 0);

  const handleClosePosition = (positionId: string) => {
    if (confirm("Are you sure you want to close this position?")) {
      setPositions((prev) => prev.filter((p) => p.id !== positionId));
      onClosePosition?.(positionId);
    }
  };

  const handleModifyPosition = (positionId: string) => {
    const position = positions.find((p) => p.id === positionId);
    if (position) {
      setSelectedPosition(position);
      setShowModifyModal(true);
    }
  };

  const savePositionModification = (updates: Partial<Position>) => {
    if (selectedPosition) {
      setPositions((prev) =>
        prev.map((p) =>
          p.id === selectedPosition.id ? { ...p, ...updates } : p
        )
      );
      onModifyPosition?.(selectedPosition.id, updates);
      setShowModifyModal(false);
      setSelectedPosition(null);
    }
  };

  const getPnLColor = (pnl: number) => {
    return pnl >= 0 ? "text-green-400" : "text-red-400";
  };

  const getSideColor = (side: "buy" | "sell") => {
    return side === "buy" ? "bg-green-600" : "bg-red-600";
  };

  const getSideText = (side: "buy" | "sell") => {
    return side === "buy" ? "Long" : "Short";
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Open Positions
        </h3>
        <div className="flex items-center gap-4">
          <div className="text-sm">
            <span className="text-gray-400">Total P&L:</span>
            <span className={`ml-2 font-semibold ${getPnLColor(totalUnrealizedPnL)}`}>
              {totalUnrealizedPnL >= 0 ? "+" : ""}${totalUnrealizedPnL.toFixed(2)}
            </span>
          </div>
          <div className="text-sm">
            <span className="text-gray-400">Margin Used:</span>
            <span className="ml-2 font-semibold text-white">
              ${totalMargin.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {positions.length === 0 ? (
        <div className="bg-gray-700 rounded-lg p-8 border border-gray-600 text-center">
          <svg className="w-16 h-16 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <p className="text-gray-400">No open positions</p>
        </div>
      ) : (
        <div className="space-y-4">
          {positions.map((position) => (
            <div
              key={position.id}
              className="bg-gray-700 rounded-lg p-4 border border-gray-600 hover:border-gray-500 transition-colors"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                {/* Symbol & Side */}
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${getSideColor(position.side)} flex items-center justify-center`}>
                    <span className="text-white font-bold text-sm">
                      {position.symbol[0]}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-white">{position.symbol}/USDT</div>
                    <div className={`text-sm ${getSideColor(position.side)}`}>
                      {getSideText(position.side)} {position.leverage}x
                    </div>
                  </div>
                </div>

                {/* Entry & Current Price */}
                <div>
                  <div className="text-sm text-gray-400 mb-1">Entry Price</div>
                  <div className="text-white font-semibold">${position.entryPrice.toFixed(2)}</div>
                  <div className="text-sm text-gray-400 mt-1">Current: ${position.currentPrice.toFixed(2)}</div>
                </div>

                {/* Quantity & Value */}
                <div>
                  <div className="text-sm text-gray-400 mb-1">Quantity</div>
                  <div className="text-white font-semibold">{position.quantity.toFixed(4)}</div>
                  <div className="text-sm text-gray-400 mt-1">
                    ${(position.quantity * position.currentPrice).toFixed(2)}
                  </div>
                </div>

                {/* P&L */}
                <div>
                  <div className="text-sm text-gray-400 mb-1">Unrealized P&L</div>
                  <div className={`text-lg font-bold ${getPnLColor(position.unrealizedPnL)}`}>
                    {position.unrealizedPnL >= 0 ? "+" : ""}${position.unrealizedPnL.toFixed(2)}
                  </div>
                  <div className={`text-sm ${getPnLColor(position.unrealizedPnLPercent)}`}>
                    {position.unrealizedPnLPercent >= 0 ? "+" : ""}{position.unrealizedPnLPercent.toFixed(2)}%
                  </div>
                </div>

                {/* Stop Loss & Take Profit */}
                <div>
                  <div className="text-sm text-gray-400 mb-1">Stop Loss</div>
                  <div className="text-red-400 font-semibold">
                    {position.stopLoss ? `$${position.stopLoss.toFixed(2)}` : "Not Set"}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">TP: {position.takeProfit ? `$${position.takeProfit.toFixed(2)}` : "Not Set"}</div>
                </div>

                {/* Actions */}
                <div className="flex items-end gap-2">
                  <button
                    onClick={() => handleModifyPosition(position.id)}
                    className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
                  >
                    Modify
                  </button>
                  <button
                    onClick={() => handleClosePosition(position.id)}
                    className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>

              {/* Additional Details */}
              <div className="mt-4 pt-4 border-t border-gray-600 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Margin:</span>
                  <span className="text-white ml-2">${position.margin.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-gray-400">Liquidation:</span>
                  <span className="text-red-400 ml-2">${position.liquidationPrice.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-gray-400">Distance to Liq:</span>
                  <span className="text-yellow-400 ml-2">
                    {((Math.abs(position.currentPrice - position.liquidationPrice) / position.currentPrice) * 100).toFixed(2)}%
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Opened:</span>
                  <span className="text-white ml-2">
                    {position.openedAt.toLocaleDateString()} {position.openedAt.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modify Position Modal */}
      {showModifyModal && selectedPosition && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 max-w-md w-full mx-4">
            <h4 className="text-xl font-bold text-white mb-4">Modify Position</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Stop-Loss Price ($)
                </label>
                <input
                  type="number"
                  defaultValue={selectedPosition.stopLoss || ""}
                  onChange={(e) => {
                    const value = parseFloat(e.target.value);
                    if (!isNaN(value)) {
                      savePositionModification({ stopLoss: value });
                    }
                  }}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  placeholder="Enter stop-loss price"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Take-Profit Price ($)
                </label>
                <input
                  type="number"
                  defaultValue={selectedPosition.takeProfit || ""}
                  onChange={(e) => {
                    const value = parseFloat(e.target.value);
                    if (!isNaN(value)) {
                      savePositionModification({ takeProfit: value });
                    }
                  }}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  placeholder="Enter take-profit price"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowModifyModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowModifyModal(false)}
                  className="flex-1 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg transition-colors"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
