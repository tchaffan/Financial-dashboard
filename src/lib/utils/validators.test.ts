import { describe, it, expect } from "vitest";
import {
  isValidEmail,
  isValidUrl,
  isValidPhone,
  isValidNumber,
  isPositiveNumber,
  isNonNegativeNumber,
  isInteger,
  isPositiveInteger,
  isValidPercentage,
  isValidPrice,
  isValidQuantity,
  isValidCryptoAddress,
  isValidTxHash,
  isValidDateString,
  isPastDate,
  isFutureDate,
  isDateInRange,
  isValidLength,
  isValidPassword,
  isValidUsername,
  isValidApiKey,
  isValidOrderSide,
  isValidOrderType,
  isValidOrderStatus,
  isValidTimeframe,
  isValidRiskLevel,
  isValidTradeDirection,
  isValidMarketCondition,
  isValidSentiment,
  isArray,
  isNonEmptyArray,
  isObject,
  isNonEmptyObject,
  validateRequiredFields,
  validateTradeData,
  validatePositionData,
  sanitizeString,
  sanitizeNumber,
  validateAndSanitizeEmail,
  validateAndSanitizeUrl,
} from "./validators";

describe("isValidEmail", () => {
  it("should validate correct email", () => {
    expect(isValidEmail("test@example.com")).toBe(true);
  });

  it("should reject invalid email", () => {
    expect(isValidEmail("invalid")).toBe(false);
  });

  it("should reject email without domain", () => {
    expect(isValidEmail("test@")).toBe(false);
  });
});

describe("isValidUrl", () => {
  it("should validate correct URL", () => {
    expect(isValidUrl("https://example.com")).toBe(true);
  });

  it("should validate URL with path", () => {
    expect(isValidUrl("https://example.com/path")).toBe(true);
  });

  it("should reject invalid URL", () => {
    expect(isValidUrl("not-a-url")).toBe(false);
  });
});

describe("isValidPhone", () => {
  it("should validate correct phone number", () => {
    expect(isValidPhone("+1234567890")).toBe(true);
  });

  it("should validate phone with dashes", () => {
    expect(isValidPhone("123-456-7890")).toBe(true);
  });

  it("should reject short phone number", () => {
    expect(isValidPhone("123")).toBe(false);
  });
});

describe("isValidNumber", () => {
  it("should validate number", () => {
    expect(isValidNumber(42)).toBe(true);
  });

  it("should reject NaN", () => {
    expect(isValidNumber(NaN)).toBe(false);
  });

  it("should reject Infinity", () => {
    expect(isValidNumber(Infinity)).toBe(false);
  });

  it("should reject string", () => {
    expect(isValidNumber("42")).toBe(false);
  });
});

describe("isPositiveNumber", () => {
  it("should validate positive number", () => {
    expect(isPositiveNumber(42)).toBe(true);
  });

  it("should reject zero", () => {
    expect(isPositiveNumber(0)).toBe(false);
  });

  it("should reject negative number", () => {
    expect(isPositiveNumber(-5)).toBe(false);
  });
});

describe("isNonNegativeNumber", () => {
  it("should validate positive number", () => {
    expect(isNonNegativeNumber(42)).toBe(true);
  });

  it("should validate zero", () => {
    expect(isNonNegativeNumber(0)).toBe(true);
  });

  it("should reject negative number", () => {
    expect(isNonNegativeNumber(-5)).toBe(false);
  });
});

describe("isInteger", () => {
  it("should validate integer", () => {
    expect(isInteger(42)).toBe(true);
  });

  it("should reject float", () => {
    expect(isInteger(3.14)).toBe(false);
  });
});

describe("isPositiveInteger", () => {
  it("should validate positive integer", () => {
    expect(isPositiveInteger(42)).toBe(true);
  });

  it("should reject zero", () => {
    expect(isPositiveInteger(0)).toBe(false);
  });

  it("should reject negative integer", () => {
    expect(isPositiveInteger(-5)).toBe(false);
  });
});

describe("isValidPercentage", () => {
  it("should validate percentage", () => {
    expect(isValidPercentage(50)).toBe(true);
  });

  it("should validate zero", () => {
    expect(isValidPercentage(0)).toBe(true);
  });

  it("should validate 100", () => {
    expect(isValidPercentage(100)).toBe(true);
  });

  it("should reject negative", () => {
    expect(isValidPercentage(-5)).toBe(false);
  });

  it("should reject over 100", () => {
    expect(isValidPercentage(150)).toBe(false);
  });
});

describe("isValidPrice", () => {
  it("should validate positive price", () => {
    expect(isValidPrice(100)).toBe(true);
  });

  it("should reject zero", () => {
    expect(isValidPrice(0)).toBe(false);
  });

  it("should reject negative", () => {
    expect(isValidPrice(-10)).toBe(false);
  });
});

describe("isValidQuantity", () => {
  it("should validate positive quantity", () => {
    expect(isValidQuantity(10)).toBe(true);
  });

  it("should reject zero", () => {
    expect(isValidQuantity(0)).toBe(false);
  });
});

describe("isValidCryptoAddress", () => {
  it("should validate Ethereum address (lowercase)", () => {
    // Valid Ethereum address: 0x followed by exactly 40 hex characters
    expect(isValidCryptoAddress("0x742d35cc6634c0532925a3b844bc9e7595f0eb12", "eth")).toBe(true);
  });

  it("should reject invalid Ethereum address", () => {
    expect(isValidCryptoAddress("invalid", "eth")).toBe(false);
  });

  it("should validate Bitcoin address", () => {
    expect(isValidCryptoAddress("1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2", "btc")).toBe(true);
  });

  it("should validate Solana address", () => {
    expect(isValidCryptoAddress("VoteXi6gZ3zWu2Lmz79iZ6gYZGVv2NhKzK", "sol")).toBe(true);
  });
});

describe("isValidTxHash", () => {
  it("should validate transaction hash", () => {
    expect(isValidTxHash("a".repeat(64))).toBe(true);
  });

  it("should reject short hash", () => {
    expect(isValidTxHash("abc")).toBe(false);
  });

  it("should reject hash with invalid characters", () => {
    expect(isValidTxHash("g" + "0".repeat(63))).toBe(false);
  });
});

describe("isValidDateString", () => {
  it("should validate ISO date string", () => {
    expect(isValidDateString("2024-01-15")).toBe(true);
  });

  it("should reject invalid string", () => {
    expect(isValidDateString("not-a-date")).toBe(false);
  });
});

describe("isPastDate", () => {
  it("should return true for past date", () => {
    expect(isPastDate("2020-01-01")).toBe(true);
  });

  it("should return false for future date", () => {
    expect(isPastDate("2099-01-01")).toBe(false);
  });
});

describe("isFutureDate", () => {
  it("should return true for future date", () => {
    expect(isFutureDate("2099-01-01")).toBe(true);
  });

  it("should return false for past date", () => {
    expect(isFutureDate("2020-01-01")).toBe(false);
  });
});

describe("isDateInRange", () => {
  it("should return true for date in range", () => {
    expect(isDateInRange("2024-06-15", "2024-01-01", "2024-12-31")).toBe(true);
  });

  it("should return false for date outside range", () => {
    expect(isDateInRange("2025-01-01", "2024-01-01", "2024-12-31")).toBe(false);
  });
});

describe("isValidLength", () => {
  it("should validate correct length", () => {
    expect(isValidLength("hello", 1, 10)).toBe(true);
  });

  it("should reject too short", () => {
    expect(isValidLength("hi", 5, 10)).toBe(false);
  });

  it("should reject too long", () => {
    expect(isValidLength("hello world", 1, 5)).toBe(false);
  });
});

describe("isValidPassword", () => {
  it("should validate strong password", () => {
    const result = isValidPassword("SecureP@ss1");
    expect(result.isValid).toBe(true);
    expect(result.strength).toBe("strong");
  });

  it("should reject weak password", () => {
    const result = isValidPassword("weak");
    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});

describe("isValidUsername", () => {
  it("should validate correct username", () => {
    expect(isValidUsername("john_doe")).toBe(true);
  });

  it("should reject too short", () => {
    expect(isValidUsername("ab")).toBe(false);
  });

  it("should reject special characters", () => {
    expect(isValidUsername("john@doe")).toBe(false);
  });
});

describe("isValidApiKey", () => {
  it("should validate correct API key", () => {
    expect(isValidApiKey("a".repeat(32))).toBe(true);
  });

  it("should reject short API key", () => {
    expect(isValidApiKey("abc")).toBe(false);
  });
});

describe("isValidOrderSide", () => {
  it("should validate buy side", () => {
    expect(isValidOrderSide("buy")).toBe(true);
  });

  it("should validate sell side", () => {
    expect(isValidOrderSide("sell")).toBe(true);
  });

  it("should reject invalid side", () => {
    expect(isValidOrderSide("hold")).toBe(false);
  });
});

describe("isValidOrderType", () => {
  it("should validate order types", () => {
    expect(isValidOrderType("market")).toBe(true);
    expect(isValidOrderType("limit")).toBe(true);
    expect(isValidOrderType("stop-limit")).toBe(true);
  });

  it("should reject invalid order type", () => {
    expect(isValidOrderType("invalid")).toBe(false);
  });
});

describe("isValidOrderStatus", () => {
  it("should validate order statuses", () => {
    expect(isValidOrderStatus("open")).toBe(true);
    expect(isValidOrderStatus("filled")).toBe(true);
    expect(isValidOrderStatus("cancelled")).toBe(true);
  });
});

describe("isValidTimeframe", () => {
  it("should validate timeframes", () => {
    expect(isValidTimeframe("1m")).toBe(true);
    expect(isValidTimeframe("1h")).toBe(true);
    expect(isValidTimeframe("1d")).toBe(true);
    expect(isValidTimeframe("1w")).toBe(true);
  });

  it("should reject invalid timeframe", () => {
    expect(isValidTimeframe("2m")).toBe(false);
  });
});

describe("isValidRiskLevel", () => {
  it("should validate risk levels", () => {
    expect(isValidRiskLevel("low")).toBe(true);
    expect(isValidRiskLevel("medium")).toBe(true);
    expect(isValidRiskLevel("high")).toBe(true);
  });

  it("should reject invalid risk level", () => {
    expect(isValidRiskLevel("extreme")).toBe(false);
  });
});

describe("isValidTradeDirection", () => {
  it("should validate trade directions", () => {
    expect(isValidTradeDirection("long")).toBe(true);
    expect(isValidTradeDirection("short")).toBe(true);
  });

  it("should reject invalid direction", () => {
    expect(isValidTradeDirection("neutral")).toBe(false);
  });
});

describe("isValidMarketCondition", () => {
  it("should validate market conditions", () => {
    expect(isValidMarketCondition("trending_up")).toBe(true);
    expect(isValidMarketCondition("ranging")).toBe(true);
  });
});

describe("isValidSentiment", () => {
  it("should validate sentiments", () => {
    expect(isValidSentiment("bullish")).toBe(true);
    expect(isValidSentiment("bearish")).toBe(true);
    expect(isValidSentiment("neutral")).toBe(true);
  });
});

describe("isArray", () => {
  it("should validate array", () => {
    expect(isArray([1, 2, 3])).toBe(true);
  });

  it("should reject non-array", () => {
    expect(isArray({})).toBe(false);
  });
});

describe("isNonEmptyArray", () => {
  it("should validate non-empty array", () => {
    expect(isNonEmptyArray([1, 2])).toBe(true);
  });

  it("should reject empty array", () => {
    expect(isNonEmptyArray([])).toBe(false);
  });
});

describe("isObject", () => {
  it("should validate object", () => {
    expect(isObject({ key: "value" })).toBe(true);
  });

  it("should reject array", () => {
    expect(isObject([])).toBe(false);
  });

  it("should reject null", () => {
    expect(isObject(null)).toBe(false);
  });
});

describe("isNonEmptyObject", () => {
  it("should validate non-empty object", () => {
    expect(isNonEmptyObject({ key: "value" })).toBe(true);
  });

  it("should reject empty object", () => {
    expect(isNonEmptyObject({})).toBe(false);
  });
});

describe("validateRequiredFields", () => {
  it("should validate all fields present", () => {
    const data = { name: "John", email: "john@example.com" };
    const result = validateRequiredFields(data, ["name", "email"]);
    expect(result.isValid).toBe(true);
    expect(result.missingFields).toEqual([]);
  });

  it("should detect missing fields", () => {
    const data = { name: "John" };
    const result = validateRequiredFields(data, ["name", "email"]);
    expect(result.isValid).toBe(false);
    expect(result.missingFields).toContain("email");
  });
});

describe("validateTradeData", () => {
  it("should validate valid trade data", () => {
    const trade = {
      side: "buy",
      entryPrice: 100,
      quantity: 10,
    };
    const result = validateTradeData(trade);
    expect(result.isValid).toBe(true);
  });

  it("should reject invalid trade data", () => {
    const trade = {
      side: "hold",
      entryPrice: 100,
      quantity: 10,
    };
    const result = validateTradeData(trade);
    expect(result.isValid).toBe(false);
  });
});

describe("validatePositionData", () => {
  it("should validate valid position data", () => {
    const position = {
      side: "buy",
      quantity: 10,
      entryPrice: 100,
      currentPrice: 110,
    };
    const result = validatePositionData(position);
    expect(result.isValid).toBe(true);
  });
});

describe("sanitizeString", () => {
  it("should remove HTML tags", () => {
    expect(sanitizeString("<script>alert('xss')</script>")).toBe("scriptalert('xss')/script");
  });

  it("should trim whitespace", () => {
    expect(sanitizeString("  hello  ")).toBe("hello");
  });
});

describe("sanitizeNumber", () => {
  it("should sanitize valid number", () => {
    expect(sanitizeNumber("42")).toBe(42);
  });

  it("should return null for invalid input", () => {
    expect(sanitizeNumber("abc")).toBe(null);
  });
});

describe("validateAndSanitizeEmail", () => {
  it("should validate and sanitize email", () => {
    const result = validateAndSanitizeEmail(" TEST@Example.COM ");
    expect(result.isValid).toBe(true);
    expect(result.sanitized).toBe("test@example.com");
  });
});

describe("validateAndSanitizeUrl", () => {
  it("should validate and sanitize URL", () => {
    const result = validateAndSanitizeUrl(" https://Example.COM ");
    expect(result.isValid).toBe(true);
  });
});
