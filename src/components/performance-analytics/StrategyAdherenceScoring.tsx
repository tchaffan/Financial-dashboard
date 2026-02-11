"use client";

import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

export interface StrategyRule {
  id: string;
  name: string;
  description: string;
  weight: number;
  adherenceScore: number;
  violations: number;
  totalTrades: number;
}

export interface StrategyAdherenceScoringProps {
  className?: string;
}

export default function StrategyAdherenceScoring({ className = '' }: StrategyAdherenceScoringProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  // Mock strategy rules
  const [rules, setRules] = useState<StrategyRule[]>([
    {
      id: 'stop-loss',
      name: 'Stop Loss Discipline',
      description: 'Always use stop losses and respect them',
      weight: 25,
      adherenceScore: 85,
      violations: 3,
      totalTrades: 20,
    },
    {
      id: 'risk-per-trade',
      name: 'Risk Per Trade',
      description: 'Never risk more than 2% per trade',
      weight: 20,
      adherenceScore: 92,
      violations: 1,
      totalTrades: 20,
    },
    {
      id: 'entry-setup',
      name: 'Entry Setup',
      description: 'Only enter trades with confirmed setup',
      weight: 20,
      adherenceScore: 78,
      violations: 4,
      totalTrades: 20,
    },
    {
      id: 'position-sizing',
      name: 'Position Sizing',
      description: 'Use proper position sizing based on risk',
      weight: 15,
      adherenceScore: 88,
      violations: 2,
      totalTrades: 20,
    },
    {
      id: 'trading-hours',
      name: 'Trading Hours',
      description: 'Trade only during optimal market hours',
      weight: 10,
      adherenceScore: 70,
      violations: 6,
      totalTrades: 20,
    },
    {
      id: 'emotional-control',
      name: 'Emotional Control',
      description: 'Avoid revenge trading and FOMO',
      weight: 10,
      adherenceScore: 82,
      violations: 3,
      totalTrades: 20,
    },
  ]);

  const overallScore = useMemo(() => {
    const totalWeight = rules.reduce((sum, rule) => sum + rule.weight, 0);
    const weightedScore = rules.reduce((sum, rule) => sum + (rule.adherenceScore * rule.weight), 0);
    return Math.round(weightedScore / totalWeight);
  }, [rules]);

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-400';
    if (score >= 75) return 'text-blue-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 90) return 'success';
    if (score >= 75) return 'info';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 60) return 'Fair';
    return 'Poor';
  };

  const getAdherenceLevel = (score: number) => {
    if (score >= 90) return { label: 'High Adherence', color: 'bg-green-500' };
    if (score >= 75) return { label: 'Moderate Adherence', color: 'bg-blue-500' };
    if (score >= 60) return { label: 'Low Adherence', color: 'bg-yellow-500' };
    return { label: 'Very Low Adherence', color: 'bg-red-500' };
  };

  const formatPercent = (value: number) => {
    return `${value}%`;
  };

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Strategy Adherence</h3>
          <Badge variant={getScoreBadge(overallScore) as any}>
            {getScoreLabel(overallScore)}
          </Badge>
        </div>
      </Card.Header>

      <Card.Body>
        {/* Time Range Selector */}
        <div className="mb-6 flex gap-2">
          {(['7d', '30d', '90d', 'all'] as const).map((range) => (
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

        {/* Overall Score */}
        <div className="mb-6 p-6 bg-gray-700/50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400 mb-1">Overall Adherence Score</div>
              <div className={`text-5xl font-bold ${getScoreColor(overallScore)}`}>
                {overallScore}
              </div>
              <div className="text-sm text-gray-400 mt-1">
                {getAdherenceLevel(overallScore).label}
              </div>
            </div>
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="#374151"
                  strokeWidth="12"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke={getAdherenceLevel(overallScore).color.replace('bg-', '')}
                  strokeWidth="12"
                  strokeDasharray={`${overallScore * 3.52} 352`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={`text-2xl font-bold ${getScoreColor(overallScore)}`}>
                  {overallScore}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Rule Breakdown */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Rule Breakdown</h4>
          <div className="space-y-3">
            {rules.map((rule) => (
              <div key={rule.id} className="p-4 bg-gray-700/30 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h5 className="font-medium text-white">{rule.name}</h5>
                      <Badge variant="gray" size="sm">{rule.weight}% weight</Badge>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{rule.description}</p>
                  </div>
                  <Badge variant={getScoreBadge(rule.adherenceScore) as any}>
                    {rule.adherenceScore}%
                  </Badge>
                </div>

                <div className="mb-2">
                  <div className="h-2 bg-gray-600 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getAdherenceLevel(rule.adherenceScore).color}`}
                      style={{ width: `${rule.adherenceScore}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>
                    {rule.violations} violations out of {rule.totalTrades} trades
                  </span>
                  <span>
                    {formatPercent(100 - (rule.violations / rule.totalTrades) * 100)} compliance
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Insights */}
        <div className="p-4 bg-gray-700/30 rounded-lg">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Insights & Recommendations</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            {overallScore >= 90 && (
              <li className="flex items-start gap-2">
                <span className="text-green-400">✓</span>
                <span>Excellent strategy adherence! Your discipline is paying off.</span>
              </li>
            )}
            {overallScore >= 75 && overallScore < 90 && (
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>Good adherence. Focus on improving the lowest-scoring rules.</span>
              </li>
            )}
            {overallScore >= 60 && overallScore < 75 && (
              <li className="flex items-start gap-2">
                <span className="text-yellow-400">⚠</span>
                <span>Moderate adherence. Consider reviewing your trading plan and sticking to it more strictly.</span>
              </li>
            )}
            {overallScore < 60 && (
              <li className="flex items-start gap-2">
                <span className="text-red-400">!</span>
                <span>Low adherence. Your strategy discipline needs improvement. Focus on one rule at a time.</span>
              </li>
            )}
            <li className="flex items-start gap-2">
              <span className="text-blue-400">•</span>
              <span>
                {rules.sort((a, b) => a.adherenceScore - b.adherenceScore)[0].name} has the lowest score ({rules.sort((a, b) => a.adherenceScore - b.adherenceScore)[0].adherenceScore}%).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-400">•</span>
              <span>
                {rules.sort((a, b) => b.adherenceScore - a.adherenceScore)[0].name} is your strongest rule ({rules.sort((a, b) => b.adherenceScore - a.adherenceScore)[0].adherenceScore}%).
              </span>
            </li>
          </ul>
        </div>

        {/* Action Items */}
        <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
          <h4 className="text-sm font-medium text-blue-300 mb-2">Suggested Actions</h4>
          <ul className="space-y-1 text-xs text-blue-200">
            {rules.filter(r => r.adherenceScore < 80).slice(0, 3).map((rule) => (
              <li key={rule.id} className="flex items-start gap-2">
                <span>→</span>
                <span>Review and improve {rule.name.toLowerCase()}</span>
              </li>
            ))}
            {rules.filter(r => r.adherenceScore < 80).length === 0 && (
              <li className="flex items-start gap-2">
                <span>✓</span>
                <span>All rules are performing well. Keep up the good work!</span>
              </li>
            )}
          </ul>
        </div>
      </Card.Body>
    </Card>
  );
}
