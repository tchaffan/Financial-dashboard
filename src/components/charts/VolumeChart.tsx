"use client";

import { useEffect, useRef, useState } from "react";
import { useTradingViewLightweight } from "@/lib/hooks/useTradingView";
import { cn } from "@/lib/utils";
import { formatNumber, formatRelativeTime } from "@/lib/utils/formatters";

export interface VolumeDataPoint {
  time: number;
  value: number;
  color?: string;
}

export interface VolumeChartProps {
  data: VolumeDataPoint[];
  height?: number;
  showTooltip?: boolean;
  color?: string;
  className?: string;
  onBarClick?: (data: VolumeDataPoint) => void;
}

export default function VolumeChart({
  data,
  height = 200,
  showTooltip = true,
  color = "#3b82f6",
  className,
  onBarClick,
}: VolumeChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredData, setHoveredData] = useState<VolumeDataPoint | null>(null);
  const [hoverPosition, setHoverPosition] = useState<{ x: number; y: number } | null>(null);

  const maxValue = Math.max(...data.map((d) => d.value));
  const barWidth = Math.max(2, Math.floor(100 / data.length));

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !showTooltip) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const index = Math.floor((x / rect.width) * data.length);

    if (index >= 0 && index < data.length) {
      const dataPoint = data[index];
      setHoveredData(dataPoint);
      setHoverPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  };

  const handleMouseLeave = () => {
    setHoveredData(null);
    setHoverPosition(null);
  };

  const handleBarClick = (dataPoint: VolumeDataPoint) => {
    onBarClick?.(dataPoint);
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      style={{ height }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Chart Container */}
      <div className="absolute inset-0 flex items-end gap-0.5 px-1">
        {data.map((dataPoint, index) => {
          const barHeight = (dataPoint.value / maxValue) * 100;
          const barColor = dataPoint.color || color;

          return (
            <div
              key={index}
              className="flex-1 rounded-t-sm transition-all duration-150 hover:opacity-80 cursor-pointer"
              style={{
                height: `${barHeight}%`,
                backgroundColor: barColor,
                minWidth: `${barWidth}px`,
              }}
              onClick={() => handleBarClick(dataPoint)}
            />
          );
        })}
      </div>

      {/* Tooltip */}
      {showTooltip && hoveredData && hoverPosition && (
        <div
          className="absolute z-10 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg shadow-lg pointer-events-none"
          style={{
            left: `${hoverPosition.x + 10}px`,
            top: `${hoverPosition.y - 10}px`,
            transform: "translateY(-100%)",
          }}
        >
          <div className="text-xs text-gray-400 mb-1">
            {formatRelativeTime(new Date(hoveredData.time * 1000).toISOString())}
          </div>
          <div className="text-sm font-medium text-white">
            {formatNumber(hoveredData.value, 2)}
          </div>
        </div>
      )}

      {/* Y-Axis Labels */}
      <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-between py-1 pr-2">
        <span className="text-xs text-gray-500">{formatNumber(maxValue, 0)}</span>
        <span className="text-xs text-gray-500">{formatNumber(maxValue / 2, 0)}</span>
        <span className="text-xs text-gray-500">0</span>
      </div>
    </div>
  );
}

// Volume Bar Chart Component
export interface VolumeBarChartProps {
  buyVolume: number;
  sellVolume: number;
  height?: number;
  showLabels?: boolean;
  className?: string;
}

export function VolumeBarChart({
  buyVolume,
  sellVolume,
  height = 100,
  showLabels = true,
  className,
}: VolumeBarChartProps) {
  const totalVolume = buyVolume + sellVolume;
  const buyPercentage = totalVolume > 0 ? (buyVolume / totalVolume) * 100 : 50;
  const sellPercentage = totalVolume > 0 ? (sellVolume / totalVolume) * 100 : 50;

  return (
    <div className={cn("flex flex-col", className)}>
      <div
        className="flex rounded-lg overflow-hidden"
        style={{ height }}
      >
        {/* Buy Volume Bar */}
        <div
          className="bg-green-500/80 transition-all duration-300"
          style={{ width: `${buyPercentage}%` }}
        />
        {/* Sell Volume Bar */}
        <div
          className="bg-red-500/80 transition-all duration-300"
          style={{ width: `${sellPercentage}%` }}
        />
      </div>

      {showLabels && (
        <div className="flex justify-between mt-2 text-xs">
          <span className="text-green-500">
            Buy: {formatNumber(buyVolume, 2)} ({buyPercentage.toFixed(1)}%)
          </span>
          <span className="text-red-500">
            Sell: {formatNumber(sellVolume, 2)} ({sellPercentage.toFixed(1)}%)
          </span>
        </div>
      )}
    </div>
  );
}

// Volume History Chart
export interface VolumeHistoryProps {
  data: Array<{
    timestamp: number;
    buyVolume: number;
    sellVolume: number;
    totalVolume: number;
  }>;
  height?: number;
  showTotal?: boolean;
  className?: string;
}

export function VolumeHistory({
  data,
  height = 200,
  showTotal = true,
  className,
}: VolumeHistoryProps) {
  const maxVolume = Math.max(...data.map((d) => d.totalVolume));

  return (
    <div className={cn("relative", className)} style={{ height }}>
      <div className="absolute inset-0 flex items-end gap-1">
        {data.map((item, index) => {
          const buyHeight = (item.buyVolume / maxVolume) * 100;
          const sellHeight = (item.sellVolume / maxVolume) * 100;

          return (
            <div key={index} className="flex-1 flex flex-col justify-end">
              {/* Buy Volume */}
              <div
                className="bg-green-500/60 rounded-t-sm"
                style={{ height: `${buyHeight}%` }}
              />
              {/* Sell Volume */}
              <div
                className="bg-red-500/60 rounded-b-sm"
                style={{ height: `${sellHeight}%` }}
              />
            </div>
          );
        })}
      </div>

      {/* Total Volume Line */}
      {showTotal && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth={2}
            points={data
              .map((item, index) => {
                const x = (index / (data.length - 1)) * 100;
                const y = 100 - (item.totalVolume / maxVolume) * 100;
                return `${x},${y}`;
              })
              .join(" ")}
          />
        </svg>
      )}
    </div>
  );
}
