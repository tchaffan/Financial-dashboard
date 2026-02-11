/**
 * Performance Monitoring Utilities
 * 
 * Tools for monitoring and tracking application performance
 */

import React from 'react';

export interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface WebVitals {
  FCP?: number; // First Contentful Paint
  LCP?: number; // Largest Contentful Paint
  FID?: number; // First Input Delay
  CLS?: number; // Cumulative Layout Shift
  TTFB?: number; // Time to First Byte
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private webVitals: WebVitals = {};
  private observers: PerformanceObserver[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      this.initWebVitals();
    }
  }

  // Initialize Web Vitals monitoring
  private initWebVitals() {
    // First Contentful Paint
    this.observePerformanceEntry('paint', (entries) => {
      entries.getEntries().forEach((entry) => {
        if (entry.name === 'first-contentful-paint') {
          this.webVitals.FCP = entry.startTime;
          this.recordMetric('FCP', entry.startTime);
        }
      });
    });

    // Largest Contentful Paint
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1] as any;
          this.webVitals.LCP = lastEntry.startTime;
          this.recordMetric('LCP', lastEntry.startTime);
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.push(lcpObserver);
      } catch (e) {
        console.warn('LCP observer not supported');
      }
    }

    // First Input Delay
    if ('PerformanceObserver' in window) {
      try {
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            this.webVitals.FID = entry.processingStart - entry.startTime;
            this.recordMetric('FID', this.webVitals.FID!);
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
        this.observers.push(fidObserver);
      } catch (e) {
        console.warn('FID observer not supported');
      }
    }

    // Cumulative Layout Shift
    if ('PerformanceObserver' in window) {
      try {
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          });
          this.webVitals.CLS = clsValue;
          this.recordMetric('CLS', clsValue);
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.push(clsObserver);
      } catch (e) {
        console.warn('CLS observer not supported');
      }
    }

    // Time to First Byte
    if (performance.timing) {
      const ttfb = performance.timing.responseStart - performance.timing.navigationStart;
      this.webVitals.TTFB = ttfb;
      this.recordMetric('TTFB', ttfb);
    }
  }

  // Generic performance entry observer
  private observePerformanceEntry(
    type: string,
    callback: (entries: PerformanceObserverEntryList) => void
  ) {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver(callback);
        observer.observe({ entryTypes: [type] });
        this.observers.push(observer);
      } catch (e) {
        console.warn(`${type} observer not supported`);
      }
    }
  }

  // Record a custom metric
  recordMetric(name: string, value: number, metadata?: Record<string, any>) {
    const metric: PerformanceMetric = {
      name,
      value,
      timestamp: Date.now(),
      metadata,
    };
    this.metrics.push(metric);
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${name}: ${value.toFixed(2)}ms`, metadata || '');
    }
  }

  // Measure a function's execution time
  async measureFunction<T>(
    name: string,
    fn: () => Promise<T> | T,
    metadata?: Record<string, any>
  ): Promise<T> {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      this.recordMetric(name, duration, metadata);
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.recordMetric(`${name}_error`, duration, { ...metadata, error });
      throw error;
    }
  }

  // Start a timer
  startTimer(name: string): () => void {
    const start = performance.now();
    return () => {
      const duration = performance.now() - start;
      this.recordMetric(name, duration);
    };
  }

  // Get all metrics
  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  // Get metrics by name
  getMetricsByName(name: string): PerformanceMetric[] {
    return this.metrics.filter(m => m.name === name);
  }

  // Get Web Vitals
  getWebVitals(): WebVitals {
    return { ...this.webVitals };
  }

  // Get average metric value
  getAverageMetric(name: string): number {
    const metrics = this.getMetricsByName(name);
    if (metrics.length === 0) return 0;
    const sum = metrics.reduce((acc, m) => acc + m.value, 0);
    return sum / metrics.length;
  }

  // Get metric statistics
  getMetricStats(name: string): {
    min: number;
    max: number;
    avg: number;
    count: number;
  } {
    const metrics = this.getMetricsByName(name);
    if (metrics.length === 0) {
      return { min: 0, max: 0, avg: 0, count: 0 };
    }
    
    const values = metrics.map(m => m.value);
    return {
      min: Math.min(...values),
      max: Math.max(...values),
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      count: values.length,
    };
  }

  // Clear metrics
  clearMetrics() {
    this.metrics = [];
  }

  // Export metrics as JSON
  exportMetrics(): string {
    return JSON.stringify({
      metrics: this.metrics,
      webVitals: this.webVitals,
      timestamp: Date.now(),
    }, null, 2);
  }

  // Disconnect all observers
  disconnect() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// Singleton instance
let monitorInstance: PerformanceMonitor | null = null;

export function getPerformanceMonitor(): PerformanceMonitor {
  if (!monitorInstance) {
    monitorInstance = new PerformanceMonitor();
  }
  return monitorInstance;
}

// React hook for performance monitoring
export function usePerformanceMonitor() {
  const monitor = getPerformanceMonitor();
  
  return {
    recordMetric: monitor.recordMetric.bind(monitor),
    measureFunction: monitor.measureFunction.bind(monitor),
    startTimer: monitor.startTimer.bind(monitor),
    getMetrics: monitor.getMetrics.bind(monitor),
    getWebVitals: monitor.getWebVitals.bind(monitor),
    getAverageMetric: monitor.getAverageMetric.bind(monitor),
    getMetricStats: monitor.getMetricStats.bind(monitor),
    clearMetrics: monitor.clearMetrics.bind(monitor),
    exportMetrics: monitor.exportMetrics.bind(monitor),
  };
}

// Higher-order component for measuring render time
export function withPerformanceMonitoring<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName: string
) {
  return function PerformanceMonitoredComponent(props: P) {
    const monitor = getPerformanceMonitor();
    
    React.useEffect(() => {
      const endTimer = monitor.startTimer(`${componentName}_render`);
      return () => {
        endTimer();
      };
    });
    
    return <WrappedComponent {...props} />;
  };
}

// API response time monitoring
export async function monitorApiCall<T>(
  name: string,
  apiCall: () => Promise<T>
): Promise<T> {
  const monitor = getPerformanceMonitor();
  return monitor.measureFunction(`api_${name}`, apiCall);
}

// Memory usage monitoring (if available)
export function getMemoryUsage(): {
  usedJSHeapSize?: number;
  totalJSHeapSize?: number;
  jsHeapSizeLimit?: number;
} | null {
  if (typeof (performance as any).memory !== 'undefined') {
    const memory = (performance as any).memory;
    return {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
    };
  }
  return null;
}

// Network timing monitoring
export function getNetworkTiming(): {
  dns?: number;
  tcp?: number;
  ttfb?: number;
  download?: number;
  total?: number;
} | null {
  if (performance.timing) {
    const timing = performance.timing;
    return {
      dns: timing.domainLookupEnd - timing.domainLookupStart,
      tcp: timing.connectEnd - timing.connectStart,
      ttfb: timing.responseStart - timing.navigationStart,
      download: timing.responseEnd - timing.responseStart,
      total: timing.loadEventEnd - timing.navigationStart,
    };
  }
  return null;
}

// Resource timing monitoring
export function getResourceTiming(): PerformanceResourceTiming[] {
  if (typeof performance !== 'undefined') {
    return performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  }
  return [];
}

// Long task monitoring
export function observeLongTasks(callback: (entries: PerformanceObserverEntryList) => void) {
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver(callback);
      observer.observe({ entryTypes: ['longtask'] });
      return observer;
    } catch (e) {
      console.warn('Long task observer not supported');
    }
  }
  return null;
}

// Frame rate monitoring
export class FrameRateMonitor {
  private frames: number[] = [];
  private lastTime: number = performance.now();
  private rafId: number | null = null;

  start() {
    this.frames = [];
    this.lastTime = performance.now();
    this.measureFrame();
  }

  private measureFrame() {
    const now = performance.now();
    const delta = now - this.lastTime;
    this.lastTime = now;
    
    const fps = 1000 / delta;
    this.frames.push(fps);
    
    // Keep only last 60 frames
    if (this.frames.length > 60) {
      this.frames.shift();
    }
    
    this.rafId = requestAnimationFrame(() => this.measureFrame());
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  getAverageFPS(): number {
    if (this.frames.length === 0) return 0;
    return this.frames.reduce((a, b) => a + b, 0) / this.frames.length;
  }

  getCurrentFPS(): number {
    return this.frames[this.frames.length - 1] || 0;
  }

  getMinFPS(): number {
    if (this.frames.length === 0) return 0;
    return Math.min(...this.frames);
  }

  getMaxFPS(): number {
    if (this.frames.length === 0) return 0;
    return Math.max(...this.frames);
  }
}
