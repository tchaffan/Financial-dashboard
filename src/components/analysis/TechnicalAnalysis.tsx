"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils/formatters";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";

export interface TechnicalIndicator {
  name: string;
  value: number;
  signal: "buy" | "sell" | "neutral";
  description?: string;
}

export interface TechnicalAnalysisProps {
  symbol: string;
  indicators: {
    trend: TechnicalIndicator[];
    momentum: TechnicalIndicator[];
    volatility: TechnicalIndicator[];
  };
  overallSignal?: "buy" | "sell" | "neutral";
  summary?: string;
  onIndicatorClick?: (indicator: TechnicalIndicator) => void;
  className?: string;
}

export default function TechnicalAnalysis({
  symbol,
  indicators,
  overallSignal = "neutral",
  summary,
  onIndicatorClick,
  className,
}: TechnicalAnalysisProps) {
  const [activeTab, setActiveTab] = useState("trend");

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case "buy":
        return "text-green-500 bg-green-500/10 border-green-500/20";
      case "sell":
        return "text-red-500 bg-red-500/10 border-red-500/20";
      default:
        return "text-gray-400 bg-gray-800/50 border-gray-700";
    }
  };

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case "buy":
        return "📈";
      case "sell":
        return "📉";
      default:
        return "➡️";
    }
  };

  const renderIndicator = (indicator: TechnicalIndicator) => (
    <div
      key={indicator.name}
      onClick={() => onIndicatorClick?.(indicator)}
      className={cn(
        "p-3 bg-gray-900 border border-gray-800 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors",
        getSignalColor(indicator.signal)
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium">{indicator.name}</span>
        <span className="text-lg">{getSignalIcon(indicator.signal)}</span>
      </div>
      <div className="text-2xl font-bold">{formatNumber(indicator.value, 2)}</div>
      {indicator.description && (
        <div className="text-xs text-gray-400 mt-1">{indicator.description}</div>
      )}
    </div>
  );

  return (
    <Card className={cn("p-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📊</span>
          <h3 className="text-lg font-semibold text-white">Technical Analysis</h3>
          <span className="text-gray-500">{symbol}</span>
        </div>
        <Badge
          variant={overallSignal === "buy" ? "success" : overallSignal === "sell" ? "danger" : "secondary"}
          size="sm"
        >
          {overallSignal.toUpperCase()}
        </Badge>
      </div>

      {/* Summary */}
      {summary && (
        <div className="mb-4 p-3 bg-gray-800 rounded-lg">
          <p className="text-sm text-gray-300">{summary}</p>
        </div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="trend">Trend</TabsTrigger>
          <TabsTrigger value="momentum">Momentum</TabsTrigger>
          <TabsTrigger value="volatility">Volatility</TabsTrigger>
        </TabsList>

        <TabsContent value="trend" className="mt-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {indicators.trend.map(renderIndicator)}
          </div>
        </TabsContent>

        <TabsContent value="momentum" className="mt-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {indicators.momentum.map(renderIndicator)}
          </div>
        </TabsContent>

        <TabsContent value="volatility" className="mt-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {indicators.volatility.map(renderIndicator)}
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}

// Technical Analysis Score
export interface TechnicalScoreProps {
  buySignals: number;
  sellSignals: number;
  neutralSignals: number;
  totalSignals: number;
  className?: string;
}

export function TechnicalScore({
  buySignals,
  sellSignals,
  neutralSignals,
  totalSignals,
  className,
}: TechnicalScoreProps) {
  const buyPercentage = (buySignals / totalSignals) * 100;
  const sellPercentage = (sellSignals / totalSignals) * 100;
  const neutralPercentage = (neutralSignals / totalSignals) * 100;

  const overallSignal =
    buyPercentage > sellPercentage && buyPercentage > neutralPercentage
      ? "buy"
      : sellPercentage > buyPercentage && sellPercentage > neutralPercentage
      ? "sell"
      : "neutral";

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">Technical Score</span>
        <Badge
          variant={overallSignal === "buy" ? "success" : overallSignal === "sell" ? "danger" : "secondary"}
        >
          {overallSignal.toUpperCase()}
        </Badge>
      </div>

      {/* Progress Bar */}
      <div className="relative h-4 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 bottom-0 bg-green-500 transition-all"
          style={{ width: `${buyPercentage}%` }}
        />
        <div
          className="absolute top-0 bottom-0 bg-gray-500 transition-all"
          style={{ left: `${buyPercentage}%`, width: `${neutralPercentage}%` }}
        />
        <div
          className="absolute right-0 top-0 bottom-0 bg-red-500 transition-all"
          style={{ width: `${sellPercentage}%` }}
        />
      </div>

      {/* Legend */}
      <div className="flex justify-between text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-green-500 rounded" />
          <span className="text-gray-400">Buy ({buySignals})</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-gray-500 rounded" />
          <span className="text-gray-400">Neutral ({neutralSignals})</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-red-500 rounded" />
          <span className="text-gray-400">Sell ({sellSignals})</span>
        </div>
      </div>
    </div>
  );
}

// Support and Resistance Levels
export interface SupportResistanceProps {
  symbol: string;
  supportLevels: Array<{ price: number; strength: number }>;
  resistanceLevels: Array<{ price: number; strength: number }>;
  currentPrice: number;
  onLevelClick?: (price: number, type: "support" | "resistance") => void;
  className?: string;
}

export function SupportResistance({
  symbol,
  supportLevels,
  resistanceLevels,
  currentPrice,
  onLevelClick,
  className,
}: SupportResistanceProps) {
  const getStrengthColor = (strength: number) => {
    if (strength >= 80) return "border-red-500 bg-red-500/10";
    if (strength >= 60) return "border-orange-500 bg-orange-500/10";
    if (strength >= 40) return "border-yellow-500 bg-yellow-500/10";
    return "border-gray-500 bg-gray-500/10";
  };

  return (
    <Card className={cn("p-4", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Support & Resistance</h3>
        <span className="text-gray-500">{symbol}</span>
      </div>

      {/* Current Price */}
      <div className="mb-4 p-3 bg-blue-600/20 border border-blue-600/30 rounded-lg text-center">
        <div className="text-xs text-gray-400">Current Price</div>
        <div className="text-xl font-bold text-white">
          ${currentPrice.toLocaleString()}
        </div>
      </div>

      <div className="space-y-4">
        {/* Resistance Levels */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-red-500">🔴</span>
            <span className="text-sm font-medium text-white">Resistance</span>
          </div>
          <div className="space-y-2">
            {resistanceLevels.map((level, index) => (
              <div
                key={`resistance-${index}`}
                onClick={() => onLevelClick?.(level.price, "resistance")}
                className={cn(
                  "flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-gray-800 transition-colors",
                  getStrengthColor(level.strength)
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium">
                    ${level.price.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500"
                      style={{ width: `${level.strength}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400">
                    {level.strength}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Support Levels */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-green-500">🟢</span>
            <span className="text-sm font-medium text-white">Support</span>
          </div>
          <div className="space-y-2">
            {supportLevels.map((level, index) => (
              <div
                key={`support-${index}`}
                onClick={() => onLevelClick?.(level.price, "support")}
                className={cn(
                  "flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-gray-800 transition-colors",
                  getStrengthColor(level.strength)
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium">
                    ${level.price.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500"
                      style={{ width: `${level.strength}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400">
                    {level.strength}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

// Pivot Points
export interface PivotPointsProps {
  symbol: string;
  pivot: number;
  resistance1: number;
  resistance2: number;
  resistance3: number;
  support1: number;
  support2: number;
  support3: number;
  currentPrice: number;
  className?: string;
}

export function PivotPoints({
  symbol,
  pivot,
  resistance1,
  resistance2,
  resistance3,
  support1,
  support2,
  support3,
  currentPrice,
  className,
}: PivotPointsProps) {
  const levels = [
    { label: "R3", price: resistance3, type: "resistance" as const },
    { label: "R2", price: resistance2, type: "resistance" as const },
    { label: "R1", price: resistance1, type: "resistance" as const },
    { label: "Pivot", price: pivot, type: "pivot" as const },
    { label: "S1", price: support1, type: "support" as const },
    { label: "S2", price: support2, type: "support" as const },
    { label: "S3", price: support3, type: "support" as const },
  ];

  const getTypeColor = (type: string) => {
    switch (type) {
      case "resistance":
        return "text-red-500 bg-red-500/10 border-red-500/20";
      case "support":
        return "text-green-500 bg-green-500/10 border-green-500/20";
      default:
        return "text-blue-500 bg-blue-500/10 border-blue-500/20";
    }
  };

  return (
    <Card className={cn("p-4", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Pivot Points</h3>
        <span className="text-gray-500">{symbol}</span>
      </div>

      <div className="space-y-2">
        {levels.map((level) => (
          <div
            key={level.label}
            className={cn(
              "flex items-center justify-between p-3 border rounded-lg",
              getTypeColor(level.type)
            )}
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold w-8">{level.label}</span>
              <span className="text-white font-medium">
                ${level.price.toLocaleString()}
              </span>
            </div>
            {Math.abs(currentPrice - level.price) < currentPrice * 0.01 && (
              <Badge variant="primary" size="sm">
                Near
              </Badge>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
