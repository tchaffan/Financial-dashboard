"use client";

import { useMemo, useCallback, useState, useEffect } from 'react';
import { useStore, type Position, type Trade } from '../store';

// Static reference time for duration calculations
const REFERENCE_TIME = 1739308800000; // 2026-02-12T00:00:00Z

export interface PortfolioSummary {
  totalEquity: number;
  availableBalance: number;
  usedMargin: number;
  marginLevel: number;
  unrealizedPnL: number;
  realizedPnL: number;
  dailyPnL: number;
  openPositions: number;
  totalPositions: number;
  winRate: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number;
}

export interface PositionSummary {
  symbol: string;
  side: 'long' | 'short';
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  margin: number;
  liquidationPrice: number;
  leverage: number;
  duration: number; // in hours
}

export function usePortfolio() {
  const positions = useStore((state) => state.positions);
  const trades = useStore((state) => state.trades);
  const metrics = useStore((state) => state.metrics);
  const addPosition = useStore((state) => state.addPosition);
  const updatePosition = useStore((state) => state.updatePosition);
  const closePosition = useStore((state) => state.closePosition);
  const addTrade = useStore((state) => state.addTrade);

  // Calculate portfolio summary
  const portfolioSummary = useMemo((): PortfolioSummary => {
    const totalEquity = metrics.totalEquity;
    const availableBalance = metrics.availableBalance;
    const usedMargin = metrics.usedMargin;
    const marginLevel = metrics.marginLevel;
    const unrealizedPnL = metrics.unrealizedPnL;
    const dailyPnL = metrics.dailyPnL;
    const openPositions = positions.length;

    // Calculate realized P&L from trades
    const realizedPnL = trades.reduce((sum, trade) => {
      // Simplified calculation - in production, this would be more complex
      return sum + (trade.side === 'sell' ? trade.price * trade.quantity : -trade.price * trade.quantity);
    }, 0);

    // Calculate win rate
    const winningTrades = trades.filter((t) => {
      // Simplified - in production, track P&L per trade
      return t.side === 'sell';
    }).length;
    const winRate = trades.length > 0 ? (winningTrades / trades.length) * 100 : 0;

    // Calculate average win/loss
    const wins: number[] = [];
    const losses: number[] = [];
    trades.forEach((trade) => {
      // Simplified - in production, track actual P&L
      if (trade.side === 'sell') {
        wins.push(trade.price * trade.quantity);
      } else {
        losses.push(trade.price * trade.quantity);
      }
    });

    const averageWin = wins.length > 0 ? wins.reduce((a, b) => a + b, 0) / wins.length : 0;
    const averageLoss = losses.length > 0 ? losses.reduce((a, b) => a + b, 0) / losses.length : 0;

    // Calculate profit factor
    const totalWins = wins.reduce((a, b) => a + b, 0);
    const totalLosses = losses.reduce((a, b) => a + b, 0);
    const profitFactor = totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? Infinity : 0;

    return {
      totalEquity,
      availableBalance,
      usedMargin,
      marginLevel,
      unrealizedPnL,
      realizedPnL,
      dailyPnL,
      openPositions,
      totalPositions: openPositions, // In production, track closed positions too
      winRate,
      averageWin,
      averageLoss,
      profitFactor,
    };
  }, [positions, trades, metrics]);

  // Get position summaries
  const positionSummaries = useMemo((): PositionSummary[] => {
    return positions.map((pos) => {
      const unrealizedPnLPercent = pos.entryPrice > 0
        ? ((pos.currentPrice - pos.entryPrice) / pos.entryPrice) * 100 * (pos.side === 'long' ? 1 : -1)
        : 0;

      const duration = (REFERENCE_TIME - pos.openedAt) / (1000 * 60 * 60); // hours

      return {
        symbol: pos.symbol,
        side: pos.side,
        quantity: pos.quantity,
        entryPrice: pos.entryPrice,
        currentPrice: pos.currentPrice,
        unrealizedPnL: pos.unrealizedPnL,
        unrealizedPnLPercent,
        margin: pos.margin,
        liquidationPrice: pos.liquidationPrice,
        leverage: pos.leverage,
        duration,
      };
    });
  }, [positions]);

  // Get positions by symbol
  const getPositionBySymbol = useCallback(
    (symbol: string): Position | undefined => {
      return positions.find((p) => p.symbol === symbol);
    },
    [positions]
  );

  // Get total exposure by symbol
  const exposureBySymbol = useMemo((): Record<string, number> => {
    return positions.reduce((acc, pos) => {
      const exposure = pos.quantity * pos.currentPrice;
      acc[pos.symbol] = (acc[pos.symbol] || 0) + exposure;
      return acc;
    }, {} as Record<string, number>);
  }, [positions]);

  // Get asset allocation
  const assetAllocation = useMemo((): Record<string, number> => {
    const totalExposure = Object.values(exposureBySymbol).reduce((sum, val) => sum + val, 0);
    
    return Object.entries(exposureBySymbol).reduce((acc, [symbol, exposure]) => {
      acc[symbol] = totalExposure > 0 ? (exposure / totalExposure) * 100 : 0;
      return acc;
    }, {} as Record<string, number>);
  }, [exposureBySymbol]);

  // Open a new position
  const openPosition = useCallback(
    (position: Omit<Position, 'id' | 'unrealizedPnL' | 'realizedPnL' | 'openedAt'>) => {
      const newPosition: Position = {
        ...position,
        id: `pos-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        unrealizedPnL: 0,
        realizedPnL: 0,
        openedAt: Date.now(),
      };
      addPosition(newPosition);
    },
    [addPosition]
  );

  // Close a position
  const closePositionById = useCallback(
    (id: string) => {
      const position = positions.find((p) => p.id === id);
      if (position) {
        // Create a closing trade
        const trade: Trade = {
          id: `trade-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          symbol: position.symbol,
          side: position.side === 'long' ? 'sell' : 'buy',
          quantity: position.quantity,
          price: position.currentPrice,
          fee: position.quantity * position.currentPrice * 0.001, // 0.1% fee
          timestamp: Date.now(),
          orderId: `close-${id}`,
        };
        addTrade(trade);
        closePosition(id);
      }
    },
    [positions, addTrade, closePosition]
  );

  // Update position prices
  const updatePositionPrices = useCallback(
    (symbol: string, currentPrice: number) => {
      const position = positions.find((p) => p.symbol === symbol);
      if (position) {
        const newUnrealizedPnL =
          (currentPrice - position.entryPrice) * position.quantity * (position.side === 'long' ? 1 : -1);
        
        updatePosition(position.id, {
          currentPrice,
          unrealizedPnL: newUnrealizedPnL,
        });
      }
    },
    [positions, updatePosition]
  );

  return {
    portfolioSummary,
    positionSummaries,
    getPositionBySymbol,
    exposureBySymbol,
    assetAllocation,
    openPosition,
    closePosition: closePositionById,
    updatePositionPrices,
  };
}
