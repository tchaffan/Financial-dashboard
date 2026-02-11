"use client";

import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Input from '../ui/Input';

export interface BacktestResult {
  indicator: string;
  parameters: Record<string, number>;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalReturn: number;
  maxDrawdown: number;
  sharpeRatio: number;
  profitFactor: number;
  averageWin: number;
  averageLoss: number;
}

export interface IndicatorBacktestingProps {
  className?: string;
}

export default function IndicatorBacktesting({ className = '' }: IndicatorBacktestingProps) {
  const [selectedIndicator, setSelectedIndicator] = useState('sma-crossover');
  const [backtestPeriod, setBacktestPeriod] = useState(90);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<BacktestResult | null>(null);

  const indicatorOptions = [
    { id: 'sma-crossover', name: 'SMA Crossover', description: 'Buy when fast SMA crosses above slow SMA' },
    { id: 'ema-crossover', name: 'EMA Crossover', description: 'Buy when fast EMA crosses above slow EMA' },
    { id: 'rsi-oversold', name: 'RSI Oversold', description: 'Buy when RSI falls below 30' },
    { id: 'rsi-overbought', name: 'RSI Overbought', description: 'Sell when RSI rises above 70' },
    { id: 'macd-signal', name: 'MACD Signal', description: 'Buy when MACD crosses above signal line' },
    { id: 'bollinger-bounce', name: 'Bollinger Bounce', description: 'Buy when price touches lower band' },
  ];

  const runBacktest = async () => {
    setIsRunning(true);
    
    // Simulate backtest calculation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate mock results
    const mockResults: BacktestResult = {
      indicator: selectedIndicator,
      parameters: {
        fastPeriod: 10,
        slowPeriod: 20,
      },
      totalTrades: Math.floor(Math.random() * 50) + 20,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      totalReturn: 0,
      maxDrawdown: 0,
      sharpeRatio: 0,
      profitFactor: 0,
      averageWin: 0,
      averageLoss: 0,
    };

    const winRate = 0.4 + Math.random() * 0.3; // 40-70% win rate
    mockResults.winningTrades = Math.floor(mockResults.totalTrades * winRate);
    mockResults.losingTrades = mockResults.totalTrades - mockResults.winningTrades;
    mockResults.winRate = winRate * 100;
    mockResults.totalReturn = (Math.random() - 0.2) * 100; // -20% to +80%
    mockResults.maxDrawdown = Math.random() * 30; // 0-30%
    mockResults.sharpeRatio = (Math.random() * 2) - 0.5; // -0.5 to 1.5
    mockResults.profitFactor = winRate > 0.5 ? 1 + Math.random() * 2 : 0.5 + Math.random() * 0.5;
    mockResults.averageWin = 2 + Math.random() * 3;
    mockResults.averageLoss = 1 + Math.random() * 2;

    setResults(mockResults);
    setIsRunning(false);
  };

  const formatPercent = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const getResultColor = (value: number, higherIsBetter = true) => {
    if (higherIsBetter) {
      return value > 0 ? 'text-green-400' : 'text-red-400';
    }
    return value < 0 ? 'text-green-400' : 'text-red-400';
  };

  const getRating = (metric: string, value: number) => {
    switch (metric) {
      case 'winRate':
        if (value > 60) return { label: 'Excellent', variant: 'success' as const };
        if (value > 50) return { label: 'Good', variant: 'info' as const };
        if (value > 40) return { label: 'Fair', variant: 'warning' as const };
        return { label: 'Poor', variant: 'danger' as const };
      case 'sharpeRatio':
        if (value > 1) return { label: 'Excellent', variant: 'success' as const };
        if (value > 0.5) return { label: 'Good', variant: 'info' as const };
        if (value > 0) return { label: 'Fair', variant: 'warning' as const };
        return { label: 'Poor', variant: 'danger' as const };
      case 'profitFactor':
        if (value > 2) return { label: 'Excellent', variant: 'success' as const };
        if (value > 1.5) return { label: 'Good', variant: 'info' as const };
        if (value > 1) return { label: 'Fair', variant: 'warning' as const };
        return { label: 'Poor', variant: 'danger' as const };
      default:
        return { label: 'N/A', variant: 'gray' as const };
    }
  };

  return (
    <Card className={className}>
      <Card.Header>
        <h3 className="text-lg font-semibold text-white">Indicator Backtesting</h3>
      </Card.Header>

      <Card.Body>
        {/* Indicator Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Select Indicator Strategy
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {indicatorOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setSelectedIndicator(option.id)}
                className={`p-3 rounded-lg border-2 text-left transition-all ${
                  selectedIndicator === option.id
                    ? 'bg-blue-500/10 border-blue-500'
                    : 'bg-gray-700/30 border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="font-medium text-white">{option.name}</div>
                <div className="text-xs text-gray-400 mt-1">{option.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Backtest Period */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Backtest Period (days)
          </label>
          <Input
            type="number"
            value={backtestPeriod}
            onChange={(e) => setBacktestPeriod(Number(e.target.value))}
            min="30"
            max="365"
          />
        </div>

        {/* Run Button */}
        <Button
          variant="primary"
          onClick={runBacktest}
          disabled={isRunning}
          loading={isRunning}
          fullWidth
          className="mb-6"
        >
          {isRunning ? 'Running Backtest...' : 'Run Backtest'}
        </Button>

        {/* Results */}
        {results && (
          <div className="space-y-4">
            {/* Summary */}
            <div className="p-4 bg-gray-700/50 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-white">Backtest Results</h4>
                <Badge variant="info">{backtestPeriod} days</Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-gray-400">Total Return</div>
                  <div className={`text-xl font-bold ${getResultColor(results.totalReturn)}`}>
                    {formatPercent(results.totalReturn)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Win Rate</div>
                  <div className="text-xl font-bold text-white">
                    {results.winRate.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-700/30 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Total Trades</div>
                <div className="text-lg font-semibold text-white">{results.totalTrades}</div>
              </div>
              <div className="p-3 bg-gray-700/30 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Winning Trades</div>
                <div className="text-lg font-semibold text-green-400">{results.winningTrades}</div>
              </div>
              <div className="p-3 bg-gray-700/30 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Losing Trades</div>
                <div className="text-lg font-semibold text-red-400">{results.losingTrades}</div>
              </div>
              <div className="p-3 bg-gray-700/30 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Max Drawdown</div>
                <div className={`text-lg font-semibold ${getResultColor(results.maxDrawdown, false)}`}>
                  {formatPercent(results.maxDrawdown)}
                </div>
              </div>
              <div className="p-3 bg-gray-700/30 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Sharpe Ratio</div>
                <div className="text-lg font-semibold text-white">
                  {results.sharpeRatio.toFixed(2)}
                </div>
              </div>
              <div className="p-3 bg-gray-700/30 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Profit Factor</div>
                <div className="text-lg font-semibold text-white">
                  {results.profitFactor.toFixed(2)}
                </div>
              </div>
              <div className="p-3 bg-gray-700/30 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Avg Win</div>
                <div className="text-lg font-semibold text-green-400">
                  {formatPercent(results.averageWin)}
                </div>
              </div>
              <div className="p-3 bg-gray-700/30 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Avg Loss</div>
                <div className="text-lg font-semibold text-red-400">
                  {formatPercent(results.averageLoss)}
                </div>
              </div>
            </div>

            {/* Ratings */}
            <div className="p-4 bg-gray-700/30 rounded-lg">
              <h4 className="text-sm font-medium text-gray-300 mb-3">Performance Ratings</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Win Rate</span>
                  <Badge variant={getRating('winRate', results.winRate).variant}>
                    {getRating('winRate', results.winRate).label}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Sharpe Ratio</span>
                  <Badge variant={getRating('sharpeRatio', results.sharpeRatio).variant}>
                    {getRating('sharpeRatio', results.sharpeRatio).label}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Profit Factor</span>
                  <Badge variant={getRating('profitFactor', results.profitFactor).variant}>
                    {getRating('profitFactor', results.profitFactor).label}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Parameters Used */}
            <div className="p-4 bg-gray-700/30 rounded-lg">
              <h4 className="text-sm font-medium text-gray-300 mb-2">Parameters Used</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {Object.entries(results.parameters).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-400">{key}:</span>
                    <span className="text-white">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-xs text-yellow-200">
              Backtesting uses historical data and does not guarantee future performance. Results are hypothetical and should be used for educational purposes only.
            </p>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
