"use client";

import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

export interface SentimentDataPoint {
  date: string;
  overall: number;
  twitter: number;
  reddit: number;
  telegram: number;
  discord: number;
  news: number;
}

export interface SentimentTrendVisualizationProps {
  className?: string;
}

export default function SentimentTrendVisualization({ className = '' }: SentimentTrendVisualizationProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [selectedSource, setSelectedSource] = useState<'all' | 'twitter' | 'reddit' | 'telegram' | 'discord' | 'news'>('all');

  // Mock sentiment data
  const sentimentData = useMemo(() => {
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    const mockData: SentimentDataPoint[] = [
    
      { date: '2026-02-05', overall: 0.52, twitter: 0.48, reddit: 0.55, telegram: 0.50, discord: 0.53, news: 0.51 },
      { date: '2026-02-06', overall: 0.55, twitter: 0.52, reddit: 0.58, telegram: 0.53, discord: 0.56, news: 0.54 },
      { date: '2026-02-07', overall: 0.48, twitter: 0.45, reddit: 0.50, telegram: 0.48, discord: 0.49, news: 0.47 },
      
      { date: '2026-02-08', overall: 0.62, twitter: 0.60, reddit: 0.65, telegram: 0.58, discord: 0.63, news: 0.61 },
      { date: '2026-02-09', overall: 0.58, twitter: 0.55, reddit: 0.60, telegram: 0.56, discord: 0.59, news: 0.57 },
      { date: '2026-02-10', overall: 0.45, twitter: 0.42, reddit: 0.48, telegram: 0.44, discord: 0.46, news: 0.44 },
      { date: '2026-02-11', overall: 0.68, twitter: 0.65, reddit: 0.70, telegram: 0.66, discord: 0.69, news: 0.67 },
      { date: '2026-02-12', overall: 0.72, twitter: 0.70, reddit: 0.75, telegram: 0.71, discord: 0.73, news: 0.71 },
    ];
    return mockData;
  }, [timeRange]);
      });
    }
    
    return data;
  }, [timeRange]);

  const currentSentiment = sentimentData[sentimentData.length - 1];
  const previousSentiment = sentimentData[sentimentData.length - 2];
  const sentimentChange = currentSentiment.overall - previousSentiment.overall;

  const getSentimentColor = (value: number) => {
    if (value > 0.6) return 'bg-green-500';
    if (value > 0.4) return 'bg-green-400';
    if (value > 0.3) return 'bg-yellow-400';
    if (value > 0.2) return 'bg-orange-400';
    return 'bg-red-500';
  };

  const getSentimentLabel = (value: number) => {
    if (value > 0.6) return 'Very Bullish';
    if (value > 0.4) return 'Bullish';
    if (value > 0.3) return 'Neutral';
    if (value > 0.2) return 'Bearish';
    return 'Very Bearish';
  };

  const getSentimentBadge = (value: number) => {
    if (value > 0.4) return 'success';
    if (value > 0.3) return 'warning';
    return 'danger';
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getDisplayData = () => {
    if (selectedSource === 'all') {
      return sentimentData.map(d => ({ date: d.date, value: d.overall }));
    }
    return sentimentData.map(d => ({ date: d.date, value: d[selectedSource] }));
  };

  const displayData = getDisplayData();
  const maxValue = Math.max(...displayData.map(d => d.value));
  const minValue = Math.min(...displayData.map(d => d.value));
  const valueRange = maxValue - minValue || 1;

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Sentiment Trend</h3>
          <Badge variant={getSentimentBadge(currentSentiment.overall) as any}>
            {getSentimentLabel(currentSentiment.overall)}
          </Badge>
        </div>
      </Card.Header>

      <Card.Body>
        {/* Time Range Selector */}
        <div className="mb-4 flex gap-2">
          {(['7d', '30d', '90d'] as const).map((range) => (
            <Button
              key={range}
              size="sm"
              variant={timeRange === range ? 'primary' : 'secondary'}
              onClick={() => setTimeRange(range)}
            >
              {range.toUpperCase()}
            </Button>
          ))}
        </div>

        {/* Current Sentiment Display */}
        <div className="mb-6 p-4 bg-gray-700/50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">Current Sentiment</div>
              <div className="text-2xl font-bold text-white mt-1">
                {(currentSentiment.overall * 100).toFixed(0)}%
              </div>
              <div className={`text-sm mt-1 ${sentimentChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {sentimentChange >= 0 ? '+' : ''}{(sentimentChange * 100).toFixed(1)}% from yesterday
              </div>
            </div>
            <div className="text-right">
              <div className={`w-16 h-16 rounded-full ${getSentimentColor(currentSentiment.overall)} flex items-center justify-center`}>
                <span className="text-2xl font-bold text-white">
                  {currentSentiment.overall > 0.5 ? '🐂' : currentSentiment.overall > 0.3 ? '😐' : '🐻'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Source Selector */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Data Source
          </label>
          <div className="flex gap-2 flex-wrap">
            {(['all', 'twitter', 'reddit', 'telegram', 'discord', 'news'] as const).map((source) => (
              <Button
                key={source}
                size="sm"
                variant={selectedSource === source ? 'primary' : 'secondary'}
                onClick={() => setSelectedSource(source)}
              >
                {source.charAt(0).toUpperCase() + source.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Sentiment Chart */}
        <div className="mb-6">
          <div className="h-48 bg-gray-900 rounded-lg relative overflow-hidden">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between p-2">
              <div className="border-b border-gray-700" />
              <div className="border-b border-gray-700" />
              <div className="border-b border-gray-700" />
              <div className="border-b border-gray-700" />
            </div>

            {/* Chart */}
            <div className="absolute inset-0 flex items-end px-2 pb-2">
              {displayData.map((point, index) => {
                const height = ((point.value - minValue) / valueRange) * 100;
                const isLast = index === displayData.length - 1;
                return (
                  <div
                    key={index}
                    className="flex-1 mx-0.5 rounded-t transition-all duration-200 hover:opacity-80"
                    style={{
                      height: `${Math.max(height, 5)}%`,
                      backgroundColor: isLast ? '#3b82f6' : getSentimentColor(point.value),
                    }}
                    title={`${formatDate(point.date)}: ${(point.value * 100).toFixed(0)}%`}
                  />
                );
              })}
            </div>

            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between py-2 px-1 text-xs text-gray-500">
              <span>{(maxValue * 100).toFixed(0)}%</span>
              <span>{(((maxValue + minValue) / 2) * 100).toFixed(0)}%</span>
              <span>{(minValue * 100).toFixed(0)}%</span>
            </div>
          </div>

          {/* X-axis labels */}
          <div className="flex justify-between mt-2 px-2 text-xs text-gray-400">
            <span>{formatDate(displayData[0].date)}</span>
            <span>{formatDate(displayData[Math.floor(displayData.length / 2)].date)}</span>
            <span>{formatDate(displayData[displayData.length - 1].date)}</span>
          </div>
        </div>

        {/* Source Breakdown */}
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Source Breakdown</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { key: 'twitter', label: 'Twitter', icon: '🐦' },
              { key: 'reddit', label: 'Reddit', icon: '📱' },
              { key: 'telegram', label: 'Telegram', icon: '✈️' },
              { key: 'discord', label: 'Discord', icon: '💬' },
              { key: 'news', label: 'News', icon: '📰' },
            ].map((source) => {
              const value = currentSentiment[source.key as keyof SentimentDataPoint] as number;
              return (
                <div
                  key={source.key}
                  className="p-3 bg-gray-700/30 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-300">
                      {source.icon} {source.label}
                    </span>
                    <Badge variant={getSentimentBadge(value) as any} size="sm">
                      {(value * 100).toFixed(0)}%
                    </Badge>
                  </div>
                  <div className="h-1.5 bg-gray-600 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getSentimentColor(value)}`}
                      style={{ width: `${value * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Insights */}
        <div className="p-4 bg-gray-700/30 rounded-lg">
          <h4 className="text-sm font-medium text-gray-300 mb-2">Insights</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li className="flex items-start gap-2">
              <span className="text-blue-400">•</span>
              <span>
                {sentimentChange > 0.1
                  ? 'Sentiment has improved significantly over the past day.'
                  : sentimentChange > 0
                  ? 'Sentiment is slightly positive compared to yesterday.'
                  : sentimentChange > -0.1
                  ? 'Sentiment remains relatively stable.'
                  : 'Sentiment has declined compared to yesterday.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400">•</span>
              <span>
                {currentSentiment.overall > 0.5
                  ? 'Market sentiment is bullish, indicating positive price momentum.'
                  : currentSentiment.overall > 0.3
                  ? 'Market sentiment is neutral, with mixed signals from different sources.'
                  : 'Market sentiment is bearish, suggesting potential downside pressure.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400">•</span>
              <span>
                {selectedSource === 'all'
                  ? 'Overall sentiment aggregates data from all sources for a comprehensive view.'
                  : `Showing ${selectedSource} sentiment data only.`}
              </span>
            </li>
          </ul>
        </div>
      </Card.Body>
    </Card>
  );
}
