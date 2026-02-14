"use client";

import React, { useMemo } from 'react';
import Card from '../ui/Card';

export interface OrderBookLevel {
  price: number;
  size: number;
  total: number;
}

export interface MarketDepthProps {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  currentPrice: number;
  maxLevels?: number;
  className?: string;
}

export default function MarketDepthVisualization({
  bids,
  asks,
  currentPrice,
  maxLevels = 10,
  className = '',
}: MarketDepthProps) {
  // Calculate max total for scaling
  const maxTotal = useMemo(() => {
    const allLevels = [...bids, ...asks];
    return Math.max(...allLevels.map((l) => l.total), 1);
  }, [bids, asks]);

  // Calculate spread
  const spread = useMemo(() => {
    if (bids.length > 0 && asks.length > 0) {
      const bestBid = bids[0].price;
      const bestAsk = asks[0].price;
      return {
        value: bestAsk - bestBid,
        percent: ((bestAsk - bestBid) / bestBid) * 100,
      };
    }
    return { value: 0, percent: 0 };
  }, [bids, asks]);

  // Calculate cumulative depth
  const bidDepth = useMemo(() => {
    let cumulative = 0;
    return bids.slice(0, maxLevels).map((bid) => {
      const result = { ...bid, cumulative };
      cumulative += bid.size;
      return result;
    });
  }, [bids, maxLevels]);

  const askDepth = useMemo(() => {
    let cumulative = 0;
    return asks.slice(0, maxLevels).map((ask) => {
      const result = { ...ask, cumulative };
      cumulative += ask.size;
      return result;
    });
  }, [asks, maxLevels]);

  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatSize = (size: number) => {
    if (size >= 1000000) {
      return `${(size / 1000000).toFixed(2)}M`;
    } else if (size >= 1000) {
      return `${(size / 1000).toFixed(2)}K`;
    }
    return size.toFixed(2);
  };

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Market Depth</h3>
          <div className="flex items-center gap-4 text-sm">
            <div>
              <span className="text-gray-400">Spread:</span>
              <span className="ml-1 text-white">
                {formatPrice(spread.value)} ({spread.percent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
      </Card.Header>

      <Card.Body>
        <div className="grid grid-cols-2 gap-4">
          {/* Asks (Sells) - Reversed to show highest at top */}
          <div className="space-y-1">
            <div className="grid grid-cols-3 gap-2 text-xs text-gray-400 mb-2 px-2">
              <div>Price</div>
              <div className="text-right">Size</div>
              <div className="text-right">Total</div>
            </div>
            {[...askDepth].reverse().map((ask, index) => {
              const widthPercent = (ask.total / maxTotal) * 100;
              return (
                <div
                  key={`ask-${index}`}
                  className="relative grid grid-cols-3 gap-2 px-2 py-1 rounded hover:bg-gray-700/50 transition-colors"
                >
                  <div
                    className="absolute inset-y-0 right-0 bg-red-500/10 rounded"
                    style={{ width: `${widthPercent}%` }}
                  />
                  <div className="relative text-red-400 font-medium">
                    {formatPrice(ask.price)}
                  </div>
                  <div className="relative text-right text-gray-300">
                    {formatSize(ask.size)}
                  </div>
                  <div className="relative text-right text-gray-400">
                    {formatSize(ask.total)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bids (Buys) */}
          <div className="space-y-1">
            <div className="grid grid-cols-3 gap-2 text-xs text-gray-400 mb-2 px-2">
              <div>Price</div>
              <div className="text-right">Size</div>
              <div className="text-right">Total</div>
            </div>
            {bidDepth.map((bid, index) => {
              const widthPercent = (bid.total / maxTotal) * 100;
              return (
                <div
                  key={`bid-${index}`}
                  className="relative grid grid-cols-3 gap-2 px-2 py-1 rounded hover:bg-gray-700/50 transition-colors"
                >
                  <div
                    className="absolute inset-y-0 right-0 bg-green-500/10 rounded"
                    style={{ width: `${widthPercent}%` }}
                  />
                  <div className="relative text-green-400 font-medium">
                    {formatPrice(bid.price)}
                  </div>
                  <div className="relative text-right text-gray-300">
                    {formatSize(bid.size)}
                  </div>
                  <div className="relative text-right text-gray-400">
                    {formatSize(bid.total)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Price Indicator */}
        <div className="mt-4 pt-4 border-t border-gray-700">
          <div className="flex items-center justify-center">
            <div className="flex items-center gap-2 bg-gray-700 px-4 py-2 rounded-lg">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
              <span className="text-white font-semibold">
                Current: {formatPrice(currentPrice)}
              </span>
            </div>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
