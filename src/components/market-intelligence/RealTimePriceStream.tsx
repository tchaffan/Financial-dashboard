"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  ArrowUp, 
  ArrowDown, 
  Activity, 
  Users, 
  Zap,
  TrendingUp,
  TrendingDown,
  Clock,
  Wifi,
  WifiOff
} from "lucide-react";
import type { PriceStreamData } from "@/types/market-intelligence";
import { mockPriceStreamData, mockPriceHistory } from "@/lib/mock-data/market-intelligence";

interface RealTimePriceStreamProps {
  symbol?: string;
}

export function RealTimePriceStream({ symbol = "BTC" }: RealTimePriceStreamProps) {
  const [priceData, setPriceData] = useState<PriceStreamData>(mockPriceStreamData[symbol] || mockPriceStreamData.BTC);
  const [priceHistory, setPriceHistory] = useState(mockPriceHistory.BTC);
  const [isConnected, setIsConnected] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Simulate real-time price updates
  useEffect(() => {
    const interval = setInterval(() => {
      const baseData = mockPriceStreamData[symbol] || mockPriceStreamData.BTC;
      const variation = (Math.random() - 0.5) * baseData.price * 0.002;
      const newPrice = baseData.price + variation;
      const newBid = newPrice - Math.random() * 2;
      const newAsk = newPrice + Math.random() * 2;
      
      setPriceData(prev => ({
        ...prev,
        price: newPrice,
        bid: newBid,
        ask: newAsk,
        bidAskSpread: newAsk - newBid,
        spreadPercent: ((newAsk - newBid) / newPrice) * 100,
        latency: Math.floor(Math.random() * 50) + 20,
        lastUpdate: new Date(),
        timestamp: new Date(),
      }));

      setPriceHistory(prev => {
        const newHistory = [...prev.slice(-20), {
          price: newPrice,
          timestamp: new Date(),
        }];
        return newHistory;
      });

      setLastUpdate(new Date());
    }, 2000);

    return () => clearInterval(interval);
  }, [symbol]);

  // Simulate connection status
  useEffect(() => {
    const connectionCheck = setInterval(() => {
      setIsConnected(Math.random() > 0.05);
    }, 10000);
    return () => clearInterval(connectionCheck);
  }, []);

  const formatPrice = (price: number) => {
    if (price >= 1000) {
      return price.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    }
    return price.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 4,
      maximumFractionDigits: 6,
    });
  };

  const getSparklinePath = () => {
    if (priceHistory.length < 2) return "";
    const minPrice = Math.min(...priceHistory.map(p => p.price));
    const maxPrice = Math.max(...priceHistory.map(p => p.price));
    const range = maxPrice - minPrice || 1;
    
    const width = 100;
    const height = 40;
    
    const points = priceHistory.map((point, index) => {
      const x = (index / (priceHistory.length - 1)) * width;
      const y = height - ((point.price - minPrice) / range) * height;
      return `${x},${y}`;
    });
    
    return `M ${points.join(" L ")}`;
  };

  const isPositiveChange = priceData.priceChange24h >= 0;

  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className={`w-5 h-5 ${isConnected ? "text-[#10b981]" : "text-[#ef4444]"}`} />
          <h3 className="text-white font-semibold">Real-Time Price Stream</h3>
          {isConnected ? (
            <span className="flex items-center gap-1 text-xs text-[#10b981]">
              <span className="w-2 h-2 bg-[#10b981] rounded-full live-pulse" />
              Live
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs text-[#ef4444]">
              <WifiOff className="w-3 h-3" />
              Disconnected
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-[#6b7280]">
          <Clock className="w-3 h-3" />
          <span>Latency: {priceData.latency}ms</span>
        </div>
      </div>

      {/* Main Price Display */}
      <div className="flex items-end justify-between mb-4">
        <div>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-white font-mono-nums">
              {formatPrice(priceData.price)}
            </span>
            <div className={`flex items-center gap-1 ${isPositiveChange ? "text-[#10b981]" : "text-[#ef4444]"}`}>
              {isPositiveChange ? (
                <ArrowUp className="w-4 h-4" />
              ) : (
                <ArrowDown className="w-4 h-4" />
              )}
              <span className="font-medium">
                {isPositiveChange ? "+" : ""}{priceData.priceChangePercent24h.toFixed(2)}%
              </span>
            </div>
          </div>
          <div className="text-[#6b7280] text-sm mt-1">
            {symbol} / USD
          </div>
        </div>

        {/* Mini Sparkline */}
        <div className="w-32 h-10">
          <svg viewBox="0 0 100 40" className="w-full h-full">
            <defs>
              <linearGradient id="sparklineGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isPositiveChange ? "#10b981" : "#ef4444"} stopOpacity="0.3" />
                <stop offset="100%" stopColor={isPositiveChange ? "#10b981" : "#ef4444"} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={getSparklinePath()}
              fill="none"
              stroke={isPositiveChange ? "#10b981" : "#ef4444"}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Bid-Ask Spread */}
      <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-[#0a0a0f] rounded-lg">
        <div className="text-center">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Bid</p>
          <p className="text-white font-mono-nums">{formatPrice(priceData.bid)}</p>
        </div>
        <div className="text-center border-x border-[#2a2a3a]">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Ask</p>
          <p className="text-white font-mono-nums">{formatPrice(priceData.ask)}</p>
        </div>
        <div className="text-center">
          <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-1">Spread</p>
          <p className="text-white font-mono-nums">{priceData.spreadPercent.toFixed(3)}%</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#12121a] rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-[#f59e0b]" />
            <span className="text-[#6b7280] text-xs uppercase tracking-wider">Volatility</span>
          </div>
          <p className="text-white font-semibold">{priceData.volatilityIndex.toFixed(1)}</p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3 text-[#10b981]" />
            <span className="text-[#10b981] text-xs">High</span>
          </div>
        </div>

        <div className="bg-[#12121a] rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-[#3b82f6]" />
            <span className="text-[#6b7280] text-xs uppercase tracking-wider">24h Volume</span>
          </div>
          <p className="text-white font-semibold">
            ${(priceData.volume24h / 1000000000).toFixed(2)}B
          </p>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-[#6b7280] text-xs">High liquidity</span>
          </div>
        </div>

        <div className="bg-[#12121a] rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-[#8b5cf6]" />
            <span className="text-[#6b7280] text-xs uppercase tracking-wider">Subscribers</span>
          </div>
          <p className="text-white font-semibold">
            {(priceData.subscribers / 1000).toFixed(0)}K
          </p>
          <div className="flex items-center gap-1 mt-1">
            <ArrowUp className="w-3 h-3 text-[#10b981]" />
            <span className="text-[#10b981] text-xs">+2.4%</span>
          </div>
        </div>

        <div className="bg-[#12121a] rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-[#06b6d4]" />
            <span className="text-[#6b7280] text-xs uppercase tracking-wider">24h Range</span>
          </div>
          <p className="text-white font-semibold">
            {formatPrice(priceData.low24h)} - {formatPrice(priceData.high24h)}
          </p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3 text-[#10b981]" />
            <span className="text-[#10b981] text-xs">{((priceData.high24h - priceData.low24h) / priceData.low24h * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Last Update Indicator */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#2a2a3a]">
        <div className="flex items-center gap-2 text-xs text-[#6b7280]">
          <Wifi className={`w-3 h-3 ${isConnected ? "text-[#10b981]" : "text-[#ef4444]"}`} />
          <span>Data stream {isConnected ? "active" : "paused"}</span>
        </div>
        <div className="text-xs text-[#6b7280]">
          Last update: {lastUpdate.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
