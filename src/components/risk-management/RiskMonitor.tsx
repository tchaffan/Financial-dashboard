"use client";

import React, { useState, useEffect } from "react";
import { RiskManagementSettings } from "@/types/risk-management";

interface RiskMonitorProps {
  settings?: RiskManagementSettings;
}

interface RiskAlert {
  id: string;
  type: "warning" | "critical" | "info";
  message: string;
  timestamp: Date;
  acknowledged: boolean;
}

// Mock data defined outside component
const MOCK_NOW = Date.now();
const defaultAlerts: RiskAlert[] = [
  {
    id: "1",
    type: "info",
    message: "Daily loss limit at 40% of maximum",
    timestamp: new Date(MOCK_NOW - 300000),
    acknowledged: false,
  },
];

export default function RiskMonitor({ settings }: RiskMonitorProps) {
  const [currentDrawdown, setCurrentDrawdown] = useState(2.5);
  const [dailyLoss, setDailyLoss] = useState(500);
  const [dailyLossPercent, setDailyLossPercent] = useState(0.4);
  const [concurrentPositions, setConcurrentPositions] = useState(3);
  const [riskOfRuin, setRiskOfRuin] = useState(0.8);
  const [alerts, setAlerts] = useState<RiskAlert[]>(defaultAlerts);

  const defaultSettings: RiskManagementSettings = {
    maxRiskPerTrade: 1,
    maxPositionSize: 10,
    dailyLossLimit: 1250,
    dailyLossPercentLimit: 1,
    maxConcurrentPositions: 5,
    maxLeverage: 5,
    minRiskRewardRatio: 2,
    requireStopLoss: true,
    maxDrawdownLimit: 15,
    riskOfRuinWarning: 5,
    enablePositionSizing: true,
    enableTradeLogging: true,
    defaultAlertSettings: {
      alertsEnabled: true,
      preSLAlertPercent: 5,
      approachingTPPercent: 10,
      notificationMethods: ["in_app"],
      cooldownMinutes: 5,
    },
  };

  const riskSettings = settings || defaultSettings;

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDrawdown((prev) => Math.max(0, prev + (Math.random() - 0.5) * 0.5));
      setDailyLoss((prev) => Math.max(0, prev + (Math.random() - 0.5) * 50));
      setDailyLossPercent((prev) => Math.max(0, prev + (Math.random() - 0.5) * 0.05));
      setRiskOfRuin((prev) => Math.max(0, prev + (Math.random() - 0.5) * 0.1));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const acknowledgeAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    );
  };

  const getRiskLevel = (value: number, limit: number) => {
    const percentage = (value / limit) * 100;
    if (percentage >= 90) return { level: "critical", color: "text-red-500", bg: "bg-red-900/30", border: "border-red-600" };
    if (percentage >= 70) return { level: "high", color: "text-orange-500", bg: "bg-orange-900/30", border: "border-orange-600" };
    if (percentage >= 50) return { level: "medium", color: "text-yellow-500", bg: "bg-yellow-900/30", border: "border-yellow-600" };
    return { level: "low", color: "text-green-500", bg: "bg-green-900/30", border: "border-green-600" };
  };

  const drawdownRisk = getRiskLevel(currentDrawdown, riskSettings.maxDrawdownLimit || 20);
  const dailyLossRisk = getRiskLevel(dailyLoss, riskSettings.dailyLossLimit || 2000);
  const positionsRisk = getRiskLevel(concurrentPositions, riskSettings.maxConcurrentPositions);
  const ruinRisk = getRiskLevel(riskOfRuin, riskSettings.riskOfRuinWarning);

  const overallRiskScore = Math.max(
    (currentDrawdown / (riskSettings.maxDrawdownLimit || 20)) * 100,
    (dailyLoss / (riskSettings.dailyLossLimit || 2000)) * 100,
    (concurrentPositions / riskSettings.maxConcurrentPositions) * 100,
    (riskOfRuin / riskSettings.riskOfRuinWarning) * 100
  );

  const overallRiskLevel = overallRiskScore >= 90 ? "critical" : overallRiskScore >= 70 ? "high" : overallRiskScore >= 50 ? "medium" : "low";

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        Risk Monitor
      </h3>

      {/* Overall Risk Score */}
      <div className={`rounded-lg p-6 border mb-6 ${drawdownRisk.bg} ${drawdownRisk.border}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm text-gray-400 mb-1">Overall Risk Score</div>
            <div className={`text-4xl font-bold ${drawdownRisk.color}`}>
              {overallRiskScore.toFixed(1)}%
            </div>
          </div>
          <div className={`px-4 py-2 rounded-lg font-semibold ${drawdownRisk.bg} ${drawdownRisk.color} border ${drawdownRisk.border}`}>
            {overallRiskLevel.toUpperCase()}
          </div>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all ${
              overallRiskScore >= 90 ? "bg-red-500" :
              overallRiskScore >= 70 ? "bg-orange-500" :
              overallRiskScore >= 50 ? "bg-yellow-500" :
              "bg-green-500"
            }`}
            style={{ width: `${Math.min(overallRiskScore, 100)}%` }}
          />
        </div>
      </div>

      {/* Risk Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Current Drawdown */}
        <div className={`rounded-lg p-4 border ${drawdownRisk.bg} ${drawdownRisk.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Current Drawdown</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
            </svg>
          </div>
          <div className={`text-2xl font-bold ${drawdownRisk.color}`}>
            {currentDrawdown.toFixed(2)}%
          </div>
          <div className="text-sm text-gray-400 mt-1">
            Limit: {riskSettings.maxDrawdownLimit}%
          </div>
          <div className="mt-2 bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                currentDrawdown >= (riskSettings.maxDrawdownLimit || 20) * 0.9 ? "bg-red-500" :
                currentDrawdown >= (riskSettings.maxDrawdownLimit || 20) * 0.7 ? "bg-orange-500" :
                currentDrawdown >= (riskSettings.maxDrawdownLimit || 20) * 0.5 ? "bg-yellow-500" :
                "bg-green-500"
              }`}
              style={{ width: `${Math.min((currentDrawdown / (riskSettings.maxDrawdownLimit || 20)) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Daily Loss */}
        <div className={`rounded-lg p-4 border ${dailyLossRisk.bg} ${dailyLossRisk.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Daily Loss</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className={`text-2xl font-bold ${dailyLossRisk.color}`}>
            ${dailyLoss.toFixed(2)}
          </div>
          <div className="text-sm text-gray-400 mt-1">
            {dailyLossPercent.toFixed(2)}% / Limit: {riskSettings.dailyLossPercentLimit}%
          </div>
          <div className="mt-2 bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                dailyLoss >= (riskSettings.dailyLossLimit || 2000) * 0.9 ? "bg-red-500" :
                dailyLoss >= (riskSettings.dailyLossLimit || 2000) * 0.7 ? "bg-orange-500" :
                dailyLoss >= (riskSettings.dailyLossLimit || 2000) * 0.5 ? "bg-yellow-500" :
                "bg-green-500"
              }`}
              style={{ width: `${Math.min((dailyLoss / (riskSettings.dailyLossLimit || 2000)) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Concurrent Positions */}
        <div className={`rounded-lg p-4 border ${positionsRisk.bg} ${positionsRisk.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Open Positions</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <div className={`text-2xl font-bold ${positionsRisk.color}`}>
            {concurrentPositions}
          </div>
          <div className="text-sm text-gray-400 mt-1">
            / {riskSettings.maxConcurrentPositions} max
          </div>
          <div className="mt-2 bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                concurrentPositions >= riskSettings.maxConcurrentPositions * 0.9 ? "bg-red-500" :
                concurrentPositions >= riskSettings.maxConcurrentPositions * 0.7 ? "bg-orange-500" :
                concurrentPositions >= riskSettings.maxConcurrentPositions * 0.5 ? "bg-yellow-500" :
                "bg-green-500"
              }`}
              style={{ width: `${(concurrentPositions / riskSettings.maxConcurrentPositions) * 100}%` }}
            />
          </div>
        </div>

        {/* Risk of Ruin */}
        <div className={`rounded-lg p-4 border ${ruinRisk.bg} ${ruinRisk.border}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Risk of Ruin</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div className={`text-2xl font-bold ${ruinRisk.color}`}>
            {riskOfRuin.toFixed(2)}%
          </div>
          <div className="text-sm text-gray-400 mt-1">
            Warning: {riskSettings.riskOfRuinWarning}%
          </div>
          <div className="mt-2 bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                riskOfRuin >= riskSettings.riskOfRuinWarning * 0.9 ? "bg-red-500" :
                riskOfRuin >= riskSettings.riskOfRuinWarning * 0.7 ? "bg-orange-500" :
                riskOfRuin >= riskSettings.riskOfRuinWarning * 0.5 ? "bg-yellow-500" :
                "bg-green-500"
              }`}
              style={{ width: `${Math.min((riskOfRuin / riskSettings.riskOfRuinWarning) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Risk Settings Summary */}
      <div className="bg-gray-700 rounded-lg p-4 border border-gray-600 mb-6">
        <h4 className="text-lg font-semibold text-gray-300 mb-4">Risk Settings</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-400">Max Risk/Trade:</span>
            <span className="text-white ml-2">{riskSettings.maxRiskPerTrade}%</span>
          </div>
          <div>
            <span className="text-gray-400">Max Position:</span>
            <span className="text-white ml-2">{riskSettings.maxPositionSize}%</span>
          </div>
          <div>
            <span className="text-gray-400">Max Leverage:</span>
            <span className="text-white ml-2">{riskSettings.maxLeverage}x</span>
          </div>
          <div>
            <span className="text-gray-400">Min R/R Ratio:</span>
            <span className="text-white ml-2">1:{riskSettings.minRiskRewardRatio}</span>
          </div>
        </div>
      </div>

      {/* Risk Alerts */}
      <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
        <h4 className="text-lg font-semibold text-gray-300 mb-4">Recent Alerts</h4>
        {alerts.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No recent alerts</p>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border ${
                  alert.type === "critical"
                    ? "bg-red-900/30 border-red-600"
                    : alert.type === "warning"
                    ? "bg-yellow-900/30 border-yellow-600"
                    : "bg-blue-900/30 border-blue-600"
                } ${alert.acknowledged ? "opacity-50" : ""}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2">
                    <svg
                      className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                        alert.type === "critical"
                          ? "text-red-400"
                          : alert.type === "warning"
                          ? "text-yellow-400"
                          : "text-blue-400"
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    <div>
                      <p className="text-sm text-gray-200">{alert.message}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {alert.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  {!alert.acknowledged && (
                    <button
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="px-3 py-1 bg-gray-600 hover:bg-gray-500 text-white rounded text-xs transition-colors"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
