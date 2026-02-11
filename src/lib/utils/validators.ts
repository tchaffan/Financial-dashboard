/**
 * Validate email address
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate URL
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate phone number (basic validation)
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s-()]{10,}$/;
  return phoneRegex.test(phone);
}

/**
 * Validate number
 */
export function isValidNumber(value: any): boolean {
  return typeof value === "number" && !isNaN(value) && isFinite(value);
}

/**
 * Validate positive number
 */
export function isPositiveNumber(value: any): boolean {
  return isValidNumber(value) && value > 0;
}

/**
 * Validate non-negative number
 */
export function isNonNegativeNumber(value: any): boolean {
  return isValidNumber(value) && value >= 0;
}

/**
 * Validate integer
 */
export function isInteger(value: any): boolean {
  return isValidNumber(value) && Number.isInteger(value);
}

/**
 * Validate positive integer
 */
export function isPositiveInteger(value: any): boolean {
  return isInteger(value) && value > 0;
}

/**
 * Validate percentage (0-100)
 */
export function isValidPercentage(value: any): boolean {
  return isNonNegativeNumber(value) && value <= 100;
}

/**
 * Validate price
 */
export function isValidPrice(value: any): boolean {
  return isPositiveNumber(value);
}

/**
 * Validate quantity
 */
export function isValidQuantity(value: any): boolean {
  return isPositiveNumber(value);
}

/**
 * Validate cryptocurrency address (basic validation)
 */
export function isValidCryptoAddress(address: string, type: "btc" | "eth" | "sol" = "eth"): boolean {
  if (!address || typeof address !== "string") return false;

  switch (type) {
    case "btc":
      // Bitcoin addresses: 1, 3, or bc1 prefix
      return /^(1|3|bc1)[a-zA-Z0-9]{25,39}$/.test(address);
    case "eth":
      // Ethereum addresses: 0x prefix, 40 hex characters
      return /^0x[a-fA-F0-9]{40}$/.test(address);
    case "sol":
      // Solana addresses: base58, 32-44 characters
      return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
    default:
      return false;
  }
}

/**
 * Validate transaction hash
 */
export function isValidTxHash(hash: string): boolean {
  return /^[a-fA-F0-9]{64}$/.test(hash);
}

/**
 * Validate date string
 */
export function isValidDateString(dateString: string): boolean {
  return !isNaN(Date.parse(dateString));
}

/**
 * Validate date is in the past
 */
export function isPastDate(date: Date | string): boolean {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj < new Date();
}

/**
 * Validate date is in the future
 */
export function isFutureDate(date: Date | string): boolean {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj > new Date();
}

/**
 * Validate date is within range
 */
export function isDateInRange(
  date: Date | string,
  startDate: Date | string,
  endDate: Date | string
): boolean {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const startObj = typeof startDate === "string" ? new Date(startDate) : startDate;
  const endObj = typeof endDate === "string" ? new Date(endDate) : endDate;
  return dateObj >= startObj && dateObj <= endObj;
}

/**
 * Validate string length
 */
export function isValidLength(
  value: string,
  minLength: number = 0,
  maxLength: number = Infinity
): boolean {
  return value.length >= minLength && value.length <= maxLength;
}

/**
 * Validate password strength
 */
export function isValidPassword(password: string): {
  isValid: boolean;
  strength: "weak" | "medium" | "strong";
  errors: string[];
} {
  const errors: string[] = [];
  let strength: "weak" | "medium" | "strong" = "weak";

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain lowercase letters");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain uppercase letters");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain numbers");
  }

  if (!/[^a-zA-Z0-9]/.test(password)) {
    errors.push("Password must contain special characters");
  }

  // Calculate strength
  const score = errors.length;
  if (score === 0) {
    strength = "strong";
  } else if (score <= 2) {
    strength = "medium";
  }

  return {
    isValid: errors.length === 0,
    strength,
    errors,
  };
}

/**
 * Validate username
 */
export function isValidUsername(username: string): boolean {
  // Alphanumeric, underscores, hyphens, 3-20 characters
  return /^[a-zA-Z0-9_-]{3,20}$/.test(username);
}

/**
 * Validate API key format
 */
export function isValidApiKey(apiKey: string): boolean {
  // Common API key patterns: 32-64 characters, alphanumeric with optional special chars
  return /^[a-zA-Z0-9_-]{32,64}$/.test(apiKey);
}

/**
 * Validate order side
 */
export function isValidOrderSide(side: string): side is "buy" | "sell" {
  return side === "buy" || side === "sell";
}

/**
 * Validate order type
 */
export function isValidOrderType(type: string): boolean {
  const validTypes = ["market", "limit", "stop-limit", "stop-market", "oco"];
  return validTypes.includes(type.toLowerCase());
}

/**
 * Validate order status
 */
export function isValidOrderStatus(status: string): boolean {
  const validStatuses = [
    "open",
    "filled",
    "partially_filled",
    "cancelled",
    "rejected",
    "expired",
  ];
  return validStatuses.includes(status.toLowerCase());
}

/**
 * Validate timeframe
 */
export function isValidTimeframe(timeframe: string): boolean {
  const validTimeframes = ["1m", "5m", "15m", "30m", "1h", "4h", "1d", "1w", "1M"];
  return validTimeframes.includes(timeframe);
}

/**
 * Validate risk level
 */
export function isValidRiskLevel(level: string): level is "low" | "medium" | "high" {
  return level === "low" || level === "medium" || level === "high";
}

/**
 * Validate trade direction
 */
export function isValidTradeDirection(direction: string): direction is "long" | "short" {
  return direction === "long" || direction === "short";
}

/**
 * Validate market condition
 */
export function isValidMarketCondition(condition: string): boolean {
  const validConditions = [
    "trending_up",
    "trending_down",
    "ranging",
    "volatile",
    "low_volatility",
  ];
  return validConditions.includes(condition);
}

/**
 * Validate sentiment
 */
export function isValidSentiment(sentiment: string): boolean {
  const validSentiments = [
    "bullish",
    "bearish",
    "neutral",
    "extreme_bullish",
    "extreme_bearish",
  ];
  return validSentiments.includes(sentiment);
}

/**
 * Validate array
 */
export function isArray(value: any): value is any[] {
  return Array.isArray(value);
}

/**
 * Validate non-empty array
 */
export function isNonEmptyArray(value: any): boolean {
  return isArray(value) && value.length > 0;
}

/**
 * Validate object
 */
export function isObject(value: any): value is Record<string, any> {
  return typeof value === "object" && value !== null && !isArray(value);
}

/**
 * Validate non-empty object
 */
export function isNonEmptyObject(value: any): boolean {
  return isObject(value) && Object.keys(value).length > 0;
}

/**
 * Validate required fields
 */
export function validateRequiredFields(
  data: Record<string, any>,
  requiredFields: string[]
): { isValid: boolean; missingFields: string[] } {
  const missingFields: string[] = [];

  for (const field of requiredFields) {
    if (data[field] === undefined || data[field] === null || data[field] === "") {
      missingFields.push(field);
    }
  }

  return {
    isValid: missingFields.length === 0,
    missingFields,
  };
}

/**
 * Validate trade data
 */
export function validateTradeData(trade: any): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!isValidOrderSide(trade.side)) {
    errors.push("Invalid order side");
  }

  if (!isValidPrice(trade.entryPrice)) {
    errors.push("Invalid entry price");
  }

  if (!isValidQuantity(trade.quantity)) {
    errors.push("Invalid quantity");
  }

  if (trade.stopLoss !== undefined && !isValidPrice(trade.stopLoss)) {
    errors.push("Invalid stop loss");
  }

  if (trade.takeProfit !== undefined && !isValidPrice(trade.takeProfit)) {
    errors.push("Invalid take profit");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate position data
 */
export function validatePositionData(position: any): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!isValidOrderSide(position.side)) {
    errors.push("Invalid order side");
  }

  if (!isValidQuantity(position.quantity)) {
    errors.push("Invalid quantity");
  }

  if (!isValidPrice(position.entryPrice)) {
    errors.push("Invalid entry price");
  }

  if (!isValidPrice(position.currentPrice)) {
    errors.push("Invalid current price");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Sanitize string input
 */
export function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, "") // Remove potential HTML tags
    .trim();
}

/**
 * Sanitize number input
 */
export function sanitizeNumber(input: any): number | null {
  const num = Number(input);
  return isValidNumber(num) ? num : null;
}

/**
 * Validate and sanitize email
 */
export function validateAndSanitizeEmail(email: string): {
  isValid: boolean;
  sanitized: string;
} {
  const sanitized = sanitizeString(email.toLowerCase());
  return {
    isValid: isValidEmail(sanitized),
    sanitized,
  };
}

/**
 * Validate and sanitize URL
 */
export function validateAndSanitizeUrl(url: string): {
  isValid: boolean;
  sanitized: string;
} {
  const sanitized = sanitizeString(url);
  return {
    isValid: isValidUrl(sanitized),
    sanitized,
  };
}
