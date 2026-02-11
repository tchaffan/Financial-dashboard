/**
 * XSS and CSRF Protection Utilities
 * 
 * Security utilities to prevent Cross-Site Scripting (XSS) and
 * Cross-Site Request Forgery (CSRF) attacks
 */

// Content Security Policy configuration
export interface CSPConfig {
  'default-src'?: string[];
  'script-src'?: string[];
  'style-src'?: string[];
  'img-src'?: string[];
  'font-src'?: string[];
  'connect-src'?: string[];
  'media-src'?: string[];
  'object-src'?: string[];
  'frame-src'?: string[];
  'frame-ancestors'?: string[];
  'form-action'?: string[];
  'base-uri'?: string[];
  'manifest-src'?: string[];
  'worker-src'?: string[];
}

// Generate CSP header
export function generateCSPHeader(config: CSPConfig): string {
  const directives: string[] = [];

  for (const [directive, sources] of Object.entries(config)) {
    if (sources && sources.length > 0) {
      directives.push(`${directive} ${sources.join(' ')}`);
    }
  }

  return directives.join('; ');
}

// Default CSP configuration
export const defaultCSPConfig: CSPConfig = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'https:'],
  'font-src': ["'self'", 'data:'],
  'connect-src': ["'self'", 'https://api.coingecko.com', 'https://api.coinmarketcap.com'],
  'media-src': ["'self'"],
  'object-src': ["'none'"],
  'frame-src': ["'none'"],
  'frame-ancestors': ["'none'"],
  'form-action': ["'self'"],
  'base-uri': ["'self'"],
  'manifest-src': ["'self'"],
};

// Strict CSP configuration (more secure)
export const strictCSPConfig: CSPConfig = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  'style-src': ["'self'"],
  'img-src': ["'self'", 'data:'],
  'font-src': ["'self'"],
  'connect-src': ["'self'"],
  'media-src': ["'self'"],
  'object-src': ["'none'"],
  'frame-src': ["'none'"],
  'frame-ancestors': ["'none'"],
  'form-action': ["'self'"],
  'base-uri': ["'self'"],
  'manifest-src': ["'self'"],
};

// CSRF Token Management
class CSRFTokenManager {
  private token: string | null = null;
  private tokenName = 'csrf-token';

  // Generate a random CSRF token
  private generateToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  // Get or create CSRF token
  getToken(): string {
    if (!this.token) {
      this.token = this.generateToken();
      this.storeToken();
    }
    return this.token;
  }

  // Store token in cookie
  private storeToken() {
    if (typeof document !== 'undefined') {
      document.cookie = `${this.tokenName}=${this.token}; path=/; secure; samesite=strict; max-age=3600`;
    }
  }

  // Load token from cookie
  private loadToken(): string | null {
    if (typeof document !== 'undefined') {
      const match = document.cookie.match(new RegExp(`(^| )${this.tokenName}=([^;]+)`));
      return match ? match[2] : null;
    }
    return null;
  }

  // Validate CSRF token
  validateToken(token: string): boolean {
    const storedToken = this.loadToken();
    return storedToken === token;
  }

  // Refresh token
  refreshToken(): string {
    this.token = this.generateToken();
    this.storeToken();
    return this.token;
  }

  // Clear token
  clearToken() {
    this.token = null;
    if (typeof document !== 'undefined') {
      document.cookie = `${this.tokenName}=; path=/; secure; samesite=strict; max-age=0`;
    }
  }
}

// Singleton instance
let csrfManager: CSRFTokenManager | null = null;

export function getCSRFManager(): CSRFTokenManager {
  if (!csrfManager) {
    csrfManager = new CSRFTokenManager();
  }
  return csrfManager;
}

// Add CSRF token to fetch requests
export function fetchWithCSRF(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const csrfManager = getCSRFManager();
  const token = csrfManager.getToken();

  const headers = new Headers(init?.headers);
  headers.append('X-CSRF-Token', token);

  return fetch(input, {
    ...init,
    headers,
  });
}

// XSS Protection utilities

// Escape HTML entities
export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#039;');
}

// Escape JavaScript string
export function escapeJs(unsafe: string): string {
  return unsafe
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
    .replace(/\f/g, '\\f')
    .replace(/\v/g, '\\v')
    .replace(/\0/g, '\\0');
}

// Escape CSS
export function escapeCss(unsafe: string): string {
  return unsafe
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
    .replace(/\f/g, '\\f')
    .replace(/\v/g, '\\v');
}

// Escape URL parameter
export function escapeUrlParam(unsafe: string): string {
  return encodeURIComponent(unsafe);
}

// Sanitize HTML (remove dangerous tags and attributes)
export function sanitizeHtmlContent(html: string): string {
  // Remove script tags
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove iframe tags
  sanitized = sanitized.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
  
  // Remove object tags
  sanitized = sanitized.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '');
  
  // Remove embed tags
  sanitized = sanitized.replace(/<embed\b[^>]*>/gi, '');
  
  // Remove on* event handlers
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '');
  
  // Remove javascript: protocol
  sanitized = sanitized.replace(/javascript:/gi, '');
  
  // Remove data: protocol (except for images)
  sanitized = sanitized.replace(/data:(?!image\/)/gi, '');
  
  return sanitized;
}

// Validate and sanitize URL
export function sanitizeAndValidateUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }
    
    // Remove javascript: and data: from any part of the URL
    const sanitized = url
      .replace(/javascript:/gi, '')
      .replace(/data:(?!image\/)/gi, '');
    
    return sanitized;
  } catch {
    return null;
  }
}

// Set security headers (for server-side)
export function getSecurityHeaders(): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Content-Security-Policy': generateCSPHeader(defaultCSPConfig),
  };
}

// Validate origin for CORS
export function validateOrigin(origin: string, allowedOrigins: string[]): boolean {
  return allowedOrigins.some(allowed => {
    if (allowed === '*') return true;
    if (allowed === origin) return true;
    
    // Support wildcard subdomains
    if (allowed.startsWith('*.')) {
      const domain = allowed.slice(2);
      return origin.endsWith(domain);
    }
    
    return false;
  });
}

// Generate nonce for CSP
export function generateNonce(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// React hook for CSRF protection
export function useCSRFProtection() {
  const csrfManager = getCSRFManager();
  const [token, setToken] = React.useState<string>('');

  React.useEffect(() => {
    setToken(csrfManager.getToken());
  }, [csrfManager]);

  return {
    token,
    validateToken: csrfManager.validateToken.bind(csrfManager),
    refreshToken: csrfManager.refreshToken.bind(csrfManager),
    fetchWithCSRF,
  };
}

// React hook for XSS protection
export function useXSSProtection() {
  return {
    escapeHtml,
    escapeJs,
    escapeCss,
    escapeUrlParam,
    sanitizeHtmlContent,
    sanitizeAndValidateUrl,
  };
}

// Security middleware for API routes
export function securityMiddleware(
  request: Request,
  allowedOrigins: string[] = ['*']
): { allowed: boolean; error?: string } {
  // Check origin
  const origin = request.headers.get('origin');
  if (origin && !validateOrigin(origin, allowedOrigins)) {
    return { allowed: false, error: 'Invalid origin' };
  }

  // Check CSRF token for state-changing requests
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)) {
    const csrfToken = request.headers.get('X-CSRF-Token');
    const csrfManager = getCSRFManager();
    
    if (!csrfToken || !csrfManager.validateToken(csrfToken)) {
      return { allowed: false, error: 'Invalid CSRF token' };
    }
  }

  return { allowed: true };
}

// Import React for hooks
import React from 'react';
