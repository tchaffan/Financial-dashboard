"use client";

import React, { useMemo } from 'react';
import Card from '../ui/Card';

export interface PriceTick {
  price: number;
  timestamp: number;
  volume?: number;
  isBuy?: boolean;
}

export interface PriceTickHistoryProps {
  ticks: PriceTick[];
  currentPrice: number;
  maxTicks?: number;
  className?: string;
}

export default function PriceTickHistory({
  ticks,
  currentPrice,
  maxTicks = 50,
  className = '',
}: PriceTickHistoryProps) {
  const displayTicks = useMemo(() => {
    return ticks.slice(-maxTicks);
  }, [ticks, maxTicks]);

  const priceRange = useMemo(() => {
    if (displayTicks.length === 0) return { min: 0, max: 0, range: 0 };
    const prices = displayTicks.map((t) => t.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return { min, max, range: max - min };
  }, [displayTicks]);

  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  const formatVolume = (volume?: number) => {
    if (!volume) return '-';
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(2)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(2)}K`;
    }
    return volume.toFixed(2);
  };

  const getPriceColor = (price: number, prevPrice?: number) => {
    if (!prevPrice) return 'text-gray-300';
    if (price > prevPrice) return 'text-green-400';
    if (price < prevPrice) return 'text-red-400';
    return 'text-gray-300';
  };

  const getBarWidth = (price: number) => {
    if (priceRange.range === 0) return 0;
    const normalized = (price - priceRange.min) / priceRange.range;
    return normalized * 100;
  };

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Price Tick History</h3>
          <div className="flex items-center gap-4 text-sm">
            <div>
              <span className="text-gray-400">Current:</span>
              <span className="ml-1 text-white font-semibold">
                {formatPrice(currentPrice)}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Range:</span>
              <span className="ml-1 text-white">
                {formatPrice(priceRange.min)} - {formatPrice(priceRange.max)}
              </span>
            </div>
          </div>
        </div>
      </Card.Header>

      <Card.Body>
        {/* Visual tick chart */}
        <div className="mb-4 h-24 bg-gray-900 rounded-lg relative overflow-hidden">
          <div className="absolute inset-0 flex items-end justify-between px-1">
            {displayTicks.map((tick, index) => {
              const barWidth = getBarWidth(tick.price);
              const isUp = tick.isBuy !== false;
              return (
                <div
                  key={index}
                  className="flex-1 mx-px rounded-t transition-all duration-150"
                  style={{
                    height: `${barWidth}%`,
                    backgroundColor: isUp ? 'rgba(34, 197, 94, 0.6)' : 'rgba(239, 68, 68, 0.6)',
                  }}
                  title={`${formatPrice(tick.price)} @ ${formatTime(tick.timestamp)}`}
                />
              );
            })}
          </div>
          {/* Current price line */}
          <div
            className="absolute left-0 right-0 border-t-2 border-yellow-500/50"
            style={{
              top: `${getBarWidth(currentPrice)}%`,
            }}
          />
        </div>

        {/* Tick table */}
        <div className="max-h-64 overflow-y-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-gray-800">
              <tr className="text-xs text-gray-400">
                <th className="text-left py-2 px-2">Time</th>
                <th className="text-right py-2 px-2">Price</th>
                <th className="text-right py-2 px-2">Change</th>
                <th className="text-right py-2 px-2">Volume</th>
              </tr>
            </thead>
            <tbody>
              {[...displayTicks].reverse().map((tick, index) => {
                const prevTick = displayTicks[displayTicks.length - 1 - index - 1];
                const change = prevTick ? tick.price - prevTick.price : 0;
                const changePercent = prevTick ? (change / prevTick.price) * 100 : 0;
                
                return (
                  <tr
                    key={index}
                    className="text-sm border-t border-gray-700/50 hover:bg-gray-700/30 transition-colors"
                  >
                    <td className="py-2 px-2 text-gray-400">
                      {formatTime(tick.timestamp)}
                    </td>
                    <td className={`py-2 px-2 text-right font-medium ${getPriceColor(tick.price, prevTick?.price)}`}>
                      {formatPrice(tick.price)}
                    </td>
                    <td className={`py-2 px-2 text-right ${change > 0 ? 'text-green-400' : change < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                      {change !== 0 ? (
                        <>
                          {change > 0 ? '+' : ''}
                          {change.toFixed(2)} ({changePercent.toFixed(3)}%)
                        </>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-2 px-2 text-right text-gray-400">
                      {formatVolume(tick.volume)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {displayTicks.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            No price ticks available
          </div>
        )}
      </Card.Body>
    </Card>
  );
}
