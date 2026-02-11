/**
 * Test Utilities
 *
 * Helper functions and utilities for testing components and hooks
 */

import { render, RenderOptions } from '@testing-library/react';
import { ReactElement } from 'react';

// Custom render function with providers
export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { ...options });
}

// Mock data generators
export const mockPriceData = (count: number = 100) => {
  const data = [];
  let price = 50000;
  for (let i = 0; i < count; i++) {
    price += (Math.random() - 0.5) * 1000;
    data.push({
      timestamp: Date.now() - (count - i) * 60000,
      price: Math.max(price, 1000),
      volume: Math.random() * 1000000,
    });
  }
  return data;
};

export const mockOrder = (overrides = {}) => ({
  id: `order-${Date.now()}`,
  symbol: 'BTC/USD',
  side: 'buy',
  type: 'limit',
  price: 50000,
  quantity: 0.1,
  status: 'pending',
  timestamp: Date.now(),
  ...overrides,
});

export const mockPosition = (overrides = {}) => ({
  id: `position-${Date.now()}`,
  symbol: 'BTC/USD',
  side: 'long',
  entryPrice: 50000,
  currentPrice: 51000,
  quantity: 0.1,
  pnl: 100,
  pnlPercent: 0.2,
  timestamp: Date.now(),
  ...overrides,
});

export const mockTrade = (overrides = {}) => ({
  id: `trade-${Date.now()}`,
  symbol: 'BTC/USD',
  side: 'buy',
  price: 50000,
  quantity: 0.1,
  timestamp: Date.now(),
  ...overrides,
});

export const mockRiskMetrics = (overrides = {}) => ({
  totalExposure: 100000,
  maxDrawdown: 0.15,
  var95: 5000,
  var99: 10000,
  sharpeRatio: 1.5,
  sortinoRatio: 2.0,
  ...overrides,
});

export const mockAlert = (overrides = {}) => ({
  id: `alert-${Date.now()}`,
  type: 'price',
  symbol: 'BTC/USD',
  condition: 'above',
  value: 55000,
  triggered: false,
  timestamp: Date.now(),
  ...overrides,
});

// Wait for async operations
export const waitFor = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock WebSocket
export class MockWebSocket {
  readyState = 0;
  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;

  constructor(public url: string) {
    setTimeout(() => {
      this.readyState = 1;
      this.onopen?.(new Event('open'));
    }, 100);
  }

  send(data: string) {
    // Mock send
  }

  close() {
    this.readyState = 3;
    this.onclose?.(new CloseEvent('close'));
  }

  // Helper to simulate incoming messages
  simulateMessage(data: any) {
    this.onmessage?.(new MessageEvent('message', { data: JSON.stringify(data) }));
  }

  simulateError() {
    this.onerror?.(new Event('error'));
  }
}

// Mock localStorage
export const mockLocalStorage = () => {
  const store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach(key => delete store[key]);
    },
    get length() {
      return Object.keys(store).length;
    },
    key: (index: number) => Object.keys(store)[index] || null,
  };
};

// Test helpers
export const expectElementToExist = (element: HTMLElement | null) => {
  if (!element) {
    throw new Error('Element does not exist');
  }
};

export const expectElementToHaveText = (element: HTMLElement | null, text: string) => {
  expectElementToExist(element);
  if (!element?.textContent?.includes(text)) {
    throw new Error(`Element does not contain text: ${text}`);
  }
};

export const expectElementToHaveClass = (element: HTMLElement | null, className: string) => {
  expectElementToExist(element);
  if (!element?.classList.contains(className)) {
    throw new Error(`Element does not have class: ${className}`);
  }
};

// Mock API responses
export const mockApiResponse = (data: any, delay = 100) => {
  return new Promise(resolve => {
    setTimeout(() => resolve(data), delay);
  });
};

export const mockApiError = (message: string, status = 500) => {
  return new Promise((_, reject) => {
    setTimeout(() => reject({ message, status }), 100);
  });
};

// Format helpers for tests
export const formatCurrency = (value: number) => {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const formatPercent = (value: number) => {
  return `${(value * 100).toFixed(2)}%`;
};

export const formatDateTime = (timestamp: number) => {
  return new Date(timestamp).toISOString();
};
