"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export interface FearGreedIndexProps {
  value: number;
  timestamp?: number;
  showHistory?: boolean;
  history?: Array<{ timestamp: number; value: number }>;
  showTrend?: boolean;
  className?: string;
}

export default function FearGreedIndex({
  value,
  timestamp,
  showHistory = false,
  history = [],
  showTrend = true,
  className,
}: FearGreedIndexProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getSentiment = (val: number) => {
    if (val >= 75) return { label: "Extreme Greed", color: "#22c55e", emoji: "😱" };
    if (val >= 55) return { label: "Greed", color: "#84cc16", emoji: "😊" };
    if (val >= 45) return { label: "Neutral", color: "#eab308", emoji: "😐" };
    if (val >= 25) return { label: "Fear", color: "#f97316", emoji: "😨" };
    return { label: "Extreme Fear", color: "#ef4444", emoji: "😱" };
  };

  const sentiment = getSentiment(value);

  // Calculate trend
  const trend = history.length > 1
    ? value - history[history.length - 2].value
    : 0;

  return (
    <Card className={cn("p-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{sentiment.emoji}</span>
          <h3 className="text-lg font-semibold text-white">Fear & Greed Index</h3>
        </div>
        {timestamp && (
          <span className="text-xs text-gray-500">
            {new Date(timestamp * 1000).toLocaleDateString()}
          </span>
        )}
      </div>

      {/* Main Display */}
      <div className="flex items-center justify-center mb-4">
        <div className="relative">
          {/* Circular Progress */}
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              fill="none"
              stroke="#1f2937"
              strokeWidth={8}
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              fill="none"
              stroke={sentiment.color}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={`${(value / 100) * 352} 352`}
              className="transition-all duration-500"
            />
          </svg>

          {/* Value */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-white">{value}</span>
            <span
              className="text-xs font-medium"
              style={{ color: sentiment.color }}
            >
              {sentiment.label}
            </span>
          </div>
        </div>
      </div>

      {/* Trend */}
      {showTrend && trend !== 0 && (
        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="text-sm text-gray-500">Trend:</span>
          <span
            className={cn(
              "text-sm font-medium",
              trend > 0 ? "text-green-500" : "text-red-500"
            )}
          >
            {trend > 0 ? "+" : ""}
            {trend.toFixed(1)}
          </span>
          <svg
            className={cn(
              "w-4 h-4",
              trend > 0 ? "text-green-500" : "text-red-500",
              trend > 0 ? "" : "rotate-180"
            )}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 10l7-7m0 0l7 7m-7-7v18"
            />
          </svg>
        </div>
      )}

      {/* Gauge */}
      <div className="relative h-4 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full mb-2">
        <div
          className="absolute top-0 bottom-0 w-1 bg-white rounded-full shadow-lg transition-all duration-500"
          style={{ left: `${value}%` }}
        />
      </div>

      {/* Scale Labels */}
      <div className="flex justify-between text-xs text-gray-500 mb-4">
        <span>Extreme Fear</span>
        <span>Fear</span>
        <span>Neutral</span>
        <span>Greed</span>
        <span>Extreme Greed</span>
      </div>

      {/* History Chart */}
      {showHistory && history.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-800">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center justify-between w-full text-sm text-gray-400 hover:text-white transition-colors"
          >
            <span>History (7 days)</span>
            <svg
              className={cn(
                "w-4 h-4 transition-transform",
                isExpanded && "rotate-180"
              )}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          {isExpanded && (
            <div className="mt-3">
              <svg className="w-full h-24" viewBox="0 0 100 50" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="historyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Area */}
                <polygon
                  fill="url(#historyGradient)"
                  points={`
                    0,50
                    ${history.map((d, i) => {
                      const x = (i / (history.length - 1)) * 100;
                      const y = 50 - (d.value / 100) * 50;
                      return `${x},${y}`;
                    }).join(" ")}
                    100,50
                  `}
                />
                {/* Line */}
                <polyline
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  points={history.map((d, i) => {
                    const x = (i / (history.length - 1)) * 100;
                    const y = 50 - (d.value / 100) * 50;
                    return `${x},${y}`;
                  }).join(" ")}
                />
                {/* Current Value Point */}
                <circle
                  cx="100"
                  cy={50 - (value / 100) * 50}
                  r={3}
                  fill="#3b82f6"
                />
              </svg>

              {/* History Values */}
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                {history.map((d, i) => (
                  <span key={i}>{d.value}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Description */}
      <div className="mt-4 pt-4 border-t border-gray-800">
        <p className="text-sm text-gray-400">
          The Fear & Greed Index measures market sentiment. A value of 0 means
          &quot;Extreme Fear&quot; while 100 means &quot;Extreme Greed&quot;.
        </p>
      </div>
    </Card>
  );
}

// Mini Fear & Greed Display
export interface MiniFearGreedProps {
  value: number;
  showLabel?: boolean;
  className?: string;
}

export function MiniFearGreed({
  value,
  showLabel = true,
  className,
}: MiniFearGreedProps) {
  const getSentiment = (val: number) => {
    if (val >= 75) return { label: "Extreme Greed", color: "bg-green-500" };
    if (val >= 55) return { label: "Greed", color: "bg-lime-500" };
    if (val >= 45) return { label: "Neutral", color: "bg-yellow-500" };
    if (val >= 25) return { label: "Fear", color: "bg-orange-500" };
    return { label: "Extreme Fear", color: "bg-red-500" };
  };

  const sentiment = getSentiment(value);

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative w-12 h-12">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            stroke="#1f2937"
            strokeWidth={4}
          />
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            stroke={sentiment.color.replace("bg-", "")}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={`${(value / 100) * 126} 126`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-white">{value}</span>
        </div>
      </div>
      {showLabel && (
        <div>
          <div className="text-xs text-gray-500">Fear & Greed</div>
          <div className="text-sm font-medium text-white">{sentiment.label}</div>
        </div>
      )}
    </div>
  );
}

// Fear & Greed Meter
export interface FearGreedMeterProps {
  value: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
}

export function FearGreedMeter({
  value,
  size = "md",
  showValue = true,
  className,
}: FearGreedMeterProps) {
  const sizeClasses = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4",
  };

  const getSentimentColor = (val: number) => {
    if (val >= 75) return "bg-green-500";
    if (val >= 55) return "bg-lime-500";
    if (val >= 45) return "bg-yellow-500";
    if (val >= 25) return "bg-orange-500";
    return "bg-red-500";
  };

  return (
    <div className={cn("w-full", className)}>
      <div className="relative h-6 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full overflow-hidden">
        {/* Marker */}
        <div
          className={cn(
            "absolute top-0 bottom-0 w-1 bg-white shadow-lg transition-all duration-500",
            sizeClasses[size]
          )}
          style={{ left: `${value}%` }}
        />
      </div>

      {/* Scale */}
      <div className="flex justify-between mt-1 text-xs text-gray-500">
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>

      {/* Value */}
      {showValue && (
        <div className="text-center mt-2">
          <span className="text-2xl font-bold text-white">{value}</span>
        </div>
      )}
    </div>
  );
}
