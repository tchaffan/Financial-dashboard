"use client";

import React, { useState } from "react";
import {
  PositionType,
  StopLossConfig,
  TakeProfitConfig,
  SLTPAlertSettings,
  SLTPConfig,
  SLTPOrderStatus,
} from "@/types/risk-management";

interface StopLossTakeProfitManagerProps {
  onSave?: (config: SLTPConfig) => void;
}

export default function StopLossTakeProfitManager({
  onSave,
}: StopLossTakeProfitManagerProps) {
  const [positionType, setPositionType] = useState<PositionType>("long");
  const [entryPrice, setEntryPrice] = useState<number>(0);
  
  const [stopLoss, setStopLoss] = useState<StopLossConfig>({
    price: 0,
    type: "fixed",
    trailingDistance: 5,
    activationPrice: 0,
    guaranteed: false,
  });

  const [takeProfit, setTakeProfit] = useState<TakeProfitConfig>({
    prices: [0],
    allocations: [100],
    partialClose: {
      enabled: false,
      closePercent: 25,
    },
  });

  const [alerts, setAlerts] = useState<SLTPAlertSettings>({
    alertsEnabled: true,
    preSLAlertPercent: 5,
    approachingTPPercent: 10,
    notificationMethods: ["in_app"],
    cooldownMinutes: 5,
  });

  const [notes, setNotes] = useState("");
  const [orderStatus, setOrderStatus] = useState<SLTPOrderStatus | null>(null);

  const handleSave = () => {
    const config: SLTPConfig = {
      positionType,
      entryPrice,
      stopLoss,
      takeProfit,
      alerts,
      notes,
    };
    onSave?.(config);
  };

  const addTakeProfitTarget = () => {
    setTakeProfit((prev) => ({
      ...prev,
      prices: [...prev.prices, 0],
      allocations: [...(prev.allocations || []), 0],
    }));
  };

  const removeTakeProfitTarget = (index: number) => {
    setTakeProfit((prev) => ({
      ...prev,
      prices: prev.prices.filter((_, i) => i !== index),
      allocations: prev.allocations?.filter((_, i) => i !== index),
    }));
  };

  const updateTakeProfitPrice = (index: number, value: number) => {
    setTakeProfit((prev) => ({
      ...prev,
      prices: prev.prices.map((p, i) => (i === index ? value : p)),
    }));
  };

  const updateTakeProfitAllocation = (index: number, value: number) => {
    setTakeProfit((prev) => ({
      ...prev,
      allocations: prev.allocations?.map((a, i) => (i === index ? value : a)),
    }));
  };

  const toggleNotificationMethod = (method: "email" | "push" | "sms" | "in_app") => {
    setAlerts((prev) => ({
      ...prev,
      notificationMethods: prev.notificationMethods.includes(method)
        ? prev.notificationMethods.filter((m) => m !== method)
        : [...prev.notificationMethods, method],
    }));
  };

  const simulateOrderStatus = () => {
    if (!entryPrice || !stopLoss.price || !takeProfit.prices[0]) return;

    const currentPrice = entryPrice * (1 + (Math.random() - 0.5) * 0.1);
    const distanceToSL = Math.abs(currentPrice - stopLoss.price);
    const distanceToTP = Math.abs(currentPrice - takeProfit.prices[0]);
    const unrealizedPnL = (currentPrice - entryPrice) * (positionType === "long" ? 1 : -1);

    setOrderStatus({
      status: "active",
      distanceToSL,
      distanceToTP,
      unrealizedPnL,
      trailingStopCurrentDistance: stopLoss.type === "trailing" ? stopLoss.trailingDistance : undefined,
      lastUpdated: new Date(),
    });
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        Stop-Loss & Take-Profit Manager
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Configuration */}
        <div className="space-y-6">
          {/* Position Type & Entry Price */}
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-lg font-semibold text-gray-300 mb-4">Position Setup</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Position Type
                </label>
                <select
                  value={positionType}
                  onChange={(e) => setPositionType(e.target.value as PositionType)}
                  className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="long">Long</option>
                  <option value="short">Short</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Entry Price ($)
                </label>
                <input
                  type="number"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(parseFloat(e.target.value) || 0)}
                  className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Enter entry price"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>

          {/* Stop-Loss Configuration */}
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-lg font-semibold text-gray-300 mb-4">Stop-Loss Configuration</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Stop-Loss Type
                </label>
                <select
                  value={stopLoss.type}
                  onChange={(e) =>
                    setStopLoss((prev) => ({ ...prev, type: e.target.value as any }))
                  }
                  className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="fixed">Fixed Price</option>
                  <option value="percent">Percentage</option>
                  <option value="trailing">Trailing Stop</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Stop-Loss Price ($)
                </label>
                <input
                  type="number"
                  value={stopLoss.price}
                  onChange={(e) =>
                    setStopLoss((prev) => ({ ...prev, price: parseFloat(e.target.value) || 0 }))
                  }
                  className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Enter stop-loss price"
                  min="0"
                  step="0.01"
                />
              </div>

              {stopLoss.type === "trailing" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Trailing Distance (%)
                    </label>
                    <input
                      type="number"
                      value={stopLoss.trailingDistance}
                      onChange={(e) =>
                        setStopLoss((prev) => ({
                          ...prev,
                          trailingDistance: parseFloat(e.target.value) || 0,
                        }))
                      }
                      className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Enter trailing distance"
                      min="0"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Activation Price ($)
                    </label>
                    <input
                      type="number"
                      value={stopLoss.activationPrice}
                      onChange={(e) =>
                        setStopLoss((prev) => ({
                          ...prev,
                          activationPrice: parseFloat(e.target.value) || 0,
                        }))
                      }
                      className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Enter activation price"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="guaranteed"
                  checked={stopLoss.guaranteed}
                  onChange={(e) =>
                    setStopLoss((prev) => ({ ...prev, guaranteed: e.target.checked }))
                  }
                  className="w-4 h-4 text-orange-500 bg-gray-600 border-gray-500 rounded focus:ring-orange-500"
                />
                <label htmlFor="guaranteed" className="text-sm text-gray-300">
                  Guaranteed Stop (may have additional cost)
                </label>
              </div>
            </div>
          </div>

          {/* Take-Profit Configuration */}
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-lg font-semibold text-gray-300 mb-4">Take-Profit Configuration</h4>
            <div className="space-y-4">
              {takeProfit.prices.map((price, index) => (
                <div key={index} className="grid grid-cols-3 gap-2 items-center">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">
                      Target {index + 1} Price ($)
                    </label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => updateTakeProfitPrice(index, parseFloat(e.target.value) || 0)}
                      className="w-full bg-gray-600 border border-gray-500 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Price"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">
                      Allocation (%)
                    </label>
                    <input
                      type="number"
                      value={takeProfit.allocations?.[index] || 0}
                      onChange={(e) => updateTakeProfitAllocation(index, parseFloat(e.target.value) || 0)}
                      className="w-full bg-gray-600 border border-gray-500 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="%"
                      min="0"
                      max="100"
                      step="1"
                    />
                  </div>
                  {takeProfit.prices.length > 1 && (
                    <button
                      onClick={() => removeTakeProfitTarget(index)}
                      className="mt-5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}

              <button
                onClick={addTakeProfitTarget}
                className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
              >
                + Add Take-Profit Target
              </button>

              <div className="border-t border-gray-600 pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="checkbox"
                    id="partialClose"
                    checked={takeProfit.partialClose?.enabled}
                    onChange={(e) =>
                      setTakeProfit((prev) => ({
                        ...prev,
                        partialClose: { ...prev.partialClose!, enabled: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 text-orange-500 bg-gray-600 border-gray-500 rounded focus:ring-orange-500"
                  />
                  <label htmlFor="partialClose" className="text-sm text-gray-300">
                    Enable Partial Close
                  </label>
                </div>
                {takeProfit.partialClose?.enabled && (
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Close Percent per Target (%)
                    </label>
                    <input
                      type="number"
                      value={takeProfit.partialClose.closePercent}
                      onChange={(e) =>
                        setTakeProfit((prev) => ({
                          ...prev,
                          partialClose: {
                            ...prev.partialClose!,
                            closePercent: parseFloat(e.target.value) || 0,
                          },
                        }))
                      }
                      className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Enter close percent"
                      min="0"
                      max="100"
                      step="1"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Alerts & Status */}
        <div className="space-y-6">
          {/* Alert Settings */}
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-lg font-semibold text-gray-300 mb-4">Alert Settings</h4>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="alertsEnabled"
                  checked={alerts.alertsEnabled}
                  onChange={(e) =>
                    setAlerts((prev) => ({ ...prev, alertsEnabled: e.target.checked }))
                  }
                  className="w-4 h-4 text-orange-500 bg-gray-600 border-gray-500 rounded focus:ring-orange-500"
                />
                <label htmlFor="alertsEnabled" className="text-sm text-gray-300">
                  Enable Price Alerts
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Pre-Stop-Loss Alert (%)
                </label>
                <input
                  type="number"
                  value={alerts.preSLAlertPercent}
                  onChange={(e) =>
                    setAlerts((prev) => ({
                      ...prev,
                      preSLAlertPercent: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Alert before SL is hit"
                  min="0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Approaching Take-Profit Alert (%)
                </label>
                <input
                  type="number"
                  value={alerts.approachingTPPercent}
                  onChange={(e) =>
                    setAlerts((prev) => ({
                      ...prev,
                      approachingTPPercent: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Alert when approaching TP"
                  min="0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Notification Methods
                </label>
                <div className="flex flex-wrap gap-2">
                  {(["email", "push", "sms", "in_app"] as const).map((method) => (
                    <button
                      key={method}
                      onClick={() => toggleNotificationMethod(method)}
                      className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-colors ${
                        alerts.notificationMethods.includes(method)
                          ? "bg-orange-600 text-white"
                          : "bg-gray-600 text-gray-300 hover:bg-gray-500"
                      }`}
                    >
                      {method.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Alert Cooldown (minutes)
                </label>
                <input
                  type="number"
                  value={alerts.cooldownMinutes}
                  onChange={(e) =>
                    setAlerts((prev) => ({
                      ...prev,
                      cooldownMinutes: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Cooldown between alerts"
                  min="0"
                  step="1"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-lg font-semibold text-gray-300 mb-4">Notes</h4>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-gray-600 border border-gray-500 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Add notes about this SL/TP configuration..."
              rows={3}
            />
          </div>

          {/* Order Status Simulation */}
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-semibold text-gray-300">Order Status</h4>
              <button
                onClick={simulateOrderStatus}
                className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm transition-colors"
              >
                Simulate
              </button>
            </div>
            {orderStatus ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Status</span>
                  <span className={`px-2 py-1 rounded text-sm ${
                    orderStatus.status === "active" ? "bg-green-900/50 text-green-400" :
                    orderStatus.status === "triggered" ? "bg-blue-900/50 text-blue-400" :
                    "bg-gray-600 text-gray-300"
                  }`}>
                    {orderStatus.status}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Distance to SL</span>
                  <span className="text-red-400">${orderStatus.distanceToSL.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Distance to TP</span>
                  <span className="text-green-400">${orderStatus.distanceToTP.toFixed(2)}</span>
                </div>
                {orderStatus.unrealizedPnL !== undefined && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Unrealized P&L</span>
                    <span className={orderStatus.unrealizedPnL >= 0 ? "text-green-400" : "text-red-400"}>
                      ${orderStatus.unrealizedPnL.toFixed(2)}
                    </span>
                  </div>
                )}
                {orderStatus.trailingStopCurrentDistance && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Trailing Distance</span>
                    <span className="text-yellow-400">{orderStatus.trailingStopCurrentDistance}%</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-400 text-sm text-center py-4">
                Click &quot;Simulate&quot; to see order status
              </p>
            )}
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="w-full px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg transition-colors"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
