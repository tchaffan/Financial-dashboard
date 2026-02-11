"use client";

import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

export interface FactorExposure {
  factor: string;
  exposure: number;
  contribution: number;
  beta: number;
  category: 'market' | 'sector' | 'style' | 'risk';
}

export interface FactorExposureTrackingProps {
  className?: string;
}

export default function FactorExposureTracking({ className = '' }: FactorExposureTrackingProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [viewMode, setViewMode] = useState<'exposure' | 'contribution'>('exposure');

  // Mock factor exposure data
  const [factors, setFactors] = useState<FactorExposure[]>([
    { factor: 'Market Beta', exposure: 1.2, contribution: 0.35, beta: 1.2, category: 'market' },
    { factor: 'Momentum', exposure: 0.8, contribution: 0.15, beta: 0.8, category: 'style' },
    { factor: 'Value', exposure: -0.3, contribution: -0.05, beta: -0.3, category: 'style' },
    { factor: 'Size', exposure: 0.5, contribution: 0.10, beta: 0.5, category: 'style' },
    { factor: 'Volatility', exposure: 1.5, contribution: 0.25, beta: 1.5, category: 'risk' },
    { factor: 'Liquidity', exposure: -0.2, contribution: -0.03, beta: -0.2, category: 'risk' },
    { factor: 'Technology', exposure: 0.9, contribution: 0.18, beta: 0.9, category: 'sector' },
    { factor: 'DeFi', exposure: 1.1, contribution: 0.22, beta: 1.1, category: 'sector' },
  ]);

  const totalExposure = useMemo(() => {
    return Math.abs(factors.reduce((sum, f) => sum + f.exposure, 0));
  }, [factors]);

  const totalContribution = useMemo(() => {
    return factors.reduce((sum, f) => sum + f.contribution, 0);
  }, [factors]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'market': return 'bg-blue-500';
      case 'sector': return 'bg-purple-500';
      case 'style': return 'bg-green-500';
      case 'risk': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getExposureColor = (exposure: number) => {
    if (exposure > 1) return 'bg-red-500';
    if (exposure > 0.5) return 'bg-orange-500';
    if (exposure > 0) return 'bg-green-500';
    if (exposure > -0.5) return 'bg-blue-500';
    return 'bg-cyan-500';
  };

  const formatNumber = (value: number) => {
    return value.toFixed(2);
  };

  const formatPercent = (value: number) => {
    return `${value >= 0 ? '+' : ''}${(value * 100).toFixed(1)}%`;
  };

  const groupedFactors = useMemo(() => {
    const groups: Record<string, FactorExposure[]> = {
      market: [],
      sector: [],
      style: [],
      risk: [],
    };
    factors.forEach((factor) => {
      groups[factor.category].push(factor);
    });
    return groups;
  }, [factors]);

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Factor Exposure</h3>
          <Badge variant="info">{factors.length} factors</Badge>
        </div>
      </Card.Header>

      <Card.Body>
        {/* Time Range Selector */}
        <div className="mb-4 flex gap-2">
          {(['7d', '30d', '90d'] as const).map((range) => (
            <Button
              key={range}
              size="sm"
              variant={timeRange === range ? 'primary' : 'secondary'}
              onClick={() => setTimeRange(range)}
            >
              {range.toUpperCase()}
            </Button>
          ))}
        </div>

        {/* View Mode Toggle */}
        <div className="mb-6 flex gap-2">
          <Button
            size="sm"
            variant={viewMode === 'exposure' ? 'primary' : 'secondary'}
            onClick={() => setViewMode('exposure')}
          >
            Exposure
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'contribution' ? 'primary' : 'secondary'}
            onClick={() => setViewMode('contribution')}
          >
            Contribution
          </Button>
        </div>

        {/* Summary Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="p-3 bg-gray-700/30 rounded-lg">
            <div className="text-xs text-gray-400 mb-1">Total Exposure</div>
            <div className="text-xl font-bold text-white">
              {formatNumber(totalExposure)}
            </div>
          </div>
          <div className="p-3 bg-gray-700/30 rounded-lg">
            <div className="text-xs text-gray-400 mb-1">Total Contribution</div>
            <div className={`text-xl font-bold ${totalContribution >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatPercent(totalContribution)}
            </div>
          </div>
        </div>

        {/* Factor Breakdown by Category */}
        <div className="space-y-4">
          {Object.entries(groupedFactors).map(([category, categoryFactors]) => (
            <div key={category}>
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${getCategoryColor(category)}`} />
                <h4 className="font-medium text-white capitalize">{category}</h4>
                <Badge variant="gray" size="sm">{categoryFactors.length}</Badge>
              </div>
              <div className="space-y-2 ml-4">
                {categoryFactors.map((factor) => (
                  <div key={factor.factor} className="p-3 bg-gray-700/30 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white">{factor.factor}</span>
                        <Badge variant="gray" size="sm">β: {formatNumber(factor.beta)}</Badge>
                      </div>
                      <div className="text-right">
                        <div className={`text-sm font-semibold ${
                          viewMode === 'exposure'
                            ? factor.exposure > 0 ? 'text-green-400' : 'text-red-400'
                            : factor.contribution > 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {viewMode === 'exposure'
                            ? formatNumber(factor.exposure)
                            : formatPercent(factor.contribution)}
                        </div>
                      </div>
                    </div>
                    <div className="h-2 bg-gray-600 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${getExposureColor(factor.exposure)}`}
                        style={{
                          width: `${Math.abs(viewMode === 'exposure' ? factor.exposure : factor.contribution) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Risk Analysis */}
        <div className="mt-6 p-4 bg-gray-700/30 rounded-lg">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Risk Analysis</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Market Sensitivity:</span>
              <span className="text-white font-medium">
                {factors.find(f => f.factor === 'Market Beta')?.exposure.toFixed(2) || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Volatility Exposure:</span>
              <span className="text-white font-medium">
                {factors.find(f => f.factor === 'Volatility')?.exposure.toFixed(2) || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Liquidity Risk:</span>
              <span className={`font-medium ${factors.find(f => f.factor === 'Liquidity')?.exposure && factors.find(f => f.factor === 'Liquidity')!.exposure < 0 ? 'text-green-400' : 'text-red-400'}`}>
                {factors.find(f => f.factor === 'Liquidity')?.exposure.toFixed(2) || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Insights */}
        <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
          <h4 className="text-sm font-medium text-blue-300 mb-2">Factor Insights</h4>
          <ul className="space-y-1 text-xs text-blue-200">
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>
                {totalExposure > 3
                  ? 'High factor exposure detected. Consider reducing position sizes or diversifying.'
                  : totalExposure > 2
                  ? 'Moderate factor exposure. Monitor closely during volatile periods.'
                  : 'Factor exposure is within acceptable range.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>
                {factors.filter(f => f.exposure > 1).length > 0
                  ? `${factors.filter(f => f.exposure > 1).length} factors have high exposure (>1.0).`
                  : 'No factors have excessive exposure.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>
                {factors.filter(f => f.category === 'risk').reduce((sum, f) => sum + Math.abs(f.exposure), 0) > 2
                  ? 'Risk factors contribute significantly to portfolio volatility.'
                  : 'Risk factors are well-balanced.'}
              </span>
            </li>
          </ul>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 p-3 bg-gray-700/30 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-gray-400">
              Factor exposure analysis helps understand portfolio risk drivers. Values are based on historical correlations and may not predict future performance.
            </p>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
