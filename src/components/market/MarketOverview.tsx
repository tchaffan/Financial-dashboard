"use client";

import { cn } from "@/lib/utils";
import { formatCurrency, formatLargeNumber, formatPercentageChange } from "@/lib/utils/formatters";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export interface MarketOverviewProps {
  totalMarketCap?: number;
  totalVolume?: number;
  btcDominance?: number;
  ethDominance?: number;
  activeCryptocurrencies?: number;
  marketCapChange24h?: number;
  volumeChange24h?: number;
  topGainers?: Array<{ symbol: string; name: string; change24h: number }>;
  topLosers?: Array<{ symbol: string; name: string; change24h: number }>;
  className?: string;
}

export default function MarketOverview({
  totalMarketCap = 0,
  totalVolume = 0,
  btcDominance = 0,
  ethDominance = 0,
  activeCryptocurrencies = 0,
  marketCapChange24h = 0,
  volumeChange24h = 0,
  topGainers = [],
  topLosers = [],
  className,
}: MarketOverviewProps) {
  const isMarketCapPositive = marketCapChange24h >= 0;
  const isVolumePositive = volumeChange24h >= 0;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Market Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Market Cap */}
        <Card className="p-4">
          <div className="text-xs text-gray-500 mb-1">Total Market Cap</div>
          <div className="text-lg font-bold text-white">
            {formatCurrency(totalMarketCap)}
          </div>
          <div
            className={cn(
              "text-sm mt-1",
              isMarketCapPositive ? "text-green-500" : "text-red-500"
            )}
          >
            {formatPercentageChange(marketCapChange24h)}
          </div>
        </Card>

        {/* Total Volume */}
        <Card className="p-4">
          <div className="text-xs text-gray-500 mb-1">24h Volume</div>
          <div className="text-lg font-bold text-white">
            {formatCurrency(totalVolume)}
          </div>
          <div
            className={cn(
              "text-sm mt-1",
              isVolumePositive ? "text-green-500" : "text-red-500"
            )}
          >
            {formatPercentageChange(volumeChange24h)}
          </div>
        </Card>

        {/* BTC Dominance */}
        <Card className="p-4">
          <div className="text-xs text-gray-500 mb-1">BTC Dominance</div>
          <div className="text-lg font-bold text-white">
            {btcDominance.toFixed(1)}%
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2 mt-2">
            <div
              className="bg-orange-500 h-2 rounded-full transition-all"
              style={{ width: `${btcDominance}%` }}
            />
          </div>
        </Card>

        {/* ETH Dominance */}
        <Card className="p-4">
          <div className="text-xs text-gray-500 mb-1">ETH Dominance</div>
          <div className="text-lg font-bold text-white">
            {ethDominance.toFixed(1)}%
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2 mt-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${ethDominance}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Gainers */}
        {topGainers.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Top Gainers (24h)</h3>
              <Badge variant="success" size="sm">
                📈
              </Badge>
            </div>
            <div className="space-y-2">
              {topGainers.map((coin) => (
                <div
                  key={coin.symbol}
                  className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0"
                >
                  <div>
                    <div className="font-medium text-white">{coin.symbol}</div>
                    <div className="text-xs text-gray-500">{coin.name}</div>
                  </div>
                  <div className="text-green-500 font-medium">
                    {formatPercentageChange(coin.change24h)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Top Losers */}
        {topLosers.length > 0 && (
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Top Losers (24h)</h3>
              <Badge variant="danger" size="sm">
                📉
              </Badge>
            </div>
            <div className="space-y-2">
              {topLosers.map((coin) => (
                <div
                  key={coin.symbol}
                  className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0"
                >
                  <div>
                    <div className="font-medium text-white">{coin.symbol}</div>
                    <div className="text-xs text-gray-500">{coin.name}</div>
                  </div>
                  <div className="text-red-500 font-medium">
                    {formatPercentageChange(coin.change24h)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Active Cryptocurrencies */}
      {activeCryptocurrencies > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500">Active Cryptocurrencies</div>
              <div className="text-lg font-bold text-white">
                {activeCryptocurrencies.toLocaleString()}
              </div>
            </div>
            <div className="text-4xl">🪙</div>
          </div>
        </Card>
      )}
    </div>
  );
}

// Market Summary Component
export interface MarketSummaryProps {
  marketCap: number;
  volume: number;
  btcPrice: number;
  ethPrice: number;
  fearGreedIndex?: number;
  className?: string;
}

export function MarketSummary({
  marketCap,
  volume,
  btcPrice,
  ethPrice,
  fearGreedIndex,
  className,
}: MarketSummaryProps) {
  const getSentimentColor = (value: number) => {
    if (value >= 75) return "text-green-500";
    if (value >= 55) return "text-lime-500";
    if (value >= 45) return "text-yellow-500";
    if (value >= 25) return "text-orange-500";
    return "text-red-500";
  };

  const getSentimentLabel = (value: number) => {
    if (value >= 75) return "Extreme Greed";
    if (value >= 55) return "Greed";
    if (value >= 45) return "Neutral";
    if (value >= 25) return "Fear";
    return "Extreme Fear";
  };

  return (
    <div className={cn("grid grid-cols-2 md:grid-cols-5 gap-3", className)}>
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">Market Cap</div>
        <div className="text-sm font-bold text-white mt-1">
          {formatLargeNumber(marketCap)}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">Volume (24h)</div>
        <div className="text-sm font-bold text-white mt-1">
          {formatLargeNumber(volume)}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">BTC Price</div>
        <div className="text-sm font-bold text-white mt-1">
          ${btcPrice.toLocaleString()}
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
        <div className="text-xs text-gray-500">ETH Price</div>
        <div className="text-sm font-bold text-white mt-1">
          ${ethPrice.toLocaleString()}
        </div>
      </div>

      {fearGreedIndex !== undefined && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
          <div className="text-xs text-gray-500">Fear & Greed</div>
          <div className={cn("text-sm font-bold mt-1", getSentimentColor(fearGreedIndex))}>
            {fearGreedIndex}
          </div>
          <div className={cn("text-xs mt-1", getSentimentColor(fearGreedIndex))}>
            {getSentimentLabel(fearGreedIndex)}
          </div>
        </div>
      )}
    </div>
  );
}

// Market Heatmap Component
export interface MarketHeatmapProps {
  coins: Array<{
    symbol: string;
    marketCap: number;
    change24h: number;
  }>;
  className?: string;
}

export function MarketHeatmap({ coins, className }: MarketHeatmapProps) {
  const maxMarketCap = Math.max(...coins.map((c) => c.marketCap));
  const maxChange = Math.max(...coins.map((c) => Math.abs(c.change24h)));

  const getColor = (change: number) => {
    const intensity = Math.abs(change) / maxChange;
    if (change >= 0) {
      return `rgba(34, 197, 94, ${0.3 + intensity * 0.7})`;
    } else {
      return `rgba(239, 68, 68, ${0.3 + intensity * 0.7})`;
    }
  };

  return (
    <div className={cn("grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2", className)}>
      {coins.map((coin) => {
        const size = Math.max(60, (coin.marketCap / maxMarketCap) * 150);
        return (
          <div
            key={coin.symbol}
            className="rounded-lg flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
            style={{
              backgroundColor: getColor(coin.change24h),
              height: size,
              minHeight: 60,
            }}
          >
            <div className="text-center p-2">
              <div className="font-bold text-white text-sm">{coin.symbol}</div>
              <div
                className={cn(
                  "text-xs font-medium",
                  coin.change24h >= 0 ? "text-green-200" : "text-red-200"
                )}
              >
                {formatPercentageChange(coin.change24h)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
