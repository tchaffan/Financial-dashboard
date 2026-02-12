/**
 * Feature Flags System
 * 
 * A flexible feature flag system for enabling/disabling features
 */

import React, { useState, useEffect, useRef } from 'react';

export interface FeatureFlag {
  key: string;
  enabled: boolean;
  description: string;
  category?: string;
  conditions?: FeatureFlagCondition[];
}

export interface FeatureFlagCondition {
  type: 'user' | 'environment' | 'percentage' | 'date' | 'custom';
  value: any;
}

export interface FeatureFlagContext {
  userId?: string;
  environment?: 'development' | 'staging' | 'production';
  customData?: Record<string, any>;
}

class FeatureFlagManager {
  private flags: Map<string, FeatureFlag> = new Map();
  private context: FeatureFlagContext = {};

  constructor() {
    this.loadDefaultFlags();
  }

  // Load default feature flags
  private loadDefaultFlags() {
    const defaultFlags: FeatureFlag[] = [
      // Trading Features
      {
        key: 'trading.one-click-orders',
        enabled: true,
        description: 'Enable one-click order execution',
        category: 'Trading',
      },
      {
        key: 'trading.order-templates',
        enabled: true,
        description: 'Enable order templates',
        category: 'Trading',
      },
      {
        key: 'trading.advanced-order-types',
        enabled: true,
        description: 'Enable advanced order types (OCO, trailing stop)',
        category: 'Trading',
      },

      // Technical Analysis
      {
        key: 'technical.drawing-tools',
        enabled: true,
        description: 'Enable drawing tools toolbar',
        category: 'Technical Analysis',
      },
      {
        key: 'technical.custom-indicators',
        enabled: true,
        description: 'Enable custom indicator builder',
        category: 'Technical Analysis',
      },
      {
        key: 'technical.backtesting',
        enabled: true,
        description: 'Enable indicator backtesting',
        category: 'Technical Analysis',
      },
      {
        key: 'technical.multi-timeframe',
        enabled: true,
        description: 'Enable multi-timeframe overlays',
        category: 'Technical Analysis',
      },

      // Market Intelligence
      {
        key: 'intelligence.real-time-streaming',
        enabled: true,
        description: 'Enable real-time price streaming',
        category: 'Market Intelligence',
      },
      {
        key: 'intelligence.economic-calendar',
        enabled: true,
        description: 'Enable economic calendar',
        category: 'Market Intelligence',
      },
      {
        key: 'intelligence.sentiment-analysis',
        enabled: true,
        description: 'Enable sentiment analysis',
        category: 'Market Intelligence',
      },
      {
        key: 'intelligence.news-aggregation',
        enabled: true,
        description: 'Enable news aggregation',
        category: 'Market Intelligence',
      },

      // Risk Management
      {
        key: 'risk.var-calculations',
        enabled: true,
        description: 'Enable Value at Risk calculations',
        category: 'Risk Management',
      },
      {
        key: 'risk.concentration-analysis',
        enabled: true,
        description: 'Enable concentration analysis',
        category: 'Risk Management',
      },
      {
        key: 'risk.auto-alerts',
        enabled: true,
        description: 'Enable automatic risk alerts',
        category: 'Risk Management',
      },

      // Performance Analytics
      {
        key: 'analytics.strategy-scoring',
        enabled: true,
        description: 'Enable strategy adherence scoring',
        category: 'Performance Analytics',
      },
      {
        key: 'analytics.factor-exposure',
        enabled: true,
        description: 'Enable factor exposure tracking',
        category: 'Performance Analytics',
      },
      {
        key: 'analytics.trade-reviews',
        enabled: true,
        description: 'Enable post-trade review workflow',
        category: 'Performance Analytics',
      },

      // UI/UX
      {
        key: 'ui.dark-mode',
        enabled: true,
        description: 'Enable dark mode',
        category: 'UI/UX',
      },
      {
        key: 'ui.keyboard-shortcuts',
        enabled: true,
        description: 'Enable keyboard shortcuts',
        category: 'UI/UX',
      },
      {
        key: 'ui.performance-monitoring',
        enabled: false,
        description: 'Enable performance monitoring (dev only)',
        category: 'UI/UX',
      },

      // API
      {
        key: 'api.real-data',
        enabled: false,
        description: 'Use real API data instead of mock data',
        category: 'API',
      },
      {
        key: 'api.websocket',
        enabled: true,
        description: 'Enable WebSocket connections',
        category: 'API',
      },

      // Experimental
      {
        key: 'experimental.ai-insights',
        enabled: false,
        description: 'Enable AI-powered market insights',
        category: 'Experimental',
      },
      {
        key: 'experimental.social-trading',
        enabled: false,
        description: 'Enable social trading features',
        category: 'Experimental',
      },
    ];

    defaultFlags.forEach(flag => {
      this.flags.set(flag.key, flag);
    });
  }

  // Set context for feature flag evaluation
  setContext(context: FeatureFlagContext) {
    this.context = { ...this.context, ...context };
  }

  // Check if a feature flag is enabled
  isEnabled(key: string): boolean {
    const flag = this.flags.get(key);
    if (!flag) {
      console.warn(`Feature flag "${key}" not found`);
      return false;
    }

    // Check conditions
    if (flag.conditions && flag.conditions.length > 0) {
      return this.evaluateConditions(flag.conditions);
    }

    return flag.enabled;
  }

  // Evaluate feature flag conditions
  private evaluateConditions(conditions: FeatureFlagCondition[]): boolean {
    return conditions.every(condition => {
      switch (condition.type) {
        case 'environment':
          return this.context.environment === condition.value;
        
        case 'user':
          return this.context.userId === condition.value;
        
        case 'percentage':
          const hash = this.hashString(this.context.userId || 'default');
          return (hash % 100) < condition.value;
        
        case 'date':
          const now = new Date();
          const startDate = new Date(condition.value.start);
          const endDate = new Date(condition.value.end);
          return now >= startDate && now <= endDate;
        
        case 'custom':
          return condition.value(this.context);
        
        default:
          return true;
      }
    });
  }

  // Simple string hash for percentage-based rollouts
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  // Enable a feature flag
  enable(key: string) {
    const flag = this.flags.get(key);
    if (flag) {
      flag.enabled = true;
      this.saveToStorage();
    }
  }

  // Disable a feature flag
  disable(key: string) {
    const flag = this.flags.get(key);
    if (flag) {
      flag.enabled = false;
      this.saveToStorage();
    }
  }

  // Toggle a feature flag
  toggle(key: string) {
    const flag = this.flags.get(key);
    if (flag) {
      flag.enabled = !flag.enabled;
      this.saveToStorage();
    }
  }

  // Get all feature flags
  getAllFlags(): FeatureFlag[] {
    return Array.from(this.flags.values());
  }

  // Get flags by category
  getFlagsByCategory(category: string): FeatureFlag[] {
    return Array.from(this.flags.values()).filter(
      flag => flag.category === category
    );
  }

  // Get enabled flags
  getEnabledFlags(): FeatureFlag[] {
    return Array.from(this.flags.values()).filter(flag => 
      this.isEnabled(flag.key)
    );
  }

  // Get disabled flags
  getDisabledFlags(): FeatureFlag[] {
    return Array.from(this.flags.values()).filter(flag => 
      !this.isEnabled(flag.key)
    );
  }

  // Add a new feature flag
  addFlag(flag: FeatureFlag) {
    this.flags.set(flag.key, flag);
    this.saveToStorage();
  }

  // Remove a feature flag
  removeFlag(key: string) {
    this.flags.delete(key);
    this.saveToStorage();
  }

  // Save flags to localStorage
  private saveToStorage() {
    if (typeof window !== 'undefined') {
      const flags = Array.from(this.flags.entries());
      localStorage.setItem('feature-flags', JSON.stringify(flags));
    }
  }

  // Load flags from localStorage
  public loadFromStorage() {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('feature-flags');
      if (stored) {
        try {
          const flags = JSON.parse(stored) as [string, FeatureFlag][];
          flags.forEach(([key, flag]) => {
            this.flags.set(key, flag);
          });
        } catch (e) {
          console.error('Failed to load feature flags from storage', e);
        }
      }
    }
  }

  // Reset to default flags
  resetToDefaults() {
    this.flags.clear();
    this.loadDefaultFlags();
    this.saveToStorage();
  }

  // Export flags as JSON
  exportFlags(): string {
    return JSON.stringify(Array.from(this.flags.entries()), null, 2);
  }

  // Import flags from JSON
  importFlags(json: string) {
    try {
      const flags = JSON.parse(json) as [string, FeatureFlag][];
      this.flags.clear();
      flags.forEach(([key, flag]) => {
        this.flags.set(key, flag);
      });
      this.saveToStorage();
    } catch (e) {
      console.error('Failed to import feature flags', e);
      throw new Error('Invalid feature flags JSON');
    }
  }
}

// Singleton instance
let featureFlagManager: FeatureFlagManager | null = null;

export function getFeatureFlagManager(): FeatureFlagManager {
  if (!featureFlagManager) {
    featureFlagManager = new FeatureFlagManager();
    featureFlagManager.loadFromStorage();
  }
  return featureFlagManager;
}

// React hook for feature flags
export function useFeatureFlag(key: string): boolean {
  const [enabled, setEnabled] = useState(false);
  const manager = getFeatureFlagManager();

  useEffect(() => {
    setEnabled(manager.isEnabled(key));
  }, [key, manager]);

  return enabled;
}

// React hook for multiple feature flags
export function useFeatureFlags(keys: string[]): Record<string, boolean> {
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const manager = getFeatureFlagManager();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const result: Record<string, boolean> = {};
    keys.forEach(key => {
      result[key] = manager.isEnabled(key);
    });
    if (mountedRef.current) {
      setFlags(result);
    }
  }, [keys, manager]);

  return flags;
}

// Higher-order component for feature flags
export function withFeatureFlag<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  flagKey: string,
  fallback?: React.ComponentType | React.ReactElement
) {
  return function FeatureFlaggedComponent(props: P) {
    const isEnabled = useFeatureFlag(flagKey);

    if (!isEnabled) {
      if (fallback) {
        if (React.isValidElement(fallback)) {
          return fallback;
        }
        const FallbackComponent = fallback as React.ComponentType;
        return <FallbackComponent />;
      }
      return null;
    }

    return <WrappedComponent {...props} />;
  };
}
