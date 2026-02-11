"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatRelativeTime, formatAddress } from "@/lib/utils/formatters";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

export interface WhaleTransaction {
  id: string;
  symbol: string;
  type: "buy" | "sell" | "transfer";
  amount: number;
  amountUsd: number;
  from: string;
  to: string;
  timestamp: number;
  exchange?: string;
}

export interface WhaleAlertsProps {
  transactions: WhaleTransaction[];
  maxItems?: number;
  showAll?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
  onRefresh?: () => void;
  onTransactionClick?: (transaction: WhaleTransaction) => void;
  className?: string;
}

export default function WhaleAlerts({
  transactions,
  maxItems = 10,
  showAll = false,
  autoRefresh = false,
  refreshInterval = 30000,
  onRefresh,
  onTransactionClick,
  className,
}: WhaleAlertsProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const displayedTransactions = showAll
    ? transactions
    : transactions.slice(0, maxItems);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh?.();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "buy":
        return "🟢";
      case "sell":
        return "🔴";
      case "transfer":
        return "🔄";
      default:
        return "⚪";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "buy":
        return "text-green-500 bg-green-500/10 border-green-500/20";
      case "sell":
        return "text-red-500 bg-red-500/10 border-red-500/20";
      case "transfer":
        return "text-blue-500 bg-blue-500/10 border-blue-500/20";
      default:
        return "text-gray-500 bg-gray-800/50 border-gray-700";
    }
  };

  return (
    <Card className={cn("p-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🐋</span>
          <h3 className="text-lg font-semibold text-white">Whale Alerts</h3>
          <Badge variant="secondary" size="sm">
            {transactions.length}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <svg
            className={cn("w-4 h-4", isRefreshing && "animate-spin")}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </Button>
      </div>

      {/* Transactions List */}
      <div className="space-y-3">
        {displayedTransactions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">🐋</div>
            <p>No whale transactions detected</p>
          </div>
        ) : (
          displayedTransactions.map((tx) => (
            <div
              key={tx.id}
              onClick={() => onTransactionClick?.(tx)}
              className="p-3 bg-gray-900 border border-gray-800 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                {/* Left side - Type and Symbol */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xl">{getTypeIcon(tx.type)}</span>
                  <div>
                    <div className="font-bold text-white">{tx.symbol}</div>
                    <Badge
                      variant="secondary"
                      size="sm"
                      className={cn("mt-1", getTypeColor(tx.type))}
                    >
                      {tx.type.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                {/* Middle - Amount */}
                <div className="flex-1 text-center">
                  <div className="font-mono text-white">
                    {tx.amount.toLocaleString()} {tx.symbol}
                  </div>
                  <div className="text-sm text-gray-400">
                    {formatCurrency(tx.amountUsd)}
                  </div>
                </div>

                {/* Right side - Time and Expand */}
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-xs text-gray-500">
                    {formatRelativeTime(new Date(tx.timestamp * 1000).toISOString())}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand(tx.id);
                    }}
                    className="p-1"
                  >
                    <svg
                      className={cn(
                        "w-4 h-4 transition-transform",
                        expandedItems.has(tx.id) && "rotate-180"
                      )}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </Button>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedItems.has(tx.id) && (
                <div className="mt-3 pt-3 border-t border-gray-700 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">From:</span>
                    <span className="text-white font-mono">
                      {formatAddress(tx.from)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">To:</span>
                    <span className="text-white font-mono">
                      {formatAddress(tx.to)}
                    </span>
                  </div>
                  {tx.exchange && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Exchange:</span>
                      <span className="text-white">{tx.exchange}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Transaction ID:</span>
                    <span className="text-white font-mono text-xs">
                      {formatAddress(tx.id, 8, 8)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Show More Button */}
      {!showAll && transactions.length > maxItems && (
        <div className="mt-4 text-center">
          <Button variant="ghost" size="sm">
            View all {transactions.length} transactions
          </Button>
        </div>
      )}
    </Card>
  );
}

// Whale Alert Summary
export interface WhaleAlertSummaryProps {
  totalVolume24h: number;
  totalTransactions: number;
  topWhale: {
    symbol: string;
    volume: number;
  };
  avgTransactionSize: number;
  className?: string;
}

export function WhaleAlertSummary({
  totalVolume24h,
  totalTransactions,
  topWhale,
  avgTransactionSize,
  className,
}: WhaleAlertSummaryProps) {
  return (
    <div className={cn("grid grid-cols-2 md:grid-cols-4 gap-3", className)}>
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">24h Volume</div>
        <div className="text-lg font-bold text-white mt-1">
          {formatCurrency(totalVolume24h)}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">Transactions</div>
        <div className="text-lg font-bold text-white mt-1">
          {totalTransactions.toLocaleString()}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">Top Whale</div>
        <div className="text-lg font-bold text-white mt-1">
          {topWhale.symbol}
        </div>
        <div className="text-xs text-gray-400 mt-1">
          {formatCurrency(topWhale.volume)}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">Avg Size</div>
        <div className="text-lg font-bold text-white mt-1">
          {formatCurrency(avgTransactionSize)}
        </div>
      </div>
    </div>
  );
}

// Whale Activity Chart
export interface WhaleActivityChartProps {
  data: Array<{
    timestamp: number;
    buyVolume: number;
    sellVolume: number;
  }>;
  height?: number;
  className?: string;
}

export function WhaleActivityChart({
  data,
  height = 150,
  className,
}: WhaleActivityChartProps) {
  const maxVolume = Math.max(
    ...data.map((d) => Math.max(d.buyVolume, d.sellVolume))
  );

  return (
    <div className={cn("relative", className)} style={{ height }}>
      <svg className="absolute inset-0 w-full h-full">
        {/* Buy Volume Bars */}
        {data.map((d, i) => {
          const x = (i / (data.length - 1)) * 100;
          const height = (d.buyVolume / maxVolume) * 100;
          return (
            <rect
              key={`buy-${i}`}
              x={`${x}%`}
              y={`${50 - height / 2}%`}
              width={`${100 / data.length}%`}
              height={`${height}%`}
              fill="rgba(34, 197, 94, 0.6)"
            />
          );
        })}

        {/* Sell Volume Bars */}
        {data.map((d, i) => {
          const x = (i / (data.length - 1)) * 100;
          const height = (d.sellVolume / maxVolume) * 100;
          return (
            <rect
              key={`sell-${i}`}
              x={`${x}%`}
              y={`${50}%`}
              width={`${100 / data.length}%`}
              height={`${height}%`}
              fill="rgba(239, 68, 68, 0.6)"
            />
          );
        })}

        {/* Center Line */}
        <line
          x1="0"
          y1="50%"
          x2="100%"
          y2="50%"
          stroke="#374151"
          strokeWidth={1}
        />
      </svg>
    </div>
  );
}
