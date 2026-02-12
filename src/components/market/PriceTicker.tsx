"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { formatPrice, formatPercentageChange } from "@/lib/utils/formatters";

export interface TickerData {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  sparkline?: number[];
}

export interface PriceTickerProps {
  data: TickerData;
  showSparkline?: boolean;
  showVolume?: boolean;
  showMarketCap?: boolean;
  compact?: boolean;
  onClick?: (symbol: string) => void;
  className?: string;
}

export default function PriceTicker({
  data,
  showSparkline = true,
  showVolume = false,
  showMarketCap = false,
  compact = false,
  onClick,
  className,
}: PriceTickerProps) {
  const [previousPrice, setPreviousPrice] = useState(data.price);
  const [priceDirection, setPriceDirection] = useState<"up" | "down" | "neutral">("neutral");
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (data.price > previousPrice) {
      if (mountedRef.current) {
        setPriceDirection("up");
      }
    } else if (data.price < previousPrice) {
      if (mountedRef.current) {
        setPriceDirection("down");
      }
    }
    if (mountedRef.current) {
      setPreviousPrice(data.price);
    }

    const timeout = setTimeout(() => {
      if (mountedRef.current) {
        setPriceDirection("neutral");
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [data.price, previousPrice]);

  const isPositive = data.change24h >= 0;
  const directionColor = priceDirection === "up" ? "text-green-500" : priceDirection === "down" ? "text-red-500" : "";
  const changeColor = isPositive ? "text-green-500" : "text-red-500";

  return (
    <div
      onClick={() => onClick?.(data.symbol)}
      className={cn(
        "flex items-center gap-4 p-3 bg-gray-900 border border-gray-800 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer",
        className
      )}
    >
      {/* Symbol and Name */}
      <div className="flex-shrink-0">
        <div className="font-bold text-white">{data.symbol}</div>
        {!compact && <div className="text-xs text-gray-500">{data.name}</div>}
      </div>

      {/* Sparkline */}
      {showSparkline && data.sparkline && data.sparkline.length > 0 && (
        <div className="flex-shrink-0 w-20 h-8">
          <svg className="w-full h-full" viewBox="0 0 100 32" preserveAspectRatio="none">
            <defs>
              <linearGradient id={`gradient-${data.symbol}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={isPositive ? "#22c55e" : "#ef4444"} stopOpacity="0.3" />
                <stop offset="100%" stopColor={isPositive ? "#22c55e" : "#ef4444"} stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon
              fill={`url(#gradient-${data.symbol})`}
              points={`
                0,32
                ${data.sparkline.map((val, i) => {
                  const x = (i / (data.sparkline!.length - 1)) * 100;
                  const min = Math.min(...data.sparkline!);
                  const max = Math.max(...data.sparkline!);
                  const y = 32 - ((val - min) / (max - min)) * 32;
                  return `${x},${y}`;
                }).join(" ")}
                100,32
              `}
            />
            <polyline
              fill="none"
              stroke={isPositive ? "#22c55e" : "#ef4444"}
              strokeWidth={2}
              points={data.sparkline.map((val, i) => {
                const x = (i / (data.sparkline!.length - 1)) * 100;
                const min = Math.min(...data.sparkline!);
                const max = Math.max(...data.sparkline!);
                const y = 32 - ((val - min) / (max - min)) * 32;
                return `${x},${y}`;
              }).join(" ")}
            />
          </svg>
        </div>
      )}

      {/* Price */}
      <div className={cn("flex-shrink-0 font-mono text-white", directionColor)}>
        {formatPrice(data.price)}
      </div>

      {/* 24h Change */}
      <div className={cn("flex-shrink-0 text-sm font-medium", changeColor)}>
        {formatPercentageChange(data.change24h)}
      </div>

      {/* Volume */}
      {showVolume && (
        <div className="flex-shrink-0 text-sm text-gray-400">
          Vol: {data.volume24h.toLocaleString()}
        </div>
      )}

      {/* Market Cap */}
      {showMarketCap && (
        <div className="flex-shrink-0 text-sm text-gray-400">
          MC: {data.marketCap.toLocaleString()}
        </div>
      )}
    </div>
  );
}

// Ticker List Component
export interface PriceTickerListProps {
  tickers: TickerData[];
  sortBy?: "price" | "change" | "volume" | "marketCap";
  sortOrder?: "asc" | "desc";
  showSparkline?: boolean;
  showVolume?: boolean;
  showMarketCap?: boolean;
  compact?: boolean;
  onTickerClick?: (symbol: string) => void;
  className?: string;
}

export function PriceTickerList({
  tickers,
  sortBy = "change",
  sortOrder = "desc",
  showSparkline = true,
  showVolume = false,
  showMarketCap = false,
  compact = false,
  onTickerClick,
  className,
}: PriceTickerListProps) {
  const sortedTickers = useMemo(() => {
    return [...tickers].sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "price":
          comparison = a.price - b.price;
          break;
        case "change":
          comparison = a.change24h - b.change24h;
          break;
        case "volume":
          comparison = a.volume24h - b.volume24h;
          break;
        case "marketCap":
          comparison = a.marketCap - b.marketCap;
          break;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [tickers, sortBy, sortOrder]);

  return (
    <div className={cn("space-y-2", className)}>
      {sortedTickers.map((ticker) => (
        <PriceTicker
          key={ticker.symbol}
          data={ticker}
          showSparkline={showSparkline}
          showVolume={showVolume}
          showMarketCap={showMarketCap}
          compact={compact}
          onClick={onTickerClick}
        />
      ))}
    </div>
  );
}

// Ticker Tape (Horizontal Scrolling)
export interface PriceTickerTapeProps {
  tickers: TickerData[];
  speed?: number;
  pauseOnHover?: boolean;
  className?: string;
  onTickerClick?: (symbol: string) => void;
}

export function PriceTickerTape({
  tickers,
  speed = 30,
  pauseOnHover = true,
  className,
  onTickerClick,
}: PriceTickerTapeProps) {
  return (
    <div className={cn("overflow-hidden bg-gray-900 border-y border-gray-800", className)}>
      <div
        className="flex gap-8 py-3 animate-marquee"
        style={{
          animationDuration: `${speed}s`,
          animationPlayState: pauseOnHover ? "paused" : "running",
        }}
      >
        {[...tickers, ...tickers].map((ticker, index) => (
          <div
            key={`${ticker.symbol}-${index}`}
            onClick={() => onTickerClick?.(ticker.symbol)}
            className="flex items-center gap-2 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
          >
            <span className="font-bold text-white">{ticker.symbol}</span>
            <span className="font-mono text-white">{formatPrice(ticker.price)}</span>
            <span
              className={cn(
                "text-sm font-medium",
                ticker.change24h >= 0 ? "text-green-500" : "text-red-500"
              )}
            >
              {formatPercentageChange(ticker.change24h)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Mini Ticker Card
export interface MiniTickerProps {
  symbol: string;
  price: number;
  change24h: number;
  onClick?: (symbol: string) => void;
  className?: string;
}

export function MiniTicker({
  symbol,
  price,
  change24h,
  onClick,
  className,
}: MiniTickerProps) {
  const isPositive = change24h >= 0;
  const changeColor = isPositive ? "text-green-500" : "text-red-500";

  return (
    <div
      onClick={() => onClick?.(symbol)}
      className={cn(
        "flex items-center justify-between p-2 bg-gray-900 border border-gray-800 rounded hover:bg-gray-800 transition-colors cursor-pointer",
        className
      )}
    >
      <span className="font-bold text-white">{symbol}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-white">{formatPrice(price)}</span>
        <span className={cn("text-sm font-medium", changeColor)}>
          {formatPercentageChange(change24h)}
        </span>
      </div>
    </div>
  );
}
