"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatPrice, formatNumber } from "@/lib/utils/formatters";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

export interface OrderBookLevel {
  price: number;
  amount: number;
  total: number;
}

export interface MarketDepthProps {
  asks: OrderBookLevel[];
  bids: OrderBookLevel[];
  maxLevels?: number;
  showCumulative?: boolean;
  showMidPrice?: boolean;
  onPriceClick?: (price: number, side: "buy" | "sell") => void;
  className?: string;
}

export default function MarketDepth({
  asks,
  bids,
  maxLevels = 10,
  showCumulative = true,
  showMidPrice = true,
  onPriceClick,
  className,
}: MarketDepthProps) {
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);

  const displayAsks = asks.slice(0, maxLevels).reverse();
  const displayBids = bids.slice(0, maxLevels);

  const maxTotal = Math.max(
    ...asks.map((a) => a.total),
    ...bids.map((b) => b.total)
  );

  const midPrice =
    asks.length > 0 && bids.length > 0
      ? (asks[0].price + bids[0].price) / 2
      : null;

  const spread =
    asks.length > 0 && bids.length > 0
      ? asks[0].price - bids[0].price
      : null;

  const spreadPercentage =
    spread && midPrice ? (spread / midPrice) * 100 : null;

  const handlePriceClick = (price: number, side: "buy" | "sell") => {
    setSelectedPrice(price);
    onPriceClick?.(price, side);
  };

  return (
    <Card className={cn("p-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Order Book</h3>
        <Badge variant="secondary" size="sm">
          {asks.length + bids.length} levels
        </Badge>
      </div>

      {/* Mid Price and Spread */}
      {showMidPrice && midPrice && (
        <div className="flex items-center justify-between py-3 px-4 bg-gray-800 rounded-lg mb-4">
          <div className="text-center">
            <div className="text-xs text-gray-500">Mid Price</div>
            <div className="text-lg font-bold text-white">
              {formatPrice(midPrice)}
            </div>
          </div>
          {spread && spreadPercentage && (
            <div className="text-center">
              <div className="text-xs text-gray-500">Spread</div>
              <div className="text-sm font-medium text-white">
                {formatPrice(spread)} ({spreadPercentage.toFixed(3)}%)
              </div>
            </div>
          )}
        </div>
      )}

      {/* Order Book */}
      <div className="space-y-1">
        {/* Header */}
        <div className="grid grid-cols-3 gap-2 px-2 py-1 text-xs text-gray-500">
          <div>Price</div>
          <div className="text-right">Amount</div>
          {showCumulative && <div className="text-right">Total</div>}
        </div>

        {/* Asks (Sell Orders) */}
        {displayAsks.map((ask, index) => (
          <div
            key={`ask-${index}`}
            onClick={() => handlePriceClick(ask.price, "sell")}
            className={cn(
              "grid grid-cols-3 gap-2 px-2 py-1 rounded cursor-pointer hover:bg-gray-800 transition-colors relative",
              selectedPrice === ask.price && "bg-blue-600/20"
            )}
          >
            {/* Background bar */}
            <div
              className="absolute inset-y-0 right-0 bg-red-500/10 rounded"
              style={{ width: `${(ask.total / maxTotal) * 100}%` }}
            />
            <div className="relative text-red-500 font-medium">
              {formatPrice(ask.price)}
            </div>
            <div className="relative text-right text-white">
              {formatNumber(ask.amount, 4)}
            </div>
            {showCumulative && (
              <div className="relative text-right text-gray-400">
                {formatNumber(ask.total, 2)}
              </div>
            )}
          </div>
        ))}

        {/* Current Price Line */}
        {midPrice && (
          <div className="py-2 px-2 bg-gray-700 rounded text-center">
            <span className="text-lg font-bold text-white">
              {formatPrice(midPrice)}
            </span>
          </div>
        )}

        {/* Bids (Buy Orders) */}
        {displayBids.map((bid, index) => (
          <div
            key={`bid-${index}`}
            onClick={() => handlePriceClick(bid.price, "buy")}
            className={cn(
              "grid grid-cols-3 gap-2 px-2 py-1 rounded cursor-pointer hover:bg-gray-800 transition-colors relative",
              selectedPrice === bid.price && "bg-blue-600/20"
            )}
          >
            {/* Background bar */}
            <div
              className="absolute inset-y-0 right-0 bg-green-500/10 rounded"
              style={{ width: `${(bid.total / maxTotal) * 100}%` }}
            />
            <div className="relative text-green-500 font-medium">
              {formatPrice(bid.price)}
            </div>
            <div className="relative text-right text-white">
              {formatNumber(bid.amount, 4)}
            </div>
            {showCumulative && (
              <div className="relative text-right text-gray-400">
                {formatNumber(bid.total, 2)}
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

// Depth Chart Component
export interface DepthChartProps {
  asks: Array<{ price: number; amount: number }>;
  bids: Array<{ price: number; amount: number }>;
  height?: number;
  showTooltip?: boolean;
  onPriceHover?: (price: number) => void;
  className?: string;
}

export function DepthChart({
  asks,
  bids,
  height = 200,
  showTooltip = true,
  onPriceHover,
  className,
}: DepthChartProps) {
  const [hoveredPrice, setHoveredPrice] = useState<number | null>(null);

  // Calculate cumulative amounts
  const cumulativeAsks = asks.reduce((acc, ask) => {
    const lastTotal = acc.length > 0 ? acc[acc.length - 1].total : 0;
    acc.push({ ...ask, total: lastTotal + ask.amount });
    return acc;
  }, [] as Array<{ price: number; amount: number; total: number }>);

  const cumulativeBids = bids.reduce((acc, bid) => {
    const lastTotal = acc.length > 0 ? acc[acc.length - 1].total : 0;
    acc.push({ ...bid, total: lastTotal + bid.amount });
    return acc;
  }, [] as Array<{ price: number; amount: number; total: number }>);

  const maxTotal = Math.max(
    ...cumulativeAsks.map((a) => a.total),
    ...cumulativeBids.map((b) => b.total)
  );

  const minPrice = Math.min(...bids.map((b) => b.price));
  const maxPrice = Math.max(...asks.map((a) => a.price));

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!showTooltip) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const price = minPrice + (x / rect.width) * (maxPrice - minPrice);
    setHoveredPrice(price);
    onPriceHover?.(price);
  };

  const handleMouseLeave = () => {
    setHoveredPrice(null);
  };

  return (
    <div className={cn("relative", className)} style={{ height }}>
      <svg
        className="w-full h-full"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Bids Area */}
        <polygon
          fill="rgba(34, 197, 94, 0.3)"
          points={`
            0,${height}
            ${cumulativeBids.map((b) => {
              const x = ((b.price - minPrice) / (maxPrice - minPrice)) * 100;
              const y = height - (b.total / maxTotal) * height;
              return `${x},${y}`;
            }).join(" ")}
            ${((bids[0]?.price || minPrice - minPrice) / (maxPrice - minPrice)) * 100},${height}
          `}
        />
        <polyline
          fill="none"
          stroke="#22c55e"
          strokeWidth={2}
          points={cumulativeBids.map((b) => {
            const x = ((b.price - minPrice) / (maxPrice - minPrice)) * 100;
            const y = height - (b.total / maxTotal) * height;
            return `${x},${y}`;
          }).join(" ")}
        />

        {/* Asks Area */}
        <polygon
          fill="rgba(239, 68, 68, 0.3)"
          points={`
            ${((asks[0]?.price || maxPrice - minPrice) / (maxPrice - minPrice)) * 100},${height}
            ${cumulativeAsks.map((a) => {
              const x = ((a.price - minPrice) / (maxPrice - minPrice)) * 100;
              const y = height - (a.total / maxTotal) * height;
              return `${x},${y}`;
            }).join(" ")}
            100,${height}
          `}
        />
        <polyline
          fill="none"
          stroke="#ef4444"
          strokeWidth={2}
          points={cumulativeAsks.map((a) => {
            const x = ((a.price - minPrice) / (maxPrice - minPrice)) * 100;
            const y = height - (a.total / maxTotal) * height;
            return `${x},${y}`;
          }).join(" ")}
        />

        {/* Mid Price Line */}
        <line
          x1="50"
          y1="0"
          x2="50"
          y2={height}
          stroke="#6b7280"
          strokeWidth={1}
          strokeDasharray="4"
        />
      </svg>

      {/* Tooltip */}
      {showTooltip && hoveredPrice && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm">
          <div className="text-white font-medium">{formatPrice(hoveredPrice)}</div>
        </div>
      )}
    </div>
  );
}

// Market Depth Summary
export interface MarketDepthSummaryProps {
  totalBidVolume: number;
  totalAskVolume: number;
  bidAskRatio: number;
  avgBidPrice: number;
  avgAskPrice: number;
  className?: string;
}

export function MarketDepthSummary({
  totalBidVolume,
  totalAskVolume,
  bidAskRatio,
  avgBidPrice,
  avgAskPrice,
  className,
}: MarketDepthSummaryProps) {
  return (
    <div className={cn("grid grid-cols-2 md:grid-cols-4 gap-3", className)}>
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">Total Bid Volume</div>
        <div className="text-lg font-bold text-green-500 mt-1">
          {formatNumber(totalBidVolume, 2)}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">Total Ask Volume</div>
        <div className="text-lg font-bold text-red-500 mt-1">
          {formatNumber(totalAskVolume, 2)}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">Bid/Ask Ratio</div>
        <div className="text-lg font-bold text-white mt-1">
          {bidAskRatio.toFixed(2)}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">Avg Spread</div>
        <div className="text-lg font-bold text-white mt-1">
          {formatPrice(avgAskPrice - avgBidPrice)}
        </div>
      </div>
    </div>
  );
}
