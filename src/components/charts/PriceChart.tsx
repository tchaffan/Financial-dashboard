"use client";

import { useEffect, useRef } from "react";
import { useTradingView } from "@/lib/hooks/useTradingView";
import { Timeframe, ChartType } from "@/lib/utils/constants";
import { cn } from "@/lib/utils";

export interface PriceChartProps {
  symbol: string;
  interval?: Timeframe;
  theme?: "light" | "dark";
  height?: number;
  chartType?: ChartType;
  showToolbar?: boolean;
  showLegend?: boolean;
  studies?: string[];
  className?: string;
  onSymbolChange?: (symbol: string) => void;
  onIntervalChange?: (interval: Timeframe) => void;
}

export default function PriceChart({
  symbol,
  interval = "1d",
  theme = "dark",
  height = 500,
  chartType = "candlestick",
  showToolbar = true,
  showLegend = true,
  studies = ["MASimple@tv-basicstudies", "RSI@tv-basicstudies"],
  className,
  onSymbolChange,
  onIntervalChange,
}: PriceChartProps) {
  const containerId = `tradingview-chart-${symbol.replace(/[^a-zA-Z0-9]/g, "")}`;
  const { containerRef, isLoaded, error, getWidgetMethods, updateSymbol, updateInterval } = useTradingView({
    symbol,
    interval,
    theme,
    autosize: true,
    height,
    studies,
    style: chartType,
    hideSideToolbar: !showToolbar,
    hideLegend: !showLegend,
    allowSymbolChange: !!onSymbolChange,
  });

  // Handle symbol change from external source
  useEffect(() => {
    const methods = getWidgetMethods();
    if (methods && methods.symbol() !== symbol) {
      updateSymbol(symbol);
      onSymbolChange?.(symbol);
    }
  }, [symbol, getWidgetMethods, updateSymbol, onSymbolChange]);

  // Handle interval change from external source
  useEffect(() => {
    const methods = getWidgetMethods();
    if (methods && methods.interval() !== interval) {
      updateInterval(interval);
      onIntervalChange?.(interval);
    }
  }, [interval, getWidgetMethods, updateInterval, onIntervalChange]);

  if (error) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gray-900 border border-gray-800 rounded-lg",
          className
        )}
        style={{ height }}
      >
        <div className="text-center">
          <svg
            className="w-12 h-12 text-red-500 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <p className="text-gray-400">Failed to load chart</p>
          <p className="text-sm text-gray-500 mt-1">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative", className)}>
      {!isLoaded && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-gray-900 border border-gray-800 rounded-lg"
          style={{ height }}
        >
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-400">Loading chart...</p>
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        id={containerId}
        className="w-full"
        style={{ height }}
      />
    </div>
  );
}

// Mini chart component for cards
export interface MiniPriceChartProps {
  symbol: string;
  height?: number;
  showVolume?: boolean;
  className?: string;
}

export function MiniPriceChart({
  symbol,
  height = 100,
  showVolume = false,
  className,
}: MiniPriceChartProps) {
  const containerId = `mini-chart-${symbol.replace(/[^a-zA-Z0-9]/g, "")}`;
  const { containerRef, isLoaded } = useTradingView({
    symbol,
    interval: "1d",
    theme: "dark",
    autosize: true,
    height,
    studies: [],
    style: "line",
    hideSideToolbar: true,
    hideTopToolbar: true,
    hideLegend: true,
    allowSymbolChange: false,
    saveImage: false,
  });

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {!isLoaded && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-gray-900"
          style={{ height }}
        >
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      <div
        ref={containerRef}
        id={containerId}
        className="w-full"
        style={{ height }}
      />
    </div>
  );
}
