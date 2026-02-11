"use client";

import React, { useMemo } from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import { useStore } from '../../lib/store';

export interface ConcentrationAnalysisProps {
  className?: string;
}

export default function ConcentrationAnalysis({ className = '' }: ConcentrationAnalysisProps) {
  const positions = useStore((state) => state.positions);
  const metrics = useStore((state) => state.metrics);

  // Calculate concentration metrics
  const concentrationData = useMemo(() => {
    const totalValue = positions.reduce((sum, pos) => sum + (pos.quantity * pos.currentPrice), 0);
    
    // Calculate exposure by symbol
    const bySymbol = positions.reduce((acc, pos) => {
      const value = pos.quantity * pos.currentPrice;
      acc[pos.symbol] = (acc[pos.symbol] || 0) + value;
      return acc;
    }, {} as Record<string, number>);

    // Calculate exposure by side
    const bySide = positions.reduce((acc, pos) => {
      const value = pos.quantity * pos.currentPrice;
      acc[pos.side] = (acc[pos.side] || 0) + value;
      return acc;
    }, {} as Record<string, number>);

    // Calculate exposure by leverage tier
    const byLeverage = positions.reduce((acc, pos) => {
      const value = pos.quantity * pos.currentPrice;
      const tier = pos.leverage <= 1 ? 'No Leverage' : pos.leverage <= 5 ? 'Low (1-5x)' : pos.leverage <= 20 ? 'Medium (5-20x)' : 'High (20x+)';
      acc[tier] = (acc[tier] || 0) + value;
      return acc;
    }, {} as Record<string, number>);

    // Calculate Herfindahl-Hirschman Index (HHI) for concentration
    const hhi = Object.values(bySymbol).reduce((sum, value) => {
      const share = totalValue > 0 ? value / totalValue : 0;
      return sum + (share * share);
    }, 0) * 10000;

    // Determine concentration level
    let concentrationLevel: { label: string; variant: 'success' | 'warning' | 'danger' };
    if (hhi < 1500) {
      concentrationLevel = { label: 'Low Concentration', variant: 'success' };
    } else if (hhi < 2500) {
      concentrationLevel = { label: 'Moderate Concentration', variant: 'warning' };
    } else {
      concentrationLevel = { label: 'High Concentration', variant: 'danger' };
    }

    // Find largest position
    const largestPosition = positions.reduce((max, pos) => {
      const value = pos.quantity * pos.currentPrice;
      return value > (max.quantity * max.currentPrice) ? pos : max;
    }, positions[0]);

    return {
      totalValue,
      bySymbol,
      bySide,
      byLeverage,
      hhi,
      concentrationLevel,
      largestPosition,
    };
  }, [positions, metrics]);

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const getBarColor = (percent: number) => {
    if (percent < 20) return 'bg-green-500';
    if (percent < 40) return 'bg-yellow-500';
    if (percent < 60) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Concentration Analysis</h3>
          <Badge variant={concentrationData.concentrationLevel.variant}>
            {concentrationData.concentrationLevel.label}
          </Badge>
        </div>
      </Card.Header>

      <Card.Body>
        {/* HHI Score */}
        <div className="mb-6 p-4 bg-gray-700/50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">Herfindahl-Hirschman Index</div>
              <div className="text-xs text-gray-500 mt-1">
                Measures portfolio concentration (0-10,000)
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">
                {concentrationData.hhi.toFixed(0)}
              </div>
              <div className="text-xs text-gray-400">
                {concentrationData.hhi < 1500 ? 'Competitive' : concentrationData.hhi < 2500 ? 'Moderately Concentrated' : 'Highly Concentrated'}
              </div>
            </div>
          </div>
        </div>

        {/* Concentration by Symbol */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-300 mb-3">By Symbol</h4>
          {Object.entries(concentrationData.bySymbol).length === 0 ? (
            <div className="text-center py-4 text-gray-400 text-sm">No positions</div>
          ) : (
            <div className="space-y-3">
              {Object.entries(concentrationData.bySymbol)
                .sort(([, a], [, b]) => b - a)
                .map(([symbol, value]) => {
                  const percent = concentrationData.totalValue > 0 ? (value / concentrationData.totalValue) * 100 : 0;
                  return (
                    <div key={symbol}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-white font-medium">{symbol}</span>
                        <span className="text-sm text-gray-400">
                          {formatCurrency(value)} ({formatPercent(percent)})
                        </span>
                      </div>
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getBarColor(percent)} transition-all duration-300`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Concentration by Side */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-300 mb-3">By Side</h4>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(concentrationData.bySide).map(([side, value]) => {
              const percent = concentrationData.totalValue > 0 ? (value / concentrationData.totalValue) * 100 : 0;
              const isLong = side === 'long';
              return (
                <div
                  key={side}
                  className={`p-4 rounded-lg ${isLong ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}
                >
                  <div className="text-xs text-gray-400 mb-1">{side.toUpperCase()}</div>
                  <div className="text-lg font-semibold text-white">
                    {formatCurrency(value)}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{formatPercent(percent)}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Concentration by Leverage */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-300 mb-3">By Leverage Tier</h4>
          <div className="space-y-2">
            {Object.entries(concentrationData.byLeverage).map(([tier, value]) => {
              const percent = concentrationData.totalValue > 0 ? (value / concentrationData.totalValue) * 100 : 0;
              return (
                <div key={tier} className="flex items-center justify-between py-2 border-b border-gray-700">
                  <span className="text-sm text-gray-300">{tier}</span>
                  <div className="text-right">
                    <div className="text-sm text-white font-medium">{formatCurrency(value)}</div>
                    <div className="text-xs text-gray-400">{formatPercent(percent)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Largest Position */}
        {concentrationData.largestPosition && (
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div className="text-sm text-blue-300 font-medium mb-2">Largest Position</div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-400">Symbol:</span>
                <span className="ml-2 text-white font-medium">{concentrationData.largestPosition.symbol}</span>
              </div>
              <div>
                <span className="text-gray-400">Side:</span>
                <span className={`ml-2 font-medium ${concentrationData.largestPosition.side === 'long' ? 'text-green-400' : 'text-red-400'}`}>
                  {concentrationData.largestPosition.side.toUpperCase()}
                </span>
              </div>
              <div>
                <span className="text-gray-400">Value:</span>
                <span className="ml-2 text-white font-medium">
                  {formatCurrency(concentrationData.largestPosition.quantity * concentrationData.largestPosition.currentPrice)}
                </span>
              </div>
              <div>
                <span className="text-gray-400">Leverage:</span>
                <span className="ml-2 text-white font-medium">{concentrationData.largestPosition.leverage}x</span>
              </div>
            </div>
          </div>
        )}

        {/* Risk Insights */}
        <div className="mt-6 p-4 bg-gray-700/30 rounded-lg">
          <div className="text-sm font-medium text-gray-300 mb-2">Risk Insights</div>
          <ul className="space-y-2 text-xs text-gray-400">
            {concentrationData.hhi >= 2500 && (
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>High concentration detected. Consider diversifying across more assets.</span>
              </li>
            )}
            {concentrationData.largestPosition && concentrationData.totalValue > 0 && (
              (() => {
                const largestPercent = (concentrationData.largestPosition.quantity * concentrationData.largestPosition.currentPrice / concentrationData.totalValue) * 100;
                if (largestPercent > 50) {
                  return (
                    <li className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <span>Largest position represents {formatPercent(largestPercent)} of portfolio.</span>
                    </li>
                  );
                }
                return null;
              })()
            )}
            {Object.keys(concentrationData.byLeverage).some(tier => tier.includes('High')) && (
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>High leverage positions detected. Monitor margin requirements closely.</span>
              </li>
            )}
            {concentrationData.hhi < 1500 && (
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Portfolio is well-diversified with low concentration risk.</span>
              </li>
            )}
          </ul>
        </div>
      </Card.Body>
    </Card>
  );
}
