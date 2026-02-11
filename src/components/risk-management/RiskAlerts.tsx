"use client";

import React, { useState, useMemo, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { useStore } from '../../lib/store';

export interface RiskAlertConfig {
  id: string;
  type: 'daily-loss' | 'drawdown' | 'margin-level' | 'position-size' | 'concentration' | 'var-exceeded';
  enabled: boolean;
  threshold: number;
  severity: 'info' | 'warning' | 'critical';
  description: string;
}

export interface RiskAlertsProps {
  className?: string;
}

export default function RiskAlerts({ className = '' }: RiskAlertsProps) {
  const metrics = useStore((state) => state.metrics);
  const dailyLossLimit = useStore((state) => state.dailyLossLimit);
  const maxDrawdownLimit = useStore((state) => state.maxDrawdownLimit);
  const positions = useStore((state) => state.positions);
  const addAlert = useStore((state) => state.addAlert);

  const [alertConfigs, setAlertConfigs] = useState<RiskAlertConfig[]>([
    {
      id: 'daily-loss',
      type: 'daily-loss',
      enabled: true,
      threshold: 80,
      severity: 'warning',
      description: 'Alert when daily loss reaches threshold % of limit',
    },
    {
      id: 'drawdown',
      type: 'drawdown',
      enabled: true,
      threshold: 80,
      severity: 'warning',
      description: 'Alert when drawdown reaches threshold % of max limit',
    },
    {
      id: 'margin-level',
      type: 'margin-level',
      enabled: true,
      threshold: 150,
      severity: 'critical',
      description: 'Alert when margin level falls below threshold %',
    },
    {
      id: 'position-size',
      type: 'position-size',
      enabled: true,
      threshold: 50,
      severity: 'warning',
      description: 'Alert when single position exceeds threshold % of portfolio',
    },
    {
      id: 'concentration',
      type: 'concentration',
      enabled: true,
      threshold: 60,
      severity: 'warning',
      description: 'Alert when concentration (HHI) indicates high risk',
    },
    {
      id: 'var-exceeded',
      type: 'var-exceeded',
      enabled: true,
      threshold: 100,
      severity: 'critical',
      description: 'Alert when actual loss exceeds VaR estimate',
    },
  ]);

  // Check for risk conditions
  useEffect(() => {
    const checkRiskConditions = () => {
      // Daily loss check
      if (alertConfigs.find(c => c.type === 'daily-loss')?.enabled) {
        const dailyLossPercent = Math.abs(Math.min(0, metrics.dailyPnL)) / dailyLossLimit * 100;
        const config = alertConfigs.find(c => c.type === 'daily-loss');
        if (config && dailyLossPercent >= config.threshold) {
          addAlert({
            type: 'risk',
            severity: config.severity,
            title: 'Daily Loss Warning',
            message: `Daily loss has reached ${dailyLossPercent.toFixed(1)}% of limit (${Math.abs(metrics.dailyPnL).toFixed(2)} / ${dailyLossLimit})`,
            data: { dailyLossPercent, dailyPnL: metrics.dailyPnL, limit: dailyLossLimit },
          });
        }
      }

      // Drawdown check
      if (alertConfigs.find(c => c.type === 'drawdown')?.enabled) {
        const drawdownPercent = Math.abs(metrics.openDrawdown) / (metrics.totalEquity * maxDrawdownLimit) * 100;
        const config = alertConfigs.find(c => c.type === 'drawdown');
        if (config && drawdownPercent >= config.threshold) {
          addAlert({
            type: 'risk',
            severity: config.severity,
            title: 'Drawdown Warning',
            message: `Current drawdown is ${drawdownPercent.toFixed(1)}% of maximum allowed`,
            data: { drawdownPercent, openDrawdown: metrics.openDrawdown, maxLimit: maxDrawdownLimit },
          });
        }
      }

      // Margin level check
      if (alertConfigs.find(c => c.type === 'margin-level')?.enabled) {
        const config = alertConfigs.find(c => c.type === 'margin-level');
        if (config && metrics.marginLevel > 0 && metrics.marginLevel < config.threshold) {
          addAlert({
            type: 'risk',
            severity: config.severity,
            title: 'Margin Level Warning',
            message: `Margin level has fallen to ${metrics.marginLevel.toFixed(2)}%`,
            data: { marginLevel: metrics.marginLevel, threshold: config.threshold },
          });
        }
      }

      // Position size check
      if (alertConfigs.find(c => c.type === 'position-size')?.enabled && positions.length > 0) {
        const totalValue = positions.reduce((sum, pos) => sum + (pos.quantity * pos.currentPrice), 0);
        const largestPosition = positions.reduce((max, pos) => {
          const value = pos.quantity * pos.currentPrice;
          return value > (max.quantity * max.currentPrice) ? pos : max;
        }, positions[0]);
        const largestPercent = (largestPosition.quantity * largestPosition.currentPrice / totalValue) * 100;
        const config = alertConfigs.find(c => c.type === 'position-size');
        if (config && largestPercent >= config.threshold) {
          addAlert({
            type: 'risk',
            severity: config.severity,
            title: 'Position Size Warning',
            message: `${largestPosition.symbol} position represents ${largestPercent.toFixed(1)}% of portfolio`,
            data: { symbol: largestPosition.symbol, percent: largestPercent },
          });
        }
      }
    };

    checkRiskConditions();
  }, [metrics, dailyLossLimit, maxDrawdownLimit, positions, alertConfigs, addAlert]);

  const toggleAlert = (id: string) => {
    setAlertConfigs(configs =>
      configs.map(config =>
        config.id === id ? { ...config, enabled: !config.enabled } : config
      )
    );
  };

  const updateThreshold = (id: string, threshold: number) => {
    setAlertConfigs(configs =>
      configs.map(config =>
        config.id === id ? { ...config, threshold } : config
      )
    );
  };

  const updateSeverity = (id: string, severity: 'info' | 'warning' | 'critical') => {
    setAlertConfigs(configs =>
      configs.map(config =>
        config.id === id ? { ...config, severity } : config
      )
    );
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'info': return 'bg-blue-500';
      case 'warning': return 'bg-yellow-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'info': return 'info';
      case 'warning': return 'warning';
      case 'critical': return 'danger';
      default: return 'gray';
    }
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(0)}%`;
  };

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Risk Alerts</h3>
          <Badge variant="info">
            {alertConfigs.filter(c => c.enabled).length} active
          </Badge>
        </div>
      </Card.Header>

      <Card.Body>
        <div className="space-y-4">
          {alertConfigs.map((config) => (
            <div
              key={config.id}
              className={`p-4 rounded-lg border-2 transition-all ${
                config.enabled
                  ? 'bg-gray-700/50 border-gray-600'
                  : 'bg-gray-800/30 border-gray-700 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-3 h-3 rounded-full ${getSeverityColor(config.severity)}`}
                  />
                  <div>
                    <h4 className="font-medium text-white">
                      {config.type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </h4>
                    <p className="text-sm text-gray-400 mt-1">{config.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getSeverityBadge(config.severity) as any} size="sm">
                    {config.severity}
                  </Badge>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.enabled}
                      onChange={() => toggleAlert(config.id)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500" />
                  </label>
                </div>
              </div>

              {config.enabled && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Threshold</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={config.threshold}
                        onChange={(e) => updateThreshold(config.id, Number(e.target.value))}
                        className="flex-1 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-sm text-white font-medium w-12 text-right">
                        {formatPercent(config.threshold)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Severity</label>
                    <select
                      value={config.severity}
                      onChange={(e) => updateSeverity(config.id, e.target.value as any)}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="info">Info</option>
                      <option value="warning">Warning</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Current Risk Status */}
        <div className="mt-6 p-4 bg-gray-700/30 rounded-lg">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Current Risk Status</h4>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Daily P&L:</span>
              <span className={metrics.dailyPnL < 0 ? 'text-red-400' : 'text-green-400'}>
                {metrics.dailyPnL.toFixed(2)} / {dailyLossLimit}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Drawdown:</span>
              <span className="text-white">
                {Math.abs(metrics.openDrawdown).toFixed(2)} / {(metrics.totalEquity * maxDrawdownLimit).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Margin Level:</span>
              <span className={metrics.marginLevel < 100 ? 'text-red-400' : metrics.marginLevel < 150 ? 'text-yellow-400' : 'text-green-400'}>
                {metrics.marginLevel.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Open Positions:</span>
              <span className="text-white">{positions.length}</span>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-blue-200">
              Risk alerts will trigger notifications when thresholds are exceeded. Adjust thresholds based on your risk tolerance.
            </p>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
