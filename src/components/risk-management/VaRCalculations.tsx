"use client";

import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Input from '../ui/Input';
import { useStore } from '../../lib/store';

export interface VaRCalculationsProps {
  className?: string;
}

export default function VaRCalculations({ className = '' }: VaRCalculationsProps) {
  const metrics = useStore((state) => state.metrics);
  const positions = useStore((state) => state.positions);

  const [confidenceLevel, setConfidenceLevel] = useState(95);
  const [timeHorizon, setTimeHorizon] = useState(1);
  const [method, setMethod] = useState<'historical' | 'parametric' | 'monteCarlo'>('historical');

  // Mock historical returns for demonstration
  const mockReturns = useMemo(() => {
    // Static mock daily returns
    const staticReturns = [
      0.012, -0.008, 0.015, -0.005, 0.022, -0.018, 0.010, -0.012, 0.008, -0.015,
      0.005, -0.010, 0.020, -0.022, 0.018, -0.008, 0.012, -0.005, 0.025, -0.020,
      0.015, -0.012, 0.010, -0.018, 0.022, -0.015, 0.008, -0.010, 0.018, -0.022,
      0.012, -0.008, 0.020, -0.025, 0.015, -0.010, 0.022, -0.018, 0.005, -0.012,
      0.018, -0.015, 0.010, -0.008, 0.025, -0.020, 0.012, -0.022, 0.008, -0.010,
      0.020, -0.018, 0.015, -0.012, 0.022, -0.025, 0.010, -0.008, 0.018, -0.015,
      0.012, -0.010, 0.025, -0.020, 0.015, -0.018, 0.008, -0.022, 0.020, -0.012,
      0.010, -0.015, 0.022, -0.018, 0.012, -0.008, 0.025, -0.020, 0.018, -0.022,
      0.015, -0.010, 0.020, -0.012, 0.008, -0.015, 0.022, -0.018, 0.010, -0.025,
      0.012, -0.020, 0.018, -0.015, 0.022, -0.010, 0.008, -0.012, 0.020, -0.018,
      0.015, -0.022, 0.025, -0.008, 0.010, -0.015, 0.018, -0.012, 0.022, -0.020,
      0.012, -0.018, 0.015, -0.010, 0.020, -0.022, 0.008, -0.015, 0.025, -0.012,
      0.018, -0.020, 0.022, -0.010, 0.015, -0.018, 0.020, -0.012, 0.008, -0.022,
      0.025, -0.015, 0.010, -0.018, 0.012, -0.020, 0.018, -0.015, 0.022, -0.010,
      0.015, -0.012, 0.020, -0.018, 0.008, -0.025, 0.022, -0.010, 0.018, -0.020,
      0.012, -0.015, 0.025, -0.018, 0.010, -0.022, 0.020, -0.012, 0.015, -0.008,
      0.018, -0.020, 0.022, -0.015, 0.012, -0.025, 0.008, -0.018, 0.020, -0.010,
      0.015, -0.022, 0.018, -0.012, 0.025, -0.020, 0.010, -0.018, 0.012, -0.015,
      0.022, -0.008, 0.020, -0.018, 0.015, -0.025, 0.018, -0.010, 0.012, -0.020,
      0.008, -0.022, 0.025, -0.015, 0.020, -0.018, 0.010, -0.012, 0.018, -0.025,
      0.015, -0.020, 0.022, -0.010, 0.012, -0.018, 0.008, -0.025, 0.020, -0.015,
      0.018, -0.022, 0.010, -0.020, 0.025, -0.018, 0.015, -0.012, 0.012, -0.008,
    ];
    return staticReturns;
  }, []);

  // Calculate VaR using different methods
  const varResults = useMemo(() => {
    const portfolioValue = metrics.totalEquity;
    const dailyVolatility = 0.02; // 2% daily volatility

    // Z-scores for confidence levels
    const zScores: Record<number, number> = {
      90: 1.282,
      95: 1.645,
      99: 2.326,
      99.9: 3.09,
    };

    const zScore = zScores[confidenceLevel] || 1.645;
    const sqrtTime = Math.sqrt(timeHorizon);

    // Historical VaR
    const sortedReturns = [...mockReturns].sort((a, b) => a - b);
    const historicalIndex = Math.floor((1 - confidenceLevel / 100) * sortedReturns.length);
    const historicalVaR = Math.abs(sortedReturns[historicalIndex] || 0) * portfolioValue * sqrtTime;

    // Parametric VaR (assuming normal distribution)
    const parametricVaR = portfolioValue * dailyVolatility * zScore * sqrtTime;

    // Monte Carlo VaR (using static simulated returns)
    const staticSimulatedReturns = Array.from({ length: 10000 }, (_, i) => {
      const baseReturn = (i % 100 - 50) * 0.0004 * dailyVolatility * sqrtTime;
      return baseReturn * portfolioValue;
    });
    staticSimulatedReturns.sort((a, b) => a - b);
    const monteCarloIndex = Math.floor((1 - confidenceLevel / 100) * staticSimulatedReturns.length);
    const monteCarloVaR = Math.abs(staticSimulatedReturns[monteCarloIndex] || 0);

    // Expected Shortfall (CVaR) - average loss beyond VaR
    const tailReturns = sortedReturns.slice(0, historicalIndex);
    const expectedShortfall = tailReturns.length > 0
      ? Math.abs(tailReturns.reduce((sum, r) => sum + r, 0) / tailReturns.length) * portfolioValue * sqrtTime
      : 0;

    return {
      historical: historicalVaR,
      parametric: parametricVaR,
      monteCarlo: monteCarloVaR,
      expectedShortfall,
      portfolioValue,
      dailyVolatility,
    };
  }, [metrics.totalEquity, confidenceLevel, timeHorizon, mockReturns]);

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const getVaRColor = (varValue: number, portfolioValue: number) => {
    const varPercent = varValue / portfolioValue;
    if (varPercent < 0.01) return 'text-green-400';
    if (varPercent < 0.03) return 'text-yellow-400';
    if (varPercent < 0.05) return 'text-orange-400';
    return 'text-red-400';
  };

  const getRiskLevel = (varValue: number, portfolioValue: number) => {
    const varPercent = varValue / portfolioValue;
    if (varPercent < 0.01) return { label: 'Low', variant: 'success' as const };
    if (varPercent < 0.03) return { label: 'Moderate', variant: 'warning' as const };
    if (varPercent < 0.05) return { label: 'High', variant: 'danger' as const };
    return { label: 'Very High', variant: 'danger' as const };
  };

  const currentVaR = varResults[method];
  const riskLevel = getRiskLevel(currentVaR, varResults.portfolioValue);

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Value at Risk (VaR)</h3>
          <Badge variant={riskLevel.variant}>{riskLevel.label} Risk</Badge>
        </div>
      </Card.Header>

      <Card.Body>
        {/* Settings */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Confidence Level
            </label>
            <select
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={confidenceLevel}
              onChange={(e) => setConfidenceLevel(Number(e.target.value))}
            >
              <option value={90}>90%</option>
              <option value={95}>95%</option>
              <option value={99}>99%</option>
              <option value={99.9}>99.9%</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Time Horizon (days)
            </label>
            <Input
              type="number"
              value={timeHorizon}
              onChange={(e) => setTimeHorizon(Number(e.target.value))}
              min="1"
              max="30"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Calculation Method
            </label>
            <select
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
            >
              <option value="historical">Historical Simulation</option>
              <option value="parametric">Parametric (Normal)</option>
              <option value="monteCarlo">Monte Carlo</option>
            </select>
          </div>
        </div>

        {/* Main VaR Display */}
        <div className="mb-6 p-6 bg-gray-700/50 rounded-xl">
          <div className="text-center">
            <div className="text-sm text-gray-400 mb-2">
              {confidenceLevel}% Confidence VaR ({timeHorizon} day{timeHorizon > 1 ? 's' : ''})
            </div>
            <div className={`text-4xl font-bold ${getVaRColor(currentVaR, varResults.portfolioValue)}`}>
              {formatCurrency(currentVaR)}
            </div>
            <div className="text-sm text-gray-400 mt-2">
              {formatPercent(currentVaR / varResults.portfolioValue)} of portfolio
            </div>
          </div>
        </div>

        {/* VaR Comparison */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-300 mb-3">VaR by Method</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div
              className={`p-4 rounded-lg border-2 transition-colors ${
                method === 'historical'
                  ? 'bg-blue-500/10 border-blue-500'
                  : 'bg-gray-700/30 border-gray-700'
              }`}
            >
              <div className="text-xs text-gray-400 mb-1">Historical</div>
              <div className="text-lg font-semibold text-white">
                {formatCurrency(varResults.historical)}
              </div>
            </div>
            <div
              className={`p-4 rounded-lg border-2 transition-colors ${
                method === 'parametric'
                  ? 'bg-blue-500/10 border-blue-500'
                  : 'bg-gray-700/30 border-gray-700'
              }`}
            >
              <div className="text-xs text-gray-400 mb-1">Parametric</div>
              <div className="text-lg font-semibold text-white">
                {formatCurrency(varResults.parametric)}
              </div>
            </div>
            <div
              className={`p-4 rounded-lg border-2 transition-colors ${
                method === 'monteCarlo'
                  ? 'bg-blue-500/10 border-blue-500'
                  : 'bg-gray-700/30 border-gray-700'
              }`}
            >
              <div className="text-xs text-gray-400 mb-1">Monte Carlo</div>
              <div className="text-lg font-semibold text-white">
                {formatCurrency(varResults.monteCarlo)}
              </div>
            </div>
          </div>
        </div>

        {/* Expected Shortfall */}
        <div className="mb-6 p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-orange-300 font-medium">Expected Shortfall (CVaR)</div>
              <div className="text-xs text-gray-400 mt-1">
                Average loss beyond VaR at {confidenceLevel}% confidence
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-orange-400">
                {formatCurrency(varResults.expectedShortfall)}
              </div>
              <div className="text-xs text-gray-400">
                {formatPercent(varResults.expectedShortfall / varResults.portfolioValue)}
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-700">
            <span className="text-gray-400">Portfolio Value</span>
            <span className="text-white font-medium">{formatCurrency(varResults.portfolioValue)}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-700">
            <span className="text-gray-400">Daily Volatility</span>
            <span className="text-white font-medium">{formatPercent(varResults.dailyVolatility)}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-700">
            <span className="text-gray-400">Open Positions</span>
            <span className="text-white font-medium">{positions.length}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-400">Risk Level</span>
            <Badge variant={riskLevel.variant}>{riskLevel.label}</Badge>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 p-3 bg-gray-700/30 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-gray-400">
              VaR estimates the maximum potential loss with a given confidence level over a specified time period.
              It does not predict actual losses and should be used alongside other risk management tools.
            </p>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
