"use client";

import { useState, useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Eye,
  EyeOff,
  Settings,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Zap,
  Layers,
  Target,
} from "lucide-react";
import type {
  MultiTimeframeData,
  TrendOverlay,
  DivergenceSignal,
  SupportResistance,
  TrendDirection,
} from "@/types/technical-analysis";
import {
  mockMultiTimeframeData,
  mockTrendOverlays,
  mockDivergenceSignals,
  mockSupportResistance,
} from "@/lib/mock-data/technical-analysis";

interface MultiTimeframeOverlaysProps {
  symbol?: string;
}

const timeframeOrder = ["1m", "5m", "15m", "1h", "4h", "1d", "1w", "1M"] as const;

function getTrendColor(trend: TrendDirection): { text: string; bg: string; icon: React.ReactNode } {
  switch (trend) {
    case "strong_bullish":
      return { text: "text-[#10b981]", bg: "bg-[#10b981]", icon: <TrendingUp className="w-4 h-4" /> };
    case "bullish":
      return { text: "text-[#34d399]", bg: "bg-[#34d399]", icon: <TrendingUp className="w-4 h-4" /> };
    case "strong_bearish":
      return { text: "text-[#ef4444]", bg: "bg-[#ef4444]", icon: <TrendingDown className="w-4 h-4" /> };
    case "bearish":
      return { text: "text-[#f87171]", bg: "bg-[#f87171]", icon: <TrendingDown className="w-4 h-4" /> };
    default:
      return { text: "text-[#f59e0b]", bg: "bg-[#f59e0b]", icon: <Minus className="w-4 h-4" /> };
  }
}

function formatPrice(price: number): string {
  if (price >= 1000) {
    return `$${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${price.toFixed(6)}`;
}

export function MultiTimeframeOverlays({ symbol = "BTC" }: MultiTimeframeOverlaysProps) {
  const [data] = useState<MultiTimeframeData>(mockMultiTimeframeData);
  const [overlays, setOverlays] = useState<TrendOverlay[]>(mockTrendOverlays);
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>("1d");
  const [showDivergences, setShowDivergences] = useState(true);
  const [showSR, setShowSR] = useState(true);
  const [expandedTF, setExpandedTF] = useState<string | null>("1d");

  const allTimeframes = useMemo(() => {
    const timeframes = data.timeframes.map((tf) => tf.timeframe);
    // Add additional timeframes for overlays
    if (!timeframes.includes("1h")) timeframes.push("1h");
    if (!timeframes.includes("4h")) timeframes.push("4h");
    return timeframes.sort((a, b) => timeframeOrder.indexOf(a) - timeframeOrder.indexOf(b));
  }, [data]);

  const activeOverlays = useMemo(() => {
    return overlays.filter((o) => o.visible);
  }, [overlays]);

  const toggleOverlay = (id: string) => {
    setOverlays((prev) =>
      prev.map((o) => (o.id === id ? { ...o, visible: !o.visible } : o))
    );
  };

  const divergences = useMemo(() => {
    return mockDivergenceSignals;
  }, []);

  const supportResistance = useMemo(() => {
    return mockSupportResistance;
  }, []);

  const higherTimeframes = useMemo(() => {
    return data.timeframes.filter((tf) => tf.timeframe === "1w" || tf.timeframe === "1M");
  }, [data]);

  const lowerTimeframes = useMemo(() => {
    return data.timeframes.filter((tf) => tf.timeframe === "1h" || tf.timeframe === "4h");
  }, [data]);

  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#8b5cf6]" />
          <h3 className="text-white font-semibold">Multi-Timeframe Analysis</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDivergences(!showDivergences)}
            className={`p-2 rounded-lg transition-smooth ${
              showDivergences ? "bg-[#3b82f6] text-white" : "bg-[#12121a] text-[#6b7280] hover:text-white"
            }`}
            title="Toggle Divergences"
          >
            {showDivergences ? <Zap className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setShowSR(!showSR)}
            className={`p-2 rounded-lg transition-smooth ${
              showSR ? "bg-[#3b82f6] text-white" : "bg-[#12121a] text-[#6b7280] hover:text-white"
            }`}
            title="Toggle Support/Resistance"
          >
            {showSR ? <Target className="w-4 h-4" /> : <Target className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Timeframe Selector */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {allTimeframes.map((tf) => (
          <button
            key={tf}
            onClick={() => setSelectedTimeframe(tf)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth whitespace-nowrap ${
              selectedTimeframe === tf
                ? "bg-[#3b82f6] text-white"
                : "bg-[#12121a] text-[#6b7280] hover:text-white border border-[#2a2a3a]"
            }`}
          >
            {tf.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Higher Timeframe Trends */}
      <div className="mb-4">
        <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4" />
          Higher Timeframe Trends
        </h4>
        <div className="grid grid-cols-2 gap-3">
          {higherTimeframes.map((tf) => {
            const colors = getTrendColor(tf.trend);
            return (
              <div
                key={tf.timeframe}
                className={`bg-[#12121a] rounded-lg p-3 border ${
                  selectedTimeframe === tf.timeframe ? "border-[#3b82f6]" : "border-[#2a2a3a]"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">{tf.timeframe.toUpperCase()}</span>
                  <span className={`${colors.text} flex items-center gap-1`}>
                    {colors.icon}
                    <span className="text-xs font-medium capitalize">{tf.trend.replace("_", " ")}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 bg-[#1f1f2e] rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colors.bg} transition-all duration-500`}
                      style={{ width: `${tf.strength}%` }}
                    />
                  </div>
                  <span className="text-xs text-[#6b7280]">{tf.strength}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Overlays */}
      <div className="mb-4">
        <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
          <Layers className="w-4 h-4" />
          Active Overlays
        </h4>
        <div className="space-y-2">
          {overlays.map((overlay) => (
            <div
              key={overlay.id}
              className="flex items-center justify-between p-2 bg-[#12121a] rounded-lg border border-[#2a2a3a]"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: overlay.color }}
                />
                <div>
                  <span className="text-white text-sm font-medium">{overlay.indicator}</span>
                  <span className="text-[#6b7280] text-xs ml-2">Period: {overlay.period}</span>
                </div>
              </div>
              <button
                onClick={() => toggleOverlay(overlay.id)}
                className={`p-1.5 rounded transition-smooth ${
                  overlay.visible ? "text-[#3b82f6]" : "text-[#6b7280] hover:text-white"
                }`}
              >
                {overlay.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Divergence Signals */}
      {showDivergences && (
        <div className="mb-4">
          <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4" />
            Divergence Signals
          </h4>
          <div className="space-y-2">
            {divergences.map((div) => {
              const typeColors =
                div.type === "regular"
                  ? div.direction === "bullish"
                    ? { border: "border-[#10b981]", bg: "bg-[#10b981]/10", text: "text-[#10b981]" }
                    : { border: "border-[#ef4444]", bg: "bg-[#ef4444]/10", text: "text-[#ef4444]" }
                  : { border: "border-[#8b5cf6]", bg: "bg-[#8b5cf6]/10", text: "text-[#8b5cf6]" };

              return (
                <div
                  key={div.id}
                  className={`p-3 rounded-lg border ${typeColors.border} ${typeColors.bg}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`${typeColors.text} font-medium capitalize`}>
                        {div.type} {div.direction}
                      </span>
                      <span className="text-xs text-[#6b7280] bg-[#12121a] px-2 py-0.5 rounded">
                        {div.timeframe.toUpperCase()}
                      </span>
                    </div>
                    <span className={`text-xs font-medium ${typeColors.text}`}>
                      {div.strength}% strength
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#6b7280]">
                    <span>Indicator: {div.indicator}</span>
                    <span className={`capitalize px-2 py-0.5 rounded ${
                      div.status === "confirmed" ? "bg-[#10b981]/20 text-[#10b981]" :
                      div.status === "potential" ? "bg-[#f59e0b]/20 text-[#f59e0b]" :
                      "bg-[#ef4444]/20 text-[#ef4444]"
                    }`}>
                      {div.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Support & Resistance */}
      {showSR && (
        <div>
          <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
            <Target className="w-4 h-4" />
            Key Levels
          </h4>
          <div className="space-y-2">
            {/* Resistance */}
            {supportResistance.filter((sr) => sr.type === "resistance").map((sr) => (
              <div
                key={sr.id}
                className="flex items-center justify-between p-2 bg-[#ef4444]/5 border border-[#ef4444]/20 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-[#ef4444]" />
                  <span className="text-white text-sm">Resistance</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#ef4444] font-medium">{formatPrice(sr.price)}</span>
                  <span className="text-xs text-[#6b7280]">({sr.strength}%)</span>
                </div>
              </div>
            ))}
            {/* Support */}
            {supportResistance.filter((sr) => sr.type === "support").map((sr) => (
              <div
                key={sr.id}
                className="flex items-center justify-between p-2 bg-[#10b981]/5 border border-[#10b981]/20 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#10b981]" />
                  <span className="text-white text-sm">Support</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#10b981] font-medium">{formatPrice(sr.price)}</span>
                  <span className="text-xs text-[#6b7280]">({sr.strength}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
