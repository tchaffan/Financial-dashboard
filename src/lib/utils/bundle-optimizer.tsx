/**
 * Bundle Size Optimization Utilities
 *
 * Tools and utilities for optimizing bundle size and performance
 */

import React from 'react';
import dynamic from 'next/dynamic';

// Default loading component
const DefaultLoading = () => <div className="animate-pulse bg-gray-700 rounded" />;

// Dynamic import helper for code splitting
export function createDynamicComponent<T extends React.ComponentType<any>>(
  importFn: () => Promise<any>,
  options?: {
    loading?: () => React.ReactNode;
    ssr?: boolean;
  }
) {
  return dynamic(async () => {
    const mod = await importFn();
    // Handle both default and named exports
    return 'default' in mod ? mod : { default: mod };
  }, {
    loading: options?.loading || DefaultLoading,
    ssr: options?.ssr ?? true,
  });
}

// Lazy load heavy components
export const LazyChart = createDynamicComponent(
  () => import('@/components/technical-analysis/MultiTimeframeOverlays')
);

export const LazyDrawingTools = createDynamicComponent(
  () => import('@/components/technical-analysis/DrawingToolsToolbar')
);

export const LazyCustomIndicators = createDynamicComponent(
  () => import('@/components/technical-analysis/CustomIndicatorsBuilder')
);

export const LazyOrderBook = createDynamicComponent(
  () => import('@/components/risk-management/OrderBookDisplay')
);

export const LazyTradeJournal = createDynamicComponent(
  () => import('@/components/performance-analytics/TradeJournal')
);

export const LazyPerformanceReports = createDynamicComponent(
  () => import('@/components/performance-analytics/PerformanceReports')
);

// Preload critical resources
export function preloadCriticalResources() {
  if (typeof window !== 'undefined') {
    // Preload fonts
    const fonts = [
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    ];
    fonts.forEach(font => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = font;
      document.head.appendChild(link);
    });
  }
}

// Image optimization utilities
export function getOptimizedImageUrl(
  url: string,
  options: {
    width?: number;
    height?: number;
    quality?: number;
    format?: 'webp' | 'avif' | 'jpeg' | 'png';
  } = {}
): string {
  const { width = 800, height = 600, quality = 80, format = 'webp' } = options;
  
  // If using Next.js Image component, this would be handled automatically
  // This is a fallback for external images
  if (url.includes('unsplash.com') || url.includes('images.unsplash.com')) {
    const params = new URLSearchParams({
      w: width.toString(),
      h: height.toString(),
      q: quality.toString(),
      fm: format,
      auto: 'format',
    });
    return `${url}?${params.toString()}`;
  }
  
  return url;
}

// Debounce utility for performance
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

// Throttle utility for performance
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// RequestAnimationFrame throttle for smooth animations
export function rafThrottle<T extends (...args: any[]) => any>(
  func: T
): (...args: Parameters<T>) => void {
  let rafId: number | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
    rafId = requestAnimationFrame(() => {
      func(...args);
      rafId = null;
    });
  };
}

// Memoization utility
export function memoize<T extends (...args: any[]) => any>(
  func: T,
  keyGenerator?: (...args: Parameters<T>) => string
): T {
  const cache = new Map<string, ReturnType<T>>();
  
  return ((...args: Parameters<T>) => {
    const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    
    const result = func(...args);
    cache.set(key, result);
    return result;
  }) as T;
}

// Clear memoization cache
export function clearMemoizationCache() {
  // This would clear all memoization caches
  // In a real implementation, you'd track all memoized functions
}

// Virtual scroll helper for large lists
export function getVisibleRange(
  scrollTop: number,
  containerHeight: number,
  itemHeight: number,
  totalItems: number
): { start: number; end: number } {
  const start = Math.floor(scrollTop / itemHeight);
  const visibleCount = Math.ceil(containerHeight / itemHeight);
  const end = Math.min(start + visibleCount + 1, totalItems);
  
  return { start: Math.max(0, start - 5), end }; // Add buffer
}

// Intersection Observer helper for lazy loading
export function createIntersectionObserver(
  callback: IntersectionObserverCallback,
  options?: IntersectionObserverInit
): IntersectionObserver {
  return new IntersectionObserver(callback, {
    rootMargin: '50px',
    threshold: 0.1,
    ...options,
  });
}

// Web Worker helper for offloading heavy computations
export function createWebWorker<T extends any[], R>(
  workerFn: (data: T) => R
): Worker {
  const blob = new Blob([`(${workerFn.toString()})()`], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  return new Worker(url);
}

// Bundle size monitoring
export function logBundleSize() {
  if (typeof window !== 'undefined' && 'performance' in window) {
    const perfData = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const jsFiles = perfData.filter(entry => entry.name.endsWith('.js'));
    
    const totalSize = jsFiles.reduce((sum, file) => sum + file.transferSize, 0);
    const largestFile = jsFiles.reduce((max, file) => 
      file.transferSize > max.transferSize ? file : max
    , jsFiles[0]);
    
    console.group('Bundle Size Analysis');
    console.log(`Total JS size: ${(totalSize / 1024).toFixed(2)} KB`);
    console.log(`Number of JS files: ${jsFiles.length}`);
    console.log(`Largest file: ${largestFile?.name} (${(largestFile?.transferSize / 1024).toFixed(2)} KB)`);
    console.groupEnd();
  }
}

// Critical CSS extraction helper
export function extractCriticalCSS() {
  // This would be used with a build tool like Critters
  // For now, it's a placeholder
  return '';
}

// Tree-shaking hints
export const treeShakeable = {
  // Export functions that can be tree-shaken
  formatCurrency: (value: number) => 
    value.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
  
  formatPercent: (value: number) => 
    `${(value * 100).toFixed(2)}%`,
  
  formatNumber: (value: number, decimals = 2) => 
    value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
};

// Code splitting route helper
export function createRouteComponent<T extends React.ComponentType<any>>(
  component: T
) {
  return component;
}

// Asset preloading
export function preloadAsset(url: string, type: 'image' | 'script' | 'style' | 'font') {
  if (typeof document === 'undefined') return;
  
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = url;
  
  switch (type) {
    case 'image':
      link.as = 'image';
      break;
    case 'script':
      link.as = 'script';
      break;
    case 'style':
      link.as = 'style';
      break;
    case 'font':
      link.as = 'font';
      link.crossOrigin = 'anonymous';
      break;
  }
  
  document.head.appendChild(link);
}

// Performance marks
export function markPerformance(name: string) {
  if (typeof performance !== 'undefined') {
    performance.mark(name);
  }
}

export function measurePerformance(name: string, startMark: string, endMark: string) {
  if (typeof performance !== 'undefined') {
    performance.measure(name, startMark, endMark);
    const measure = performance.getEntriesByName(name)[0];
    console.log(`${name}: ${measure.duration.toFixed(2)}ms`);
  }
}
