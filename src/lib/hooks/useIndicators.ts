"use client";

import { useCallback } from 'react';
import { useStore, type Indicator } from '../store';

export interface IndicatorParameters {
  period?: number;
  source?: 'close' | 'open' | 'high' | 'low' | 'hl2' | 'hlc3' | 'ohlc4';
  multiplier?: number;
  fastPeriod?: number;
  slowPeriod?: number;
  signalPeriod?: number;
  [key: string]: number | string | boolean | undefined;
}

export interface UseIndicatorsReturn {
  indicators: Indicator[];
  addIndicator: (name: string, type: string, parameters: IndicatorParameters, color?: string) => void;
  removeIndicator: (id: string) => void;
  updateIndicator: (id: string, updates: Partial<Indicator>) => void;
  toggleIndicator: (id: string) => void;
  clearIndicators: () => void;
}

export function useIndicators(): UseIndicatorsReturn {
  const indicators = useStore((state) => state.settings.indicators);
  const addIndicator = useStore((state) => state.addIndicator);
  const removeIndicator = useStore((state) => state.removeIndicator);
  const updateIndicator = useStore((state) => state.updateIndicator);

  const handleAddIndicator = useCallback(
    (name: string, type: string, parameters: IndicatorParameters, color = '#3b82f6') => {
      const indicator: Indicator = {
        id: `indicator-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name,
        type,
        parameters,
        enabled: true,
        color,
      };
      addIndicator(indicator);
    },
    [addIndicator]
  );

  const handleRemoveIndicator = useCallback(
    (id: string) => {
      removeIndicator(id);
    },
    [removeIndicator]
  );

  const handleUpdateIndicator = useCallback(
    (id: string, updates: Partial<Indicator>) => {
      updateIndicator(id, updates);
    },
    [updateIndicator]
  );

  const handleToggleIndicator = useCallback(
    (id: string) => {
      const indicator = indicators.find((i) => i.id === id);
      if (indicator) {
        updateIndicator(id, { enabled: !indicator.enabled });
      }
    },
    [indicators, updateIndicator]
  );

  const handleClearIndicators = useCallback(() => {
    indicators.forEach((indicator) => {
      removeIndicator(indicator.id);
    });
  }, [indicators, removeIndicator]);

  return {
    indicators,
    addIndicator: handleAddIndicator,
    removeIndicator: handleRemoveIndicator,
    updateIndicator: handleUpdateIndicator,
    toggleIndicator: handleToggleIndicator,
    clearIndicators: handleClearIndicators,
  };
}

// Pre-built indicator templates
export const indicatorTemplates = {
  sma: {
    name: 'SMA',
    type: 'sma',
    parameters: { period: 20, source: 'close' },
    color: '#3b82f6',
  },
  ema: {
    name: 'EMA',
    type: 'ema',
    parameters: { period: 20, source: 'close' },
    color: '#10b981',
  },
  rsi: {
    name: 'RSI',
    type: 'rsi',
    parameters: { period: 14, source: 'close' },
    color: '#f59e0b',
  },
  macd: {
    name: 'MACD',
    type: 'macd',
    parameters: { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9, source: 'close' },
    color: '#8b5cf6',
  },
  bollinger: {
    name: 'Bollinger Bands',
    type: 'bollinger',
    parameters: { period: 20, multiplier: 2, source: 'close' },
    color: '#ec4899',
  },
  vwap: {
    name: 'VWAP',
    type: 'vwap',
    parameters: {},
    color: '#06b6d4',
  },
  atr: {
    name: 'ATR',
    type: 'atr',
    parameters: { period: 14 },
    color: '#f97316',
  },
  stochastic: {
    name: 'Stochastic',
    type: 'stochastic',
    parameters: { period: 14, smoothK: 3, smoothD: 3 },
    color: '#84cc16',
  },
};
