/**
 * Input Validation Utilities
 * 
 * Comprehensive input validation and sanitization for security
 */

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  sanitized?: any;
}

export interface ValidationRule {
  type: 'required' | 'email' | 'url' | 'number' | 'integer' | 'positive' | 'min' | 'max' | 'length' | 'pattern' | 'custom';
  value?: any;
  message?: string;
}

export interface ValidationSchema {
  [key: string]: ValidationRule[];
}

// Sanitize HTML to prevent XSS
export function sanitizeHtml(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// Sanitize URL
export function sanitizeUrl(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }

  // Remove javascript: and data: protocols
  const sanitized = input
    .replace(/^javascript:/i, '')
    .replace(/^data:/i, '');

  // Ensure URL starts with http:// or https://
  if (sanitized && !sanitized.match(/^https?:\/\//i)) {
    return `https://${sanitized}`;
  }

  return sanitized;
}

// Validate email
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate URL
export function validateUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

// Validate number
export function validateNumber(value: any): boolean {
  return typeof value === 'number' && !isNaN(value);
}

// Validate integer
export function validateInteger(value: any): boolean {
  return Number.isInteger(value);
}

// Validate positive number
export function validatePositive(value: any): boolean {
  return validateNumber(value) && value > 0;
}

// Validate string length
export function validateLength(value: string, min: number, max: number): boolean {
  return value.length >= min && value.length <= max;
}

// Validate against regex pattern
export function validatePattern(value: string, pattern: RegExp): boolean {
  return pattern.test(value);
}

// Sanitize user input
export function sanitizeInput(input: any): any {
  if (typeof input === 'string') {
    return sanitizeHtml(input.trim());
  }

  if (Array.isArray(input)) {
    return input.map(item => sanitizeInput(item));
  }

  if (typeof input === 'object' && input !== null) {
    const sanitized: any = {};
    for (const key in input) {
      if (Object.prototype.hasOwnProperty.call(input, key)) {
        sanitized[key] = sanitizeInput(input[key]);
      }
    }
    return sanitized;
  }

  return input;
}

// Validate a single value against rules
export function validateValue(value: any, rules: ValidationRule[]): ValidationResult {
  const errors: string[] = [];

  for (const rule of rules) {
    switch (rule.type) {
      case 'required':
        if (value === null || value === undefined || value === '') {
          errors.push(rule.message || 'This field is required');
        }
        break;

      case 'email':
        if (value && !validateEmail(value)) {
          errors.push(rule.message || 'Invalid email address');
        }
        break;

      case 'url':
        if (value && !validateUrl(value)) {
          errors.push(rule.message || 'Invalid URL');
        }
        break;

      case 'number':
        if (value !== undefined && value !== null && !validateNumber(value)) {
          errors.push(rule.message || 'Must be a number');
        }
        break;

      case 'integer':
        if (value !== undefined && value !== null && !validateInteger(value)) {
          errors.push(rule.message || 'Must be an integer');
        }
        break;

      case 'positive':
        if (value !== undefined && value !== null && !validatePositive(value)) {
          errors.push(rule.message || 'Must be a positive number');
        }
        break;

      case 'min':
        if (value !== undefined && value !== null && value < rule.value) {
          errors.push(rule.message || `Must be at least ${rule.value}`);
        }
        break;

      case 'max':
        if (value !== undefined && value !== null && value > rule.value) {
          errors.push(rule.message || `Must be at most ${rule.value}`);
        }
        break;

      case 'length':
        if (typeof value === 'string') {
          const min = rule.value.min || 0;
          const max = rule.value.max || Infinity;
          if (!validateLength(value, min, max)) {
            errors.push(rule.message || `Length must be between ${min} and ${max}`);
          }
        }
        break;

      case 'pattern':
        if (value && !validatePattern(value, rule.value)) {
          errors.push(rule.message || 'Invalid format');
        }
        break;

      case 'custom':
        if (rule.value && !rule.value(value)) {
          errors.push(rule.message || 'Validation failed');
        }
        break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// Validate an object against a schema
export function validateSchema(data: any, schema: ValidationSchema): ValidationResult {
  const errors: string[] = [];
  const sanitized: any = {};

  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    const result = validateValue(value, rules);

    if (!result.valid) {
      errors.push(...result.errors.map(e => `${field}: ${e}`));
    }

    sanitized[field] = sanitizeInput(value);
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized,
  };
}

// Common validation schemas
export const commonSchemas = {
  // Trading order validation
  order: {
    symbol: [
      { type: 'required', message: 'Symbol is required' },
      { type: 'pattern', value: /^[A-Z]{2,10}\/[A-Z]{2,10}$/, message: 'Invalid symbol format (e.g., BTC/USD)' },
    ],
    side: [
      { type: 'required', message: 'Side is required' },
      { type: 'custom', value: (v: string) => ['buy', 'sell'].includes(v), message: 'Side must be buy or sell' },
    ],
    type: [
      { type: 'required', message: 'Order type is required' },
      { type: 'custom', value: (v: string) => ['market', 'limit', 'stop', 'stop-limit'].includes(v), message: 'Invalid order type' },
    ],
    quantity: [
      { type: 'required', message: 'Quantity is required' },
      { type: 'number', message: 'Quantity must be a number' },
      { type: 'positive', message: 'Quantity must be positive' },
      { type: 'min', value: 0.0001, message: 'Minimum quantity is 0.0001' },
    ],
    price: [
      { type: 'number', message: 'Price must be a number' },
      { type: 'positive', message: 'Price must be positive' },
    ],
  },

  // API key validation
  apiKey: {
    name: [
      { type: 'required', message: 'Name is required' },
      { type: 'length', value: { min: 1, max: 100 }, message: 'Name must be 1-100 characters' },
    ],
    provider: [
      { type: 'required', message: 'Provider is required' },
      { type: 'custom', value: (v: string) => ['coingecko', 'coinmarketcap', 'whale-alert', 'custom'].includes(v), message: 'Invalid provider' },
    ],
    key: [
      { type: 'required', message: 'API key is required' },
      { type: 'length', value: { min: 8, max: 500 }, message: 'API key must be 8-500 characters' },
    ],
  },

  // User profile validation
  userProfile: {
    email: [
      { type: 'required', message: 'Email is required' },
      { type: 'email', message: 'Invalid email address' },
    ],
    username: [
      { type: 'required', message: 'Username is required' },
      { type: 'length', value: { min: 3, max: 30 }, message: 'Username must be 3-30 characters' },
      { type: 'pattern', value: /^[a-zA-Z0-9_-]+$/, message: 'Username can only contain letters, numbers, underscores, and hyphens' },
    ],
  },

  // Risk settings validation
  riskSettings: {
    maxPositionSize: [
      { type: 'required', message: 'Max position size is required' },
      { type: 'number', message: 'Must be a number' },
      { type: 'positive', message: 'Must be positive' },
    ],
    maxDailyLoss: [
      { type: 'required', message: 'Max daily loss is required' },
      { type: 'number', message: 'Must be a number' },
      { type: 'positive', message: 'Must be positive' },
    ],
    riskPerTrade: [
      { type: 'required', message: 'Risk per trade is required' },
      { type: 'number', message: 'Must be a number' },
      { type: 'min', value: 0, message: 'Must be at least 0' },
      { type: 'max', value: 100, message: 'Must be at most 100' },
    ],
  },
};

// Validate trading symbol
export function validateSymbol(symbol: string): boolean {
  return /^[A-Z]{2,10}\/[A-Z]{2,10}$/.test(symbol);
}

// Validate price
export function validatePrice(price: any): boolean {
  return validateNumber(price) && price > 0;
}

// Validate quantity
export function validateQuantity(quantity: any): boolean {
  return validateNumber(quantity) && quantity > 0 && quantity <= 1000000;
}

// Validate timestamp
export function validateTimestamp(timestamp: any): boolean {
  return validateInteger(timestamp) && timestamp > 0 && timestamp <= Date.now() + 86400000;
}

// Validate cryptocurrency address
export function validateCryptoAddress(address: string, coin: string): boolean {
  const patterns: Record<string, RegExp> = {
    BTC: /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[a-z0-9]{39,59}$/,
    ETH: /^0x[a-fA-F0-9]{40}$/,
    SOL: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
  };

  return patterns[coin]?.test(address) || false;
}

// Validate JSON
export function validateJson(input: string): boolean {
  try {
    JSON.parse(input);
    return true;
  } catch {
    return false;
  }
}

// Sanitize and validate JSON input
export function sanitizeJson(input: string): any {
  if (!validateJson(input)) {
    throw new Error('Invalid JSON');
  }

  const parsed = JSON.parse(input);
  return sanitizeInput(parsed);
}

// Rate limiting helper
export class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  check(identifier: string): boolean {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    let timestamps = this.requests.get(identifier) || [];
    timestamps = timestamps.filter(t => t > windowStart);

    if (timestamps.length >= this.maxRequests) {
      return false;
    }

    timestamps.push(now);
    this.requests.set(identifier, timestamps);

    return true;
  }

  reset(identifier: string): void {
    this.requests.delete(identifier);
  }

  cleanup(): void {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    for (const [key, timestamps] of this.requests.entries()) {
      const filtered = timestamps.filter(t => t > windowStart);
      if (filtered.length === 0) {
        this.requests.delete(key);
      } else {
        this.requests.set(key, filtered);
      }
    }
  }
}

// Create a rate limiter instance
export const createRateLimiter = (maxRequests: number, windowMs: number) => {
  return new RateLimiter(maxRequests, windowMs);
};

// Default rate limiters
export const rateLimiters = {
  api: createRateLimiter(100, 60000), // 100 requests per minute
  order: createRateLimiter(10, 60000), // 10 orders per minute
  login: createRateLimiter(5, 300000), // 5 login attempts per 5 minutes
};
