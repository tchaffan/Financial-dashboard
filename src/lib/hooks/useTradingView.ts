"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Timeframe, ChartType } from "@/lib/utils/constants";

export interface TradingViewWidgetConfig {
  symbol: string;
  interval?: Timeframe;
  theme?: "light" | "dark";
  autosize?: boolean;
  height?: number;
  studies?: string[];
  style?: ChartType;
  hideSideToolbar?: boolean;
  allowSymbolChange?: boolean;
  hideTopToolbar?: boolean;
  hideLegend?: boolean;
  saveImage?: boolean;
  backgroundColor?: string;
  gridColor?: string;
}

export interface TradingViewWidgetMethods {
  chart(): any;
  symbol(): string;
  symbol(symbol: string): void;
  interval(): Timeframe;
  interval(interval: Timeframe): void;
  chartType(): ChartType;
  chartType(type: ChartType): void;
  refresh(): void;
  executeActionById(id: string): void;
}

export function useTradingView(config: TradingViewWidgetConfig) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const defaultConfig: TradingViewWidgetConfig = {
    symbol: config.symbol,
    interval: config.interval || "1d",
    theme: config.theme || "dark",
    autosize: config.autosize ?? true,
    height: config.height || 500,
    studies: config.studies || ["MASimple@tv-basicstudies", "RSI@tv-basicstudies"],
    style: config.style || "candlestick",
    hideSideToolbar: config.hideSideToolbar ?? false,
    allowSymbolChange: config.allowSymbolChange ?? true,
    hideTopToolbar: config.hideTopToolbar ?? false,
    hideLegend: config.hideLegend ?? false,
    saveImage: config.saveImage ?? false,
    backgroundColor: config.backgroundColor || "#131722",
    gridColor: config.gridColor || "#2a2e39",
  };

  const loadScript = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      if (typeof window === "undefined") {
        reject(new Error("Window is not defined"));
        return;
      }

      // Check if script is already loaded
      if (window.TradingView) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = "https://s3.tradingview.com/tv.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load TradingView script"));
      document.head.appendChild(script);
    });
  }, []);

  const createWidget = useCallback(() => {
    if (!containerRef.current || !window.TradingView) {
      return;
    }

    try {
      // Clean up existing widget
      if (widgetRef.current) {
        containerRef.current.innerHTML = "";
      }

      widgetRef.current = new (window as any).TradingView.widget({
        ...defaultConfig,
        container_id: containerRef.current.id,
      });

      setIsLoaded(true);
      setError(null);
    } catch (err) {
      setError(err as Error);
      setIsLoaded(false);
    }
  }, [defaultConfig]);

  const updateSymbol = useCallback((symbol: string) => {
    if (widgetRef.current && widgetRef.current.widget) {
      widgetRef.current.widget.setSymbol(symbol, defaultConfig.interval);
    }
  }, [defaultConfig.interval]);

  const updateInterval = useCallback((interval: Timeframe) => {
    if (widgetRef.current && widgetRef.current.widget) {
      widgetRef.current.widget.setInterval(interval);
    }
  }, []);

  const updateChartType = useCallback((type: ChartType) => {
    if (widgetRef.current && widgetRef.current.widget) {
      widgetRef.current.widget.chart().setChartType(type);
    }
  }, []);

  const refresh = useCallback(() => {
    if (widgetRef.current && widgetRef.current.widget) {
      widgetRef.current.widget.chart().resetData();
    }
  }, []);

  const getWidgetMethods = useCallback((): TradingViewWidgetMethods | null => {
    if (!widgetRef.current || !widgetRef.current.widget) {
      return null;
    }

    const widget = widgetRef.current.widget;
    return {
      chart: () => widget.chart(),
      symbol: (symbol?: string) => {
        if (symbol) {
          widget.setSymbol(symbol, defaultConfig.interval);
          return symbol;
        }
        return widget.symbol();
      },
      interval: (interval?: Timeframe) => {
        if (interval) {
          widget.setInterval(interval);
          return interval;
        }
        return widget.interval();
      },
      chartType: (type?: ChartType) => {
        if (type) {
          widget.chart().setChartType(type);
          return type;
        }
        return widget.chart().chartType();
      },
      refresh: () => widget.chart().resetData(),
      executeActionById: (id: string) => widget.executeActionById(id),
    };
  }, [defaultConfig.interval]);

  useEffect(() => {
    let mounted = true;

    const initWidget = async () => {
      try {
        await loadScript();
        if (mounted) {
          createWidget();
        }
      } catch (err) {
        if (mounted) {
          setError(err as Error);
          setIsLoaded(false);
        }
      }
    };

    initWidget();

    return () => {
      mounted = false;
      if (widgetRef.current) {
        widgetRef.current = null;
      }
    };
  }, [loadScript, createWidget]);

  // Re-create widget when config changes
  useEffect(() => {
    if (isLoaded) {
      createWidget();
    }
  }, [config.symbol, config.interval, config.style, isLoaded, createWidget]);

  return {
    containerRef,
    isLoaded,
    error,
    methods: getWidgetMethods(),
    updateSymbol,
    updateInterval,
    updateChartType,
    refresh,
  };
}

// Hook for TradingView lightweight charts (alternative to widget)
export function useTradingViewLightweight() {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const loadScript = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      if (typeof window === "undefined") {
        reject(new Error("Window is not defined"));
        return;
      }

      // Check if script is already loaded
      if ((window as any).LightweightCharts) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = "https://unpkg.com/lightweight-charts/dist/lightweight-charts.standalone.production.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Lightweight Charts script"));
      document.head.appendChild(script);
    });
  }, []);

  const createChart = useCallback((config?: any) => {
    if (!containerRef.current || !(window as any).LightweightCharts) {
      return;
    }

    try {
      // Clean up existing chart
      if (chartRef.current) {
        chartRef.current.remove();
      }

      const LightweightCharts = (window as any).LightweightCharts;
      chartRef.current = LightweightCharts.createChart(containerRef.current, {
        width: containerRef.current.clientWidth,
        height: config?.height || 500,
        layout: {
          background: { color: config?.backgroundColor || "#131722" },
          textColor: config?.textColor || "#d1d4dc",
        },
        grid: {
          vertLines: { color: config?.gridColor || "#2a2e39" },
          horzLines: { color: config?.gridColor || "#2a2e39" },
        },
        crosshair: {
          mode: LightweightCharts.CrosshairMode.Normal,
        },
        rightPriceScale: {
          borderColor: config?.borderColor || "#2a2e39",
        },
        timeScale: {
          borderColor: config?.borderColor || "#2a2e39",
          timeVisible: true,
          secondsVisible: false,
        },
        ...config,
      });

      setIsLoaded(true);
      setError(null);
    } catch (err) {
      setError(err as Error);
      setIsLoaded(false);
    }
  }, []);

  const addCandlestickSeries = useCallback((data: any[], options?: any) => {
    if (!chartRef.current) return null;
    return chartRef.current.addCandlestickSeries(options);
  }, []);

  const addLineSeries = useCallback((data: any[], options?: any) => {
    if (!chartRef.current) return null;
    return chartRef.current.addLineSeries(options);
  }, []);

  const addAreaSeries = useCallback((data: any[], options?: any) => {
    if (!chartRef.current) return null;
    return chartRef.current.addAreaSeries(options);
  }, []);

  const addHistogramSeries = useCallback((data: any[], options?: any) => {
    if (!chartRef.current) return null;
    return chartRef.current.addHistogramSeries(options);
  }, []);

  const fitContent = useCallback(() => {
    if (chartRef.current) {
      chartRef.current.timeScale().fitContent();
    }
  }, []);

  const resize = useCallback(() => {
    if (chartRef.current && containerRef.current) {
      chartRef.current.applyOptions({
        width: containerRef.current.clientWidth,
      });
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const initChart = async () => {
      try {
        await loadScript();
        if (mounted) {
          createChart();
        }
      } catch (err) {
        if (mounted) {
          setError(err as Error);
          setIsLoaded(false);
        }
      }
    };

    initChart();

    return () => {
      mounted = false;
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [loadScript, createChart]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      resize();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [resize]);

  return {
    containerRef,
    isLoaded,
    error,
    chart: chartRef.current,
    createChart,
    addCandlestickSeries,
    addLineSeries,
    addAreaSeries,
    addHistogramSeries,
    fitContent,
    resize,
  };
}
