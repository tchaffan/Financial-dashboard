"use client";

import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Input from '../ui/Input';

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  sentimentScore: number;
  relevanceScore: number;
  symbols: string[];
  category: 'market' | 'regulation' | 'technology' | 'adoption' | 'security';
}

export interface NewsAggregationProps {
  className?: string;
}

export default function NewsAggregation({ className = '' }: NewsAggregationProps) {
  const [articles, setArticles] = useState<NewsArticle[]>([
    {
      id: '1',
      title: 'Bitcoin Surges Past $100,000 as Institutional Adoption Accelerates',
      summary: 'Major financial institutions continue to increase their Bitcoin holdings, driving the cryptocurrency to new all-time highs.',
      source: 'CryptoNews',
      url: '#',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.85,
      relevanceScore: 0.92,
      symbols: ['BTC', 'ETH'],
      category: 'adoption',
    },
    {
      id: '2',
      title: 'SEC Delays Decision on Spot Bitcoin ETF Applications',
      summary: 'The Securities and Exchange Commission has postponed its ruling on several spot Bitcoin ETF applications, citing the need for further review.',
      source: 'Bloomberg',
      url: '#',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
      sentiment: 'negative',
      sentimentScore: -0.45,
      relevanceScore: 0.88,
      symbols: ['BTC'],
      category: 'regulation',
    },
    {
      id: '3',
      title: 'Ethereum Layer 2 Solutions See Record Transaction Volumes',
      summary: 'Scaling solutions on Ethereum are processing unprecedented transaction numbers as gas fees remain elevated on the mainnet.',
      source: 'CoinDesk',
      url: '#',
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.65,
      relevanceScore: 0.85,
      symbols: ['ETH', 'MATIC', 'ARB'],
      category: 'technology',
    },
    {
      id: '4',
      title: 'Major Exchange Reports Security Breach, Funds Safe',
      summary: 'A leading cryptocurrency exchange has disclosed a security incident but assures users that all funds remain secure.',
      source: 'Reuters',
      url: '#',
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
      sentiment: 'negative',
      sentimentScore: -0.35,
      relevanceScore: 0.75,
      symbols: [],
      category: 'security',
    },
    {
      id: '5',
      title: 'Global Crypto Market Cap Reaches $3 Trillion Milestone',
      summary: 'The total cryptocurrency market capitalization has crossed the $3 trillion mark, driven by widespread institutional and retail adoption.',
      source: 'CNBC',
      url: '#',
      publishedAt: new Date(Date.now() - 18000000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.75,
      relevanceScore: 0.90,
      symbols: ['BTC', 'ETH', 'SOL'],
      category: 'market',
    },
  ]);

  const [filter, setFilter] = useState<'all' | 'positive' | 'negative' | 'neutral'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | NewsArticle['category']>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesSentiment = filter === 'all' || article.sentiment === filter;
      const matchesCategory = categoryFilter === 'all' || article.category === categoryFilter;
      const matchesSearch = searchTerm === '' ||
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.symbols.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesSentiment && matchesCategory && matchesSearch;
    });
  }, [articles, filter, categoryFilter, searchTerm]);

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-400';
      case 'negative': return 'text-red-400';
      case 'neutral': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'success';
      case 'negative': return 'danger';
      case 'neutral': return 'gray';
      default: return 'gray';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'market': return 'bg-blue-500';
      case 'regulation': return 'bg-purple-500';
      case 'technology': return 'bg-cyan-500';
      case 'adoption': return 'bg-green-500';
      case 'security': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const published = new Date(timestamp);
    const diffMs = now.getTime() - published.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffHours > 0) {
      return `${diffHours}h ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes}m ago`;
    } else {
      return 'Just now';
    }
  };

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Crypto News</h3>
          <Badge variant="info">{filteredArticles.length} articles</Badge>
        </div>
      </Card.Header>

      <Card.Body>
        {/* Search and Filters */}
        <div className="mb-4 space-y-3">
          <Input
            placeholder="Search news..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
          />
          <div className="flex gap-2 flex-wrap">
            {(['all', 'positive', 'negative', 'neutral'] as const).map((sentiment) => (
              <Button
                key={sentiment}
                size="sm"
                variant={filter === sentiment ? 'primary' : 'secondary'}
                onClick={() => setFilter(sentiment)}
              >
                {sentiment.charAt(0).toUpperCase() + sentiment.slice(1)}
              </Button>
            ))}
          </div>
          <div className="flex gap-2 flex-wrap">
            {(['all', 'market', 'regulation', 'technology', 'adoption', 'security'] as const).map((category) => (
              <Button
                key={category}
                size="sm"
                variant={categoryFilter === category ? 'primary' : 'ghost'}
                onClick={() => setCategoryFilter(category as any)}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* News List */}
        {filteredArticles.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>No news articles found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredArticles.map((article) => (
              <a
                key={article.id}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 bg-gray-700/30 rounded-lg hover:bg-gray-700/50 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${getCategoryColor(article.category)}`} />
                    <span className="text-xs text-gray-400">{article.source}</span>
                    <span className="text-xs text-gray-500">•</span>
                    <span className="text-xs text-gray-400">{formatTimeAgo(article.publishedAt)}</span>
                  </div>
                  <Badge variant={getSentimentBadge(article.sentiment) as any} size="sm">
                    {article.sentiment}
                  </Badge>
                </div>

                <h4 className="font-medium text-white mb-2 hover:text-blue-400 transition-colors">{article.title}</h4>
                <p className="text-sm text-gray-400 mb-3">{article.summary}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {article.symbols.map((symbol) => (
                      <Badge key={symbol} variant="info" size="sm">
                        {symbol}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <span>Sentiment:</span>
                      <span className={getSentimentColor(article.sentiment)}>
                        {article.sentimentScore > 0 ? '+' : ''}{article.sentimentScore.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>Relevance:</span>
                      <span>{(article.relevanceScore * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Load More */}
        {filteredArticles.length > 0 && (
          <div className="mt-4 text-center">
            <Button variant="secondary" size="sm">
              Load More News
            </Button>
          </div>
        )}

        {/* Info */}
        <div className="mt-4 p-3 bg-gray-700/30 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-gray-400">
              News is aggregated from multiple sources and analyzed for sentiment and relevance.
              Click on articles to read the full story.
            </p>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
