/**
 * Format a number as currency
 */
export function formatCurrency(
  value: number,
  currency: string = "USD",
  decimals: number = 2
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format a number with commas
 */
export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format a percentage
 */
export function formatPercentage(
  value: number,
  decimals: number = 2,
  showSign: boolean = true
): string {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    signDisplay: showSign ? "always" : "auto",
  }).format(value / 100);
  return formatted;
}

/**
 * Format a percentage change
 */
export function formatPercentageChange(
  value: number,
  decimals: number = 2
): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

/**
 * Format a price with appropriate decimals
 */
export function formatPrice(value: number, symbol: string = ""): string {
  let decimals = 2;
  if (value < 0.01) decimals = 6;
  else if (value < 1) decimals = 4;
  else if (value < 10) decimals = 3;

  const formatted = formatNumber(value, decimals);
  return symbol ? `${formatted} ${symbol}` : formatted;
}

/**
 * Format a large number with suffixes (K, M, B, T)
 */
export function formatLargeNumber(value: number, decimals: number = 2): string {
  if (value === 0) return "0";
  const absValue = Math.abs(value);
  const suffixes = ["", "K", "M", "B", "T"];
  const suffixIndex = Math.min(
    Math.floor(Math.log10(absValue) / 3),
    suffixes.length - 1
  );
  const scaledValue = value / Math.pow(1000, suffixIndex);
  return `${scaledValue.toFixed(decimals)}${suffixes[suffixIndex]}`;
}

/**
 * Format market cap
 */
export function formatMarketCap(value: number): string {
  return formatLargeNumber(value, 2);
}

/**
 * Format volume
 */
export function formatVolume(value: number): string {
  return formatLargeNumber(value, 2);
}

/**
 * Format supply
 */
export function formatSupply(value: number, symbol: string = ""): string {
  const formatted = formatLargeNumber(value, 0);
  return symbol ? `${formatted} ${symbol}` : formatted;
}

/**
 * Format a date
 */
export function formatDate(
  date: Date | string,
  format: "short" | "long" | "time" | "datetime" = "short"
): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;

  switch (format) {
    case "short":
      return dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    case "long":
      return dateObj.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    case "time":
      return dateObj.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    case "datetime":
      return dateObj.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    default:
      return dateObj.toLocaleDateString();
  }
}

/**
 * Format a relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date | string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - dateObj.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffWeeks < 4) return `${diffWeeks}w ago`;
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return `${diffYears}y ago`;
}

/**
 * Format a duration
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  } else {
    return `${secs}s`;
  }
}

/**
 * Format a timeframe
 */
export function formatTimeframe(timeframe: string): string {
  const timeframeMap: Record<string, string> = {
    "1m": "1 Minute",
    "5m": "5 Minutes",
    "15m": "15 Minutes",
    "30m": "30 Minutes",
    "1h": "1 Hour",
    "4h": "4 Hours",
    "1d": "1 Day",
    "1w": "1 Week",
    "1M": "1 Month",
  };
  return timeframeMap[timeframe] || timeframe;
}

/**
 * Format a trade side
 */
export function formatTradeSide(side: "buy" | "sell"): string {
  return side === "buy" ? "Buy" : "Sell";
}

/**
 * Format an order type
 */
export function formatOrderType(type: string): string {
  const typeMap: Record<string, string> = {
    market: "Market",
    limit: "Limit",
    "stop-limit": "Stop Limit",
    "stop-market": "Stop Market",
    "oco": "OCO",
  };
  return typeMap[type.toLowerCase()] || type;
}

/**
 * Format an order status
 */
export function formatOrderStatus(status: string): string {
  const statusMap: Record<string, string> = {
    open: "Open",
    filled: "Filled",
    partially_filled: "Partially Filled",
    cancelled: "Cancelled",
    rejected: "Rejected",
    expired: "Expired",
  };
  return statusMap[status.toLowerCase()] || status;
}

/**
 * Format a risk level
 */
export function formatRiskLevel(level: "low" | "medium" | "high"): string {
  return level.charAt(0).toUpperCase() + level.slice(1);
}

/**
 * Format a sentiment value
 */
export function formatSentiment(value: number): string {
  if (value >= 75) return "Extreme Greed";
  if (value >= 55) return "Greed";
  if (value >= 45) return "Neutral";
  if (value >= 25) return "Fear";
  return "Extreme Fear";
}

/**
 * Format a color based on value (positive/negative)
 */
export function formatColor(value: number): string {
  return value >= 0 ? "text-green-500" : "text-red-500";
}

/**
 * Format a background color based on value (positive/negative)
 */
export function formatBgColor(value: number): string {
  return value >= 0 ? "bg-green-500/20" : "bg-red-500/20";
}

/**
 * Format a border color based on value (positive/negative)
 */
export function formatBorderColor(value: number): string {
  return value >= 0 ? "border-green-500" : "border-red-500";
}

/**
 * Truncate a string with ellipsis
 */
export function truncateString(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + "...";
}

/**
 * Format an address (e.g., for crypto wallets)
 */
export function formatAddress(address: string, startLength: number = 6, endLength: number = 4): string {
  if (address.length <= startLength + endLength) return address;
  return `${address.slice(0, startLength)}...${address.slice(-endLength)}`;
}

/**
 * Format a transaction hash
 */
export function formatTxHash(hash: string): string {
  return formatAddress(hash, 8, 8);
}

/**
 * Format a number with ordinal suffix (1st, 2nd, 3rd, etc.)
 */
export function formatOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
