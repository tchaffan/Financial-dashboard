"use client";

import React, { useState, useEffect } from "react";

interface OrderBookLevel {
  price: number;
  size: number;
  total: number;
  percentage: number;
}

interface OrderBookDisplayProps {
  symbol?: string;
}

export default function OrderBookDisplay({ symbol = "BTC" }: OrderBookDisplayProps) {
  const [bids, setBids] = useState<OrderBookLevel[]>([]);
  const [asks, setAsks] = useState<OrderBookLevel[]>([]);
  const [spread, setSpread] = useState({ value: 0, percentage: 0 });
  const [midPrice, setMidPrice] = useState(0);

  // Generate mock order book data
  useEffect(() => {
    const generateOrderBook = () => {
      const basePrice = 50000 + Math.random() * 1000;
      const newBids: OrderBookLevel[] = [];
      const newAsks: OrderBookLevel[] = [];
      let bidTotal = 0;
      let askTotal = 0;

      // Generate bids (buy orders)
      for (let i = 0; i < 10; i++) {
        const price = basePrice - (i + 1) * (10 + Math.random() * 20);
        const size = Math.random() * 2 + 0.1;
        bidTotal += size;
        newBids.push({
          price,
          size,
          total: bidTotal,
          percentage: (bidTotal / 20) * 100,
        });
      }

      // Generate asks (sell orders)
      for (let i = 0; i < 10; i++) {
        const price = basePrice + (i + 1) * (10 + Math.random() * 20);
        const size = Math.random() * 2 + 0.1;
        askTotal += size;
        newAsks.push({
          price,
          size,
          total: askTotal,
          percentage: (askTotal / 20) * 100,
        });
      }

      setBids(newBids);
      setAsks(newAsks);
      setMidPrice(basePrice);
      setSpread({
        value: newAsks[0].price - newBids[0].price,
        percentage: ((newAsks[0].price - newBids[0].price) / basePrice) * 100,
      });
    };

    generateOrderBook();
    const interval = setInterval(generateOrderBook, 2000);
    return () => clearInterval(interval);
  }, [symbol]);

  const formatPrice = (price: number) => {
    return price.toFixed(2);
  };

  const formatSize = (size: number) => {
    return size.toFixed(4);
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Order Book
        </h3>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-400">
            <span className="text-white font-semibold">{symbol}/USDT</span>
          </div>
          <div className="text-sm">
            <span className="text-gray-400">Spread:</span>
            <span className="text-yellow-400 ml-1">
              {spread.value.toFixed(2)} ({spread.percentage.toFixed(3)}%)
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asks (Sell Orders) - Displayed in reverse order */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-sm font-semibold text-red-400">Asks (Sell)</span>
          </div>
          <div className="bg-gray-700 rounded-lg overflow-hidden">
            <div className="grid grid-cols-3 gap-2 px-3 py-2 bg-gray-800 text-xs font-semibold text-gray-400">
              <div>Price (USDT)</div>
              <div className="text-right">Size</div>
              <div className="text-right">Total</div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {[...asks].reverse().map((ask, index) => (
                <div
                  key={index}
                  className="grid grid-cols-3 gap-2 px-3 py-1.5 text-sm relative hover:bg-gray-600/50 transition-colors"
                >
                  <div className="absolute inset-0 bg-red-500/10" style={{ width: `${ask.percentage}%` }}></div>
                  <div className="relative text-red-400 font-medium">{formatPrice(ask.price)}</div>
                  <div className="relative text-right text-gray-300">{formatSize(ask.size)}</div>
                  <div className="relative text-right text-gray-400">{formatSize(ask.total)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bids (Buy Orders) */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-sm font-semibold text-green-400">Bids (Buy)</span>
          </div>
          <div className="bg-gray-700 rounded-lg overflow-hidden">
            <div className="grid grid-cols-3 gap-2 px-3 py-2 bg-gray-800 text-xs font-semibold text-gray-400">
              <div>Price (USDT)</div>
              <div className="text-right">Size</div>
              <div className="text-right">Total</div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {bids.map((bid, index) => (
                <div
                  key={index}
                  className="grid grid-cols-3 gap-2 px-3 py-1.5 text-sm relative hover:bg-gray-600/50 transition-colors"
                >
                  <div className="absolute inset-0 bg-green-500/10" style={{ width: `${bid.percentage}%` }}></div>
                  <div className="relative text-green-400 font-medium">{formatPrice(bid.price)}</div>
                  <div className="relative text-right text-gray-300">{formatSize(bid.size)}</div>
                  <div className="relative text-right text-gray-400">{formatSize(bid.total)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mid Price Display */}
      <div className="mt-6 bg-gray-700 rounded-lg p-4 border border-gray-600">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-sm text-gray-400 mb-1">Mid Price</div>
            <div className="text-2xl font-bold text-white">
              ${formatPrice(midPrice)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400 mb-1">Best Ask</div>
            <div className="text-lg font-semibold text-red-400">
              ${formatPrice(asks[0]?.price || 0)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400 mb-1">Best Bid</div>
            <div className="text-lg font-semibold text-green-400">
              ${formatPrice(bids[0]?.price || 0)}
            </div>
          </div>
        </div>
      </div>

      {/* Order Book Statistics */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-700 rounded-lg p-3 border border-gray-600">
          <div className="text-xs text-gray-400 mb-1">Total Bid Volume</div>
          <div className="text-lg font-semibold text-green-400">
            {formatSize(bids.reduce((sum, b) => sum + b.size, 0))}
          </div>
        </div>
        <div className="bg-gray-700 rounded-lg p-3 border border-gray-600">
          <div className="text-xs text-gray-400 mb-1">Total Ask Volume</div>
          <div className="text-lg font-semibold text-red-400">
            {formatSize(asks.reduce((sum, a) => sum + a.size, 0))}
          </div>
        </div>
        <div className="bg-gray-700 rounded-lg p-3 border border-gray-600">
          <div className="text-xs text-gray-400 mb-1">Bid/Ask Ratio</div>
          <div className="text-lg font-semibold text-white">
            {(bids.reduce((sum, b) => sum + b.size, 0) / asks.reduce((sum, a) => sum + a.size, 0)).toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-700 rounded-lg p-3 border border-gray-600">
          <div className="text-xs text-gray-400 mb-1">Implied Direction</div>
          <div className={`text-lg font-semibold ${
            bids.reduce((sum, b) => sum + b.size, 0) > asks.reduce((sum, a) => sum + a.size, 0)
              ? "text-green-400"
              : "text-red-400"
          }`}>
            {bids.reduce((sum, b) => sum + b.size, 0) > asks.reduce((sum, a) => sum + a.size, 0)
              ? "Bullish"
              : "Bearish"}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-6 text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <div className="w-4 h-3 bg-green-500/20 rounded"></div>
          <span>Bid Depth</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-3 bg-red-500/20 rounded"></div>
          <span>Ask Depth</span>
        </div>
      </div>
    </div>
  );
}
