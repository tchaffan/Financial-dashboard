"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { TechnicalIndicator as IndicatorType } from "@/lib/utils/constants";
import { formatNumber, formatPercentage } from "@/lib/utils/formatters";

export interface IndicatorValue {
  name: string;
  value: number;
  signal?: "buy" | "sell" | "neutral";
  change?: number;
}

export interface TechnicalIndicatorProps {
  indicators: IndicatorValue[];
  layout?: "horizontal" | "vertical" | "grid";
  showSignal?: boolean;
  showChange?: boolean;
  className?: string;
  onIndicatorClick?: (indicator: IndicatorValue) => void;
}

export default function TechnicalIndicator({
  indicators,
  layout = "horizontal",
  showSignal = true,
  showChange = true,
  className,
  onIndicatorClick,
}: TechnicalIndicatorProps) {
  const [selectedIndicator, setSelectedIndicator] = useState<string | null>(null);

  const getSignalColor = (signal?: string) => {
    switch (signal) {
      case "buy":
        return "text-green-500 bg-green-500/10 border-green-500/20";
      case "sell":
        return "text-red-500 bg-red-500/10 border-red-500/20";
      default:
        return "text-gray-400 bg-gray-800/50 border-gray-700";
    }
  };

  const getSignalIcon = (signal?: string) => {
    switch (signal) {
      case "buy":
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        );
      case "sell":
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
          </svg>
        );
    }
  };

  const layoutClasses = {
    horizontal: "flex flex-wrap gap-3",
    vertical: "flex flex-col gap-2",
    grid: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3",
  };

  return (
    <div className={cn(layoutClasses[layout], className)}>
      {indicators.map((indicator) => (
        <div
          key={indicator.name}
          onClick={() => {
            setSelectedIndicator(indicator.name);
            onIndicatorClick?.(indicator);
          }}
          className={cn(
            "p-3 rounded-lg border transition-all duration-200 cursor-pointer",
            "hover:bg-gray-800/50",
            selectedIndicator === indicator.name && "ring-2 ring-blue-500",
            getSignalColor(indicator.signal)
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium uppercase tracking-wide">
              {indicator.name}
            </span>
            {showSignal && (
              <div className="flex items-center gap-1">
                {getSignalIcon(indicator.signal)}
              </div>
            )}
          </div>
          <div className="text-lg font-bold">
            {formatNumber(indicator.value, 2)}
          </div>
          {showChange && indicator.change !== undefined && (
            <div
              className={cn(
                "text-xs mt-1",
                indicator.change > 0 ? "text-green-500" : indicator.change < 0 ? "text-red-500" : "text-gray-400"
              )}
            >
              {indicator.change > 0 ? "+" : ""}
              {formatPercentage(indicator.change)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Single Indicator Display
export interface SingleIndicatorProps {
  name: string;
  value: number;
  signal?: "buy" | "sell" | "neutral";
  threshold?: { buy: number; sell: number };
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SingleIndicator({
  name,
  value,
  signal,
  threshold,
  showLabel = true,
  size = "md",
  className,
}: SingleIndicatorProps) {
  // Auto-determine signal based on threshold
  const autoSignal = signal || (() => {
    if (!threshold) return "neutral";
    if (value >= threshold.buy) return "buy";
    if (value <= threshold.sell) return "sell";
    return "neutral";
  })();

  const sizeClasses = {
    sm: "text-sm",
    md: "text-lg",
    lg: "text-2xl",
  };

  const signalColors = {
    buy: "text-green-500",
    sell: "text-red-500",
    neutral: "text-gray-400",
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {showLabel && (
        <span className="text-xs text-gray-500 uppercase tracking-wide">
          {name}
        </span>
      )}
      <span className={cn("font-bold", sizeClasses[size], signalColors[autoSignal])}>
        {formatNumber(value, 2)}
      </span>
    </div>
  );
}

// Indicator Gauge Component
export interface IndicatorGaugeProps {
  name: string;
  value: number;
  min: number;
  max: number;
  zones?: Array<{ from: number; to: number; color: string; label: string }>;
  showLabel?: boolean;
  className?: string;
}

export function IndicatorGauge({
  name,
  value,
  min,
  max,
  zones = [
    { from: min, to: (max - min) * 0.33 + min, color: "#22c55e", label: "Oversold" },
    { from: (max - min) * 0.33 + min, to: (max - min) * 0.66 + min, color: "#f59e0b", label: "Neutral" },
    { from: (max - min) * 0.66 + min, to: max, color: "#ef4444", label: "Overbought" },
  ],
  showLabel = true,
  className,
}: IndicatorGaugeProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  const currentZone = zones.find((zone) => value >= zone.from && value <= zone.to);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {showLabel && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500 uppercase tracking-wide">
            {name}
          </span>
          <span className="text-sm font-medium text-white">
            {formatNumber(value, 2)}
          </span>
        </div>
      )}
      <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
        {/* Zones */}
        <div className="absolute inset-0 flex">
          {zones.map((zone, index) => (
            <div
              key={index}
              className="h-full"
              style={{
                width: `${((zone.to - zone.from) / (max - min)) * 100}%`,
                backgroundColor: zone.color,
              }}
            />
          ))}
        </div>
        {/* Value Indicator */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-lg transition-all duration-300"
          style={{ left: `${percentage}%` }}
        />
      </div>
      {currentZone && (
        <div className="text-xs text-center" style={{ color: currentZone.color }}>
          {currentZone.label}
        </div>
      )}
    </div>
  );
}

// Indicator History Chart
export interface IndicatorHistoryProps {
  name: string;
  data: Array<{ timestamp: number; value: number }>;
  height?: number;
  showCurrent?: boolean;
  className?: string;
}

export function IndicatorHistory({
  name,
  data,
  height = 100,
  showCurrent = true,
  className,
}: IndicatorHistoryProps) {
  const minValue = Math.min(...data.map((d) => d.value));
  const maxValue = Math.max(...data.map((d) => d.value));
  const currentValue = data[data.length - 1]?.value;

  return (
    <div className={cn("relative", className)} style={{ height }}>
      {showCurrent && (
        <div className="absolute top-0 left-0 z-10">
          <span className="text-xs text-gray-500">{name}</span>
          <span className="ml-2 text-sm font-bold text-white">
            {formatNumber(currentValue, 2)}
          </span>
        </div>
      )}
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id={`gradient-${name}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Area */}
        <polygon
          fill={`url(#gradient-${name})`}
          points={`
            0,${height}
            ${data
              .map((d, i) => {
                const x = (i / (data.length - 1)) * 100;
                const y = height - ((d.value - minValue) / (maxValue - minValue)) * height;
                return `${x},${y}`;
              })
              .join(" ")}
            100,${height}
          `}
        />
        {/* Line */}
        <polyline
          fill="none"
          stroke="#3b82f6"
          strokeWidth={2}
          points={data
            .map((d, i) => {
              const x = (i / (data.length - 1)) * 100;
              const y = height - ((d.value - minValue) / (maxValue - minValue)) * height;
              return `${x},${y}`;
            })
            .join(" ")}
        />
      </svg>
    </div>
  );
}
