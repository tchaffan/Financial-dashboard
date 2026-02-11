"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatNumber, formatPercentageChange } from "@/lib/utils/formatters";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Timeframe } from "@/lib/utils/constants";

export interface TimeframeData {
  timeframe: Timeframe;
  trend: "bullish" | "bearish" | "neutral";
  strength: number;
  price: number;
  change24h: number;
  volume: number;
  indicators: {
    rsi?: number;
    macd?: number;
    ema20?: number;
    ema50?: number;
  };
}

export interface MultiTimeframeProps {
  symbol: string;
  timeframes: TimeframeData[];
  selectedTimeframe?: Timeframe;
  onTimeframeSelect?: (timeframe: Timeframe) => void;
  showIndicators?: boolean;
  className?: string;
}

export default function MultiTimeframe({
  symbol,
  timeframes,
  selectedTimeframe,
  onTimeframeSelect,
  showIndicators = true,
  className,
}: MultiTimeframeProps) {
  const [expandedTimeframe, setExpandedTimeframe] = useState<Timeframe | null>(null);

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "bullish":
        return "text-green-500 bg-green-500/10 border-green-500/20";
      case "bearish":
        return "text-red-500 bg-red-500/10 border-red-500/20";
      default:
        return "text-gray-400 bg-gray-800/50 border-gray-700";
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "bullish":
        return "📈";
      case "bearish":
        return "📉";
      default:
        return "➡️";
    }
  };

  const getStrengthColor = (strength: number) => {
    if (strength >= 70) return "bg-green-500";
    if (strength >= 40) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <Card className={cn("p-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">⏱️</span>
          <h3 className="text-lg font-semibold text-white">Multi-Timeframe Analysis</h3>
          <span className="text-gray-500">{symbol}</span>
        </div>
      </div>

      {/* Timeframe Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {timeframes.map((tf) => (
          <div
            key={tf.timeframe}
            onClick={() => {
              onTimeframeSelect?.(tf.timeframe);
              setExpandedTimeframe(expandedTimeframe === tf.timeframe ? null : tf.timeframe);
            }}
            className={cn(
              "p-3 bg-gray-900 border border-gray-800 rounded-lg cursor-pointer hover:bg-gray-800 transition-all",
              selectedTimeframe === tf.timeframe && "ring-2 ring-blue-500",
              getTrendColor(tf.trend)
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{getTrendIcon(tf.trend)}</span>
                <span className="font-bold text-white">{tf.timeframe.toUpperCase()}</span>
              </div>
              <Badge
                variant={tf.trend === "bullish" ? "success" : tf.trend === "bearish" ? "danger" : "secondary"}
                size="sm"
              >
                {tf.trend.toUpperCase()}
              </Badge>
            </div>

            {/* Price */}
            <div className="mb-2">
              <div className="text-xs text-gray-500">Price</div>
              <div className="text-lg font-bold text-white">
                ${formatNumber(tf.price, 2)}
              </div>
            </div>

            {/* Change */}
            <div className="mb-2">
              <div className="text-xs text-gray-500">24h Change</div>
              <div
                className={cn(
                  "text-sm font-medium",
                  tf.change24h >= 0 ? "text-green-500" : "text-red-500"
                )}
              >
                {formatPercentageChange(tf.change24h)}
              </div>
            </div>

            {/* Strength Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-500">Strength</span>
                <span className="text-white">{tf.strength}%</span>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={cn("h-full transition-all", getStrengthColor(tf.strength))}
                  style={{ width: `${tf.strength}%` }}
                />
              </div>
            </div>

            {/* Expanded Indicators */}
            {expandedTimeframe === tf.timeframe && showIndicators && (
              <div className="mt-3 pt-3 border-t border-gray-700 space-y-2">
                {tf.indicators.rsi !== undefined && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">RSI</span>
                    <span className="text-white">{formatNumber(tf.indicators.rsi, 2)}</span>
                  </div>
                )}
                {tf.indicators.macd !== undefined && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">MACD</span>
                    <span className="text-white">{formatNumber(tf.indicators.macd, 4)}</span>
                  </div>
                )}
                {tf.indicators.ema20 !== undefined && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">EMA 20</span>
                    <span className="text-white">${formatNumber(tf.indicators.ema20, 2)}</span>
                  </div>
                )}
                {tf.indicators.ema50 !== undefined && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">EMA 50</span>
                    <span className="text-white">${formatNumber(tf.indicators.ema50, 2)}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Overall Trend Summary */}
      <div className="mt-4 p-4 bg-gray-800 rounded-lg">
        <div className="text-sm text-gray-500 mb-2">Overall Trend</div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {(() => {
              const bullishCount = timeframes.filter((tf) => tf.trend === "bullish").length;
              const bearishCount = timeframes.filter((tf) => tf.trend === "bearish").length;
              const neutralCount = timeframes.filter((tf) => tf.trend === "neutral").length;

              if (bullishCount > bearishCount && bullishCount > neutralCount) {
                return (
                  <>
                    <span className="text-2xl">🐂</span>
                    <span className="text-lg font-bold text-green-500">Bullish</span>
                  </>
                );
              } else if (bearishCount > bullishCount && bearishCount > neutralCount) {
                return (
                  <>
                    <span className="text-2xl">🐻</span>
                    <span className="text-lg font-bold text-red-500">Bearish</span>
                  </>
                );
              } else {
                return (
                  <>
                    <span className="text-2xl">😐</span>
                    <span className="text-lg font-bold text-gray-400">Neutral</span>
                  </>
                );
              }
            })()}
          </div>
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded" />
              <span className="text-gray-400">
                {timeframes.filter((tf) => tf.trend === "bullish").length} Bullish
              </span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-gray-500 rounded" />
              <span className="text-gray-400">
                {timeframes.filter((tf) => tf.trend === "neutral").length} Neutral
              </span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded" />
              <span className="text-gray-400">
                {timeframes.filter((tf) => tf.trend === "bearish").length} Bearish
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

// Timeframe Comparison Chart
export interface TimeframeComparisonProps {
  data: Array<{
    timeframe: Timeframe;
    values: Array<{ timestamp: number; value: number }>;
  }>;
  height?: number;
  className?: string;
}

export function TimeframeComparison({
  data,
  height = 200,
  className,
}: TimeframeComparisonProps) {
  const colors = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  return (
    <div className={cn("relative", className)} style={{ height }}>
      <svg className="w-full h-full">
        {data.map((tf, index) => {
          const color = colors[index % colors.length];
          const values = tf.values;
          const minValue = Math.min(...values.map((v) => v.value));
          const maxValue = Math.max(...values.map((v) => v.value));

          return (
            <g key={tf.timeframe}>
              <polyline
                fill="none"
                stroke={color}
                strokeWidth={2}
                points={values.map((v, i) => {
                  const x = (i / (values.length - 1)) * 100;
                  const y = height - ((v.value - minValue) / (maxValue - minValue)) * height;
                  return `${x},${y}`;
                }).join(" ")}
              />
              {/* Legend */}
              <text x={5} y={15 + index * 15} fill={color} fontSize={10}>
                {tf.timeframe.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Timeframe Strength Meter
export interface TimeframeStrengthProps {
  timeframes: Array<{
    timeframe: Timeframe;
    strength: number;
    trend: "bullish" | "bearish" | "neutral";
  }>;
  className?: string;
}

export function TimeframeStrength({
  timeframes,
  className,
}: TimeframeStrengthProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {timeframes.map((tf) => (
        <div key={tf.timeframe}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-white">
              {tf.timeframe.toUpperCase()}
            </span>
            <span className="text-sm text-gray-400">{tf.strength}%</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all",
                tf.trend === "bullish"
                  ? "bg-green-500"
                  : tf.trend === "bearish"
                  ? "bg-red-500"
                  : "bg-gray-500"
              )}
              style={{ width: `${tf.strength}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
