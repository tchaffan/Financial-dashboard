"use client";

import { useEffect, useCallback } from 'react';
import { useStore, type PriceData } from '../store';
import { useWebSocket } from './useWebSocket';

export interface UsePriceStreamOptions {
  symbols: string[];
  autoConnect?: boolean;
  onPriceUpdate?: (symbol: string, data: PriceData) => void;
}

export function usePriceStream({
  symbols,
  autoConnect = true,
  onPriceUpdate,
}: UsePriceStreamOptions) {
  const setPrice = useStore((state) => state.setPrice);
  const setConnectionStatus = useStore((state) => state.setConnectionStatus);
  const prices = useStore((state) => state.prices);

  const handleMessage = useCallback((data: unknown) => {
    if (typeof data === 'object' && data !== null) {
      const message = data as { type?: string; symbol?: string; price?: number; change24h?: number; volume24h?: number };
      
      if (message.type === 'price' && message.symbol && message.price !== undefined) {
        const priceData: PriceData = {
          symbol: message.symbol,
          price: message.price,
          change24h: message.change24h || 0,
          volume24h: message.volume24h || 0,
          timestamp: Date.now(),
        };
        
        setPrice(message.symbol, priceData);
        onPriceUpdate?.(message.symbol, priceData);
      }
    }
  }, [setPrice, onPriceUpdate]);

  const { isConnected, isConnecting, error, send, connect, disconnect, reconnect } = useWebSocket({
    url: 'wss://stream.example.com/price', // Replace with actual WebSocket URL
    autoConnect,
    onMessage: handleMessage,
    onOpen: () => {
      // Subscribe to symbols when connected
      if (symbols.length > 0) {
        send({
          type: 'subscribe',
          symbols,
        });
      }
    },
  });

  const subscribe = useCallback((newSymbols: string[]) => {
    if (isConnected) {
      send({
        type: 'subscribe',
        symbols: newSymbols,
      });
    }
  }, [isConnected, send]);

  const unsubscribe = useCallback((symbolsToUnsubscribe: string[]) => {
    if (isConnected) {
      send({
        type: 'unsubscribe',
        symbols: symbolsToUnsubscribe,
      });
    }
  }, [isConnected, send]);

  // Update subscriptions when symbols change
  useEffect(() => {
    if (isConnected && symbols.length > 0) {
      send({
        type: 'subscribe',
        symbols,
      });
    }
  }, [symbols, isConnected, send]);

  return {
    prices,
    isConnected,
    isConnecting,
    error,
    subscribe,
    unsubscribe,
    connect,
    disconnect,
    reconnect,
  };
}
