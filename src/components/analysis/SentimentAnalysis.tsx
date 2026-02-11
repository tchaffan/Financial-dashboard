"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatPercentage } from "@/lib/utils/formatters";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";

export interface PlatformSentiment {
  platform: string;
  sentiment: "bullish" | "bearish" | "neutral";
  score: number;
  mentions: number;
  change24h: number;
}

export interface SentimentAnalysisProps {
  symbol: string;
  overallSentiment: "bullish" | "bearish" | "neutral";
  overallScore: number;
  platforms: PlatformSentiment[];
  trendData?: Array<{ timestamp: number; score: number }>;
  onPlatformClick?: (platform: string) => void;
  className?: string;
}

export default function SentimentAnalysis({
  symbol,
  overallSentiment,
  overallScore,
  platforms,
  trendData = [],
  onPlatformClick,
  className,
}: SentimentAnalysisProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "bullish":
        return "text-green-500 bg-green-500/10 border-green-500/20";
      case "bearish":
        return "text-red-500 bg-red-500/10 border-red-500/20";
      default:
        return "text-gray-400 bg-gray-800/50 border-gray-700";
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "bullish":
        return "🐂";
      case "bearish":
        return "🐻";
      default:
        return "😐";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-green-500";
    if (score >= 40) return "text-gray-400";
    return "text-red-500";
  };

  return (
    <Card className={cn("p-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getSentimentIcon(overallSentiment)}</span>
          <h3 className="text-lg font-semibold text-white">Sentiment Analysis</h3>
          <span className="text-gray-500">{symbol}</span>
        </div>
        <Badge
          variant={overallSentiment === "bullish" ? "success" : overallSentiment === "bearish" ? "danger" : "secondary"}
          size="sm"
        >
          {overallSentiment.toUpperCase()}
        </Badge>
      </div>

      {/* Overall Score */}
      <div className="mb-4 p-4 bg-gray-900 border border-gray-800 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Overall Sentiment Score</div>
            <div className={cn("text-3xl font-bold mt-1", getScoreColor(overallScore))}>
              {overallScore}/100
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Trend</div>
            <div className="text-lg font-medium text-white mt-1">
              {overallScore >= 60 ? "Positive" : overallScore <= 40 ? "Negative" : "Neutral"}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="platforms">Platforms</TabsTrigger>
          <TabsTrigger value="trend">Trend</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <div className="space-y-3">
            {platforms.map((platform) => (
              <div
                key={platform.platform}
                onClick={() => onPlatformClick?.(platform.platform)}
                className={cn(
                  "p-3 bg-gray-900 border border-gray-800 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors",
                  getSentimentColor(platform.sentiment)
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getSentimentIcon(platform.sentiment)}</span>
                    <span className="font-medium text-white">{platform.platform}</span>
                  </div>
                  <Badge variant="secondary" size="sm">
                    {platform.mentions.toLocaleString()} mentions
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400">Score:</span>
                    <span className={cn("font-bold", getScoreColor(platform.score))}>
                      {platform.score}/100
                    </span>
                  </div>
                  <div
                    className={cn(
                      "text-sm font-medium",
                      platform.change24h > 0 ? "text-green-500" : platform.change24h < 0 ? "text-red-500" : "text-gray-400"
                    )}
                  >
                    {platform.change24h > 0 ? "+" : ""}
                    {formatPercentage(platform.change24h)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="platforms" className="mt-4">
          <div className="space-y-4">
            {platforms.map((platform) => (
              <div key={platform.platform} className="p-4 bg-gray-900 border border-gray-800 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{getSentimentIcon(platform.sentiment)}</span>
                    <span className="font-bold text-white">{platform.platform}</span>
                  </div>
                  <Badge
                    variant={platform.sentiment === "bullish" ? "success" : platform.sentiment === "bearish" ? "danger" : "secondary"}
                  >
                    {platform.sentiment.toUpperCase()}
                  </Badge>
                </div>

                {/* Score Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-400">Sentiment Score</span>
                    <span className={cn("font-bold", getScoreColor(platform.score))}>
                      {platform.score}/100
                    </span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all",
                        platform.score >= 60 ? "bg-green-500" : platform.score <= 40 ? "bg-red-500" : "bg-gray-500"
                      )}
                      style={{ width: `${platform.score}%` }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-gray-500">Mentions</div>
                    <div className="text-lg font-bold text-white">
                      {platform.mentions.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">24h Change</div>
                    <div
                      className={cn(
                        "text-lg font-bold",
                        platform.change24h > 0 ? "text-green-500" : platform.change24h < 0 ? "text-red-500" : "text-gray-400"
                      )}
                    >
                      {platform.change24h > 0 ? "+" : ""}
                      {formatPercentage(platform.change24h)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trend" className="mt-4">
          {trendData.length > 0 ? (
            <div className="relative h-48">
              <svg className="w-full h-full" viewBox="0 0 100 50" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="trendGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Area */}
                <polygon
                  fill="url(#trendGradient)"
                  points={`
                    0,50
                    ${trendData.map((d, i) => {
                      const x = (i / (trendData.length - 1)) * 100;
                      const y = 50 - (d.score / 100) * 50;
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
                  points={trendData.map((d, i) => {
                    const x = (i / (trendData.length - 1)) * 100;
                    const y = 50 - (d.score / 100) * 50;
                    return `${x},${y}`;
                  }).join(" ")}
                />
                {/* Current Point */}
                <circle
                  cx="100"
                  cy={50 - (trendData[trendData.length - 1].score / 100) * 50}
                  r={2}
                  fill="#3b82f6"
                />
              </svg>

              {/* Y-Axis Labels */}
              <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between py-1 pr-2 text-xs text-gray-500">
                <span>100</span>
                <span>50</span>
                <span>0</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">📈</div>
              <p>No trend data available</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  );
}

// Sentiment Gauge
export interface SentimentGaugeProps {
  value: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function SentimentGauge({
  value,
  size = "md",
  showLabel = true,
  className,
}: SentimentGaugeProps) {
  const sizeClasses = {
    sm: "w-24 h-24",
    md: "w-32 h-32",
    lg: "w-40 h-40",
  };

  const getSentiment = (val: number) => {
    if (val >= 70) return { label: "Bullish", color: "#22c55e" };
    if (val >= 40) return { label: "Neutral", color: "#9ca3af" };
    return { label: "Bearish", color: "#ef4444" };
  };

  const sentiment = getSentiment(value);

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className={cn("relative", sizeClasses[size])}>
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke="#1f2937"
            strokeWidth={8}
          />
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke={sentiment.color}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={`${(value / 100) * 283} 283`}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{value}</span>
          {showLabel && (
            <span className="text-xs" style={{ color: sentiment.color }}>
              {sentiment.label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Sentiment Word Cloud
export interface SentimentWordCloudProps {
  words: Array<{ word: string; weight: number; sentiment: "positive" | "negative" | "neutral" }>;
  onWordClick?: (word: string) => void;
  className?: string;
}

export function SentimentWordCloud({
  words,
  onWordClick,
  className,
}: SentimentWordCloudProps) {
  const maxWeight = Math.max(...words.map((w) => w.weight));

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "text-green-500";
      case "negative":
        return "text-red-500";
      default:
        return "text-gray-400";
    }
  };

  return (
    <div className={cn("flex flex-wrap gap-2 justify-center p-4", className)}>
      {words.map((word, index) => {
        const fontSize = 12 + (word.weight / maxWeight) * 20;
        return (
          <button
            key={index}
            onClick={() => onWordClick?.(word.word)}
            className={cn(
              "px-3 py-1 rounded-full border transition-all hover:scale-110",
              getSentimentColor(word.sentiment),
              word.sentiment === "positive"
                ? "bg-green-500/10 border-green-500/20"
                : word.sentiment === "negative"
                ? "bg-red-500/10 border-red-500/20"
                : "bg-gray-800/50 border-gray-700"
            )}
            style={{ fontSize: `${fontSize}px` }}
          >
            {word.word}
          </button>
        );
      })}
    </div>
  );
}
