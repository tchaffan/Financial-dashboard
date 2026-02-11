"use client";

import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { useStore } from '../../lib/store';

export interface QuickOrderConfig {
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  leverage?: number;
}

export interface OneClickOrderExecutionProps {
  symbol: string;
  currentPrice: number;
  onExecuteOrder: (config: QuickOrderConfig) => void;
  className?: string;
}

export default function OneClickOrderExecution({
  symbol,
  currentPrice,
  onExecuteOrder,
  className = '',
}: OneClickOrderExecutionProps) {
  const [quantity, setQuantity] = useState(0.1);
  const [leverage, setLeverage] = useState(1);
  const [confirmRequired, setConfirmRequired] = useState(true);
  const [pendingOrder, setPendingOrder] = useState<QuickOrderConfig | null>(null);

  const selectedSymbol = useStore((state) => state.selectedSymbol);

  const quantityPresets = [0.01, 0.1, 0.5, 1, 2, 5];
  const leveragePresets = [1, 2, 5, 10, 20, 50, 100];

  const handleQuickBuy = () => {
    const config: QuickOrderConfig = {
      symbol: selectedSymbol,
      side: 'buy',
      quantity,
      leverage: leverage > 1 ? leverage : undefined,
    };

    if (confirmRequired) {
      setPendingOrder(config);
    } else {
      onExecuteOrder(config);
    }
  };

  const handleQuickSell = () => {
    const config: QuickOrderConfig = {
      symbol: selectedSymbol,
      side: 'sell',
      quantity,
      leverage: leverage > 1 ? leverage : undefined,
    };

    if (confirmRequired) {
      setPendingOrder(config);
    } else {
      onExecuteOrder(config);
    }
  };

  const handleConfirmOrder = () => {
    if (pendingOrder) {
      onExecuteOrder(pendingOrder);
      setPendingOrder(null);
    }
  };

  const handleCancelOrder = () => {
    setPendingOrder(null);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const calculateEstimatedValue = () => {
    return quantity * currentPrice * leverage;
  };

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">One-Click Trading</h3>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={confirmRequired}
              onChange={(e) => setConfirmRequired(e.target.checked)}
              className="rounded bg-gray-700 border-gray-600 text-blue-500 focus:ring-blue-500"
            />
            <span className="text-gray-400">Require confirmation</span>
          </label>
        </div>
      </Card.Header>

      <Card.Body>
        {/* Current Price Display */}
        <div className="mb-4 p-3 bg-gray-700/50 rounded-lg">
          <div className="text-sm text-gray-400 mb-1">Current Price</div>
          <div className="text-2xl font-bold text-white">
            {formatPrice(currentPrice)}
          </div>
        </div>

        {/* Quantity Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Quantity
          </label>
          <div className="flex gap-2 mb-2">
            {quantityPresets.map((preset) => (
              <Button
                key={preset}
                size="sm"
                variant={quantity === preset ? 'primary' : 'secondary'}
                onClick={() => setQuantity(preset)}
              >
                {preset}
              </Button>
            ))}
          </div>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
            step="0.01"
            min="0"
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Leverage Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Leverage
          </label>
          <div className="flex gap-2 mb-2 flex-wrap">
            {leveragePresets.map((preset) => (
              <Button
                key={preset}
                size="sm"
                variant={leverage === preset ? 'primary' : 'secondary'}
                onClick={() => setLeverage(preset)}
              >
                {preset}x
              </Button>
            ))}
          </div>
        </div>

        {/* Estimated Value */}
        <div className="mb-4 p-3 bg-gray-700/30 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">Estimated Value:</span>
            <span className="text-white font-medium">
              {calculateEstimatedValue().toFixed(2)} USD
            </span>
          </div>
          {leverage > 1 && (
            <div className="flex items-center justify-between text-sm mt-1">
              <span className="text-gray-400">Position Size:</span>
              <span className="text-white font-medium">
                {(quantity * currentPrice).toFixed(2)} USD
              </span>
            </div>
          )}
        </div>

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="success"
            size="lg"
            onClick={handleQuickBuy}
            className="font-semibold"
          >
            <div className="flex flex-col items-center">
              <span>BUY</span>
              <span className="text-xs opacity-75">{selectedSymbol}</span>
            </div>
          </Button>
          <Button
            variant="danger"
            size="lg"
            onClick={handleQuickSell}
            className="font-semibold"
          >
            <div className="flex flex-col items-center">
              <span>SELL</span>
              <span className="text-xs opacity-75">{selectedSymbol}</span>
            </div>
          </Button>
        </div>

        {/* Warning */}
        <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-yellow-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="text-sm text-yellow-200">
              <p className="font-medium">High Risk Warning</p>
              <p className="mt-1">One-click trading executes orders immediately. Ensure your settings are correct before trading.</p>
            </div>
          </div>
        </div>
      </Card.Body>

      {/* Confirmation Modal */}
      {pendingOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl p-6 max-w-md w-full mx-4 border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4">Confirm Order</h3>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-400">Symbol:</span>
                <span className="text-white font-medium">{pendingOrder.symbol}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Side:</span>
                <Badge variant={pendingOrder.side === 'buy' ? 'success' : 'danger'}>
                  {pendingOrder.side.toUpperCase()}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Quantity:</span>
                <span className="text-white font-medium">{pendingOrder.quantity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Price:</span>
                <span className="text-white font-medium">{formatPrice(currentPrice)}</span>
              </div>
              {pendingOrder.leverage && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Leverage:</span>
                  <span className="text-white font-medium">{pendingOrder.leverage}x</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-gray-700">
                <span className="text-gray-400">Estimated Value:</span>
                <span className="text-white font-semibold">{calculateEstimatedValue().toFixed(2)} USD</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="secondary" onClick={handleCancelOrder} className="flex-1">
                Cancel
              </Button>
              <Button
                variant={pendingOrder.side === 'buy' ? 'success' : 'danger'}
                onClick={handleConfirmOrder}
                className="flex-1"
              >
                Confirm {pendingOrder.side.toUpperCase()}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
