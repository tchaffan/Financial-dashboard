"use client";

import { useState, useEffect, useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  MessageSquare,
  Users,
  Bell,
  BellOff,
  ExternalLink,
  Zap,
  Globe,
  ThumbsUp,
  ThumbsDown,
  Eye,
  Hash,
} from "lucide-react";
import type { SentimentScore, SentimentSource, NewsAggregation, SentimentAlert, SentimentTrend } from "@/types/market-intelligence";
import {
  mockSentimentScore,
  mockSentimentSources,
  mockNewsAggregation,
  mockSentimentAlerts,
  mockSentimentTrend,
} from "@/lib/mock-data/market-intelligence";

// Helper function to format time ago
function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  return "Just now";
}

interface SentimentAnalysisProps {
  symbol?: string;
}

export function SentimentAnalysis({ symbol = "BTC" }: SentimentAnalysisProps) {
  const [sentimentScore, setSentimentScore] = useState<SentimentScore>(mockSentimentScore);
  const [sentimentSources, setSentimentSources] = useState<SentimentSource[]>(mockSentimentSources);
  const [news, setNews] = useState<NewsAggregation[]>(mockNewsAggregation);
  const [alerts, setAlerts] = useState<SentimentAlert[]>(mockSentimentAlerts);
  const [trend, setTrend] = useState<SentimentTrend>(mockSentimentTrend);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [showAlerts, setShowAlerts] = useState(true);

  // Calculate overall metrics
  const totalVolume = useMemo(() => {
    return sentimentSources.reduce((sum, source) => sum + source.volume, 0);
  }, [sentimentSources]);

  const averageSentiment = useMemo(() => {
    const sum = sentimentSources.reduce((acc, source) => acc + source.sentiment, 0);
    return Math.round(sum / sentimentSources.length);
  }, [sentimentSources]);

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    }
    if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
  };

  const getSentimentColor = (value: number) => {
    if (value >= 60) return { text: "text-[#10b981]", bg: "bg-[#10b981]" };
    if (value <= 40) return { text: "text-[#ef4444]", bg: "bg-[#ef4444]" };
    return { text: "text-[#f59e0b]", bg: "bg-[#f59e0b]" };
  };

  const getTrendIcon = (trend: "up" | "down" | "flat") => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4 text-[#10b981]" />;
      case "down":
        return <TrendingDown className="w-4 h-4 text-[#ef4444]" />;
      case "flat":
        return <Minus className="w-4 h-4 text-[#f59e0b]" />;
    }
  };

  const getSentimentIcon = (value: number) => {
    if (value >= 60) return <ThumbsUp className="w-5 h-5 text-[#10b981]" />;
    if (value <= 40) return <ThumbsDown className="w-5 h-5 text-[#ef4444]" />;
    return <Minus className="w-5 h-5 text-[#f59e0b]" />;
  };

  const colors = getSentimentColor(sentimentScore.overall);

  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#8b5cf6]" />
          <h3 className="text-white font-semibold">Sentiment Analysis</h3>
        </div>
        <button
          onClick={() => setShowAlerts(!showAlerts)}
          className={`p-2 rounded-lg transition-smooth ${
            showAlerts
              ? "bg-[#3b82f6] text-white"
              : "bg-[#12121a] text-[#6b7280] hover:text-white"
          }`}
        >
          {showAlerts ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
        </button>
      </div>

      {/* Overall Sentiment Gauge */}
      <div className="flex items-center gap-6 mb-6">
        <div className="relative w-24 h-24">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#1a1a25"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={colors.bg}
              strokeWidth="8"
              strokeDasharray={`${(sentimentScore.overall / 100) * 251.2} 251.2`}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="flex justify-center">{getSentimentIcon(sentimentScore.overall)}</div>
              <span className={`text-2xl font-bold ${colors.text}`}>
                {sentimentScore.overall}
              </span>
            </div>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-1 mb-2">
            {(() => {
              const trendDirection = trend.direction === "improving" ? "up" : trend.direction === "declining" ? "down" : "flat";
              return getTrendIcon(trendDirection);
            })()}
            <span className="text-white font-medium">
              {trend.direction === "improving"
                ? "Bullish"
                : trend.direction === "declining"
                ? "Bearish"
                : "Neutral"}
            </span>
          </div>
          <p className="text-[#6b7280] text-sm">
            Confidence: <span className="text-white">{sentimentScore.confidence}%</span>
          </p>
          <div className="flex items-center gap-4 mt-2 text-xs">
            <span className="text-[#10b981]">
              ↑ {trend.change24h > 0 ? "+" : ""}{trend.change24h}% (24h)
            </span>
            <span className="text-[#10b981]">
              ↑ {trend.change7d > 0 ? "+" : ""}{trend.change7d}% (7d)
            </span>
          </div>
        </div>
      </div>

      {/* Sentiment Breakdown */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-[#12121a] rounded-lg p-3 text-center">
          <p className="text-[#10b981] text-xl font-bold">{sentimentScore.bullish}%</p>
          <p className="text-[#6b7280] text-xs uppercase tracking-wider">Bullish</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-3 text-center">
          <p className="text-[#f59e0b] text-xl font-bold">{sentimentScore.neutral}%</p>
          <p className="text-[#6b7280] text-xs uppercase tracking-wider">Neutral</p>
        </div>
        <div className="bg-[#12121a] rounded-lg p-3 text-center">
          <p className="text-[#ef4444] text-xl font-bold">{sentimentScore.bearish}%</p>
          <p className="text-[#6b7280] text-xs uppercase tracking-wider">Bearish</p>
        </div>
      </div>

      {/* Platform Sources */}
      <div className="mb-6">
        <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
          <Globe className="w-4 h-4" />
          Platform Breakdown
        </h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {sentimentSources.map((source) => {
            const sourceColors = getSentimentColor(source.sentiment);
            return (
              <div
                key={source.platform}
                className={`p-3 rounded-lg border transition-smooth cursor-pointer ${
                  selectedSource === source.platform
                    ? "border-[#3b82f6] bg-[#3b82f6]/10"
                    : "border-[#2a2a3a] bg-[#12121a] hover:border-[#3b82f6]/30"
                }`}
                onClick={() => setSelectedSource(selectedSource === source.platform ? null : source.platform)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-medium">{source.platform}</span>
                    {getTrendIcon(source.trend)}
                  </div>
                  <span className={`${sourceColors.text} font-bold`}>{source.sentiment}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#6b7280]">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {formatVolume(source.volume)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Hash className="w-3 h-3" />
                    {source.topKeywords.slice(0, 2).join(", ")}
                  </span>
                </div>
                {selectedSource === source.platform && (
                  <div className="mt-3 pt-2 border-t border-[#2a2a3a]">
                    <div className="flex flex-wrap gap-1 mb-2">
                      {source.topHashtags.slice(0, 5).map((tag) => (
                        <span
                          key={tag}
                          className="text-xs bg-[#1a1a25] text-[#6b7280] px-2 py-0.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#6b7280]">
                      <span>Reach: {formatVolume(source.reach)}</span>
                      <span>Authors: {formatVolume(source.uniqueAuthors)}</span>
                      <span>Engagement: {(source.engagement * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mini Chart - Sentiment Trend */}
      <div className="mb-6">
        <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4" />
          7-Day Trend
        </h4>
        <div className="h-16 flex items-end gap-1">
          {mockSentimentSources[0].sentimentHistory.map((point, index) => {
            const height = (point.sentiment / 100) * 100;
            const colors = getSentimentColor(point.sentiment);
            
            return (
              <div
                key={index}
                className={`flex-1 rounded-t transition-smooth ${colors.bg} opacity-60 hover:opacity-100 cursor-pointer`}
                style={{ height: `${Math.max(height, 10)}%` }}
                title={`${point.timestamp.toLocaleDateString()}: ${Math.round(point.sentiment)}`}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between mt-2 text-xs text-[#6b7280]">
          <span>7 days ago</span>
          <span className="text-[#10b981]">Momentum: {trend.momentum}%</span>
          <span>Today</span>
        </div>
      </div>

      {/* Recent News */}
      <div className="mb-6">
        <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4" />
          Latest News
        </h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {news.slice(0, 5).map((item) => {
            const newsColors = getSentimentColor(Math.round((item.sentiment + 1) * 50));
            
            return (
              <div
                key={item.id}
                className="p-3 bg-[#12121a] rounded-lg border border-[#2a2a3a] hover:border-[#3b82f6]/30 transition-smooth"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h5 className="text-white text-sm font-medium line-clamp-2">{item.title}</h5>
                    <div className="flex items-center gap-2 mt-1 text-xs text-[#6b7280]">
                      <span>{item.source}</span>
                      <span>•</span>
                      <span>{formatTimeAgo(item.publishedAt)}</span>
                      <span>•</span>
                      <span>{item.readingTime} min read</span>
                    </div>
                  </div>
                  <span className={`${newsColors.text} text-xs px-2 py-0.5 rounded ${newsColors.bg} bg-opacity-20`}>
                    {item.sentiment > 0.3
                      ? "Positive"
                      : item.sentiment < -0.3
                      ? "Negative"
                      : "Neutral"}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[#3b82f6] text-xs">{item.category}</span>
                  <a
                    href={item.url}
                    className="flex items-center gap-1 text-[#3b82f6] text-xs hover:underline"
                  >
                    Read <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Alerts */}
      {showAlerts && alerts.filter((a) => a.isActive).length > 0 && (
        <div className="pt-4 border-t border-[#2a2a3a]">
          <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
            <Bell className="w-4 h-4" />
            Active Alerts
          </h4>
          <div className="space-y-2">
            {alerts
              .filter((a) => a.isActive)
              .map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between p-2 bg-[#12121a] rounded-lg text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      alert.type === "threshold"
                        ? "bg-[#3b82f6]"
                        : alert.type === "trend"
                        ? "bg-[#8b5cf6]"
                        : alert.type === "keyword"
                        ? "bg-[#f59e0b]"
                        : "bg-[#06b6d4]"
                    }`} />
                    <span className="text-[#6b7280]">{alert.condition}</span>
                  </div>
                  <span className="text-[#10b981] text-xs">
                    {alert.notificationMethods.join(", ")}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-4 pt-4 border-t border-[#2a2a3a] grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-[#6b7280]" />
          <span className="text-[#6b7280]">Total Reach:</span>
          <span className="text-white font-medium">{formatVolume(totalVolume * 15)}</span>
        </div>
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#6b7280]" />
          <span className="text-[#6b7280]">Avg. Sentiment:</span>
          <span className={`${colors.text} font-medium`}>{averageSentiment}</span>
        </div>
      </div>
    </div>
  );
}
