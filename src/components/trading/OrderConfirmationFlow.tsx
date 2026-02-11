"use client";

import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

export interface OrderDetails {
  symbol: string;
  type: 'market' | 'limit' | 'stop' | 'stop-limit';
  side: 'buy' | 'sell';
  quantity: number;
  price?: number;
  stopPrice?: number;
  leverage?: number;
  reduceOnly?: boolean;
  postOnly?: boolean;
  timeInForce?: 'GTC' | 'IOC' | 'FOK' | 'GTD';
}

export interface OrderConfirmationFlowProps {
  isOpen: boolean;
  orderDetails: OrderDetails | null;
  currentPrice: number;
  onConfirm: () => void;
  onCancel: () => void;
  onModify?: () => void;
}

export default function OrderConfirmationFlow({
  isOpen,
  orderDetails,
  currentPrice,
  onConfirm,
  onCancel,
  onModify,
}: OrderConfirmationFlowProps) {
  const [countdown, setCountdown] = useState(10);
  const [canConfirm, setCanConfirm] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setCountdown(10);
      setCanConfirm(false);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setCanConfirm(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isOpen]);

  if (!orderDetails) return null;

  const formatPrice = (price?: number) => {
    if (price === undefined) return 'Market';
    return price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const calculateEstimatedValue = () => {
    const price = orderDetails.type === 'market' ? currentPrice : (orderDetails.price || currentPrice);
    const leverage = orderDetails.leverage || 1;
    return orderDetails.quantity * price * leverage;
  };

  const calculateRequiredMargin = () => {
    const price = orderDetails.type === 'market' ? currentPrice : (orderDetails.price || currentPrice);
    const leverage = orderDetails.leverage || 1;
    return (orderDetails.quantity * price) / leverage;
  };

  const getSideColor = (side: string) => {
    return side === 'buy' ? 'text-green-400' : 'text-red-400';
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'market': return 'bg-blue-600';
      case 'limit': return 'bg-green-600';
      case 'stop': return 'bg-yellow-600';
      case 'stop-limit': return 'bg-purple-600';
      default: return 'bg-gray-600';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Confirm Order"
      size="md"
      footer={
        <div className="flex gap-3">
          {onModify && (
            <Button variant="secondary" onClick={onModify}>
              Modify
            </Button>
          )}
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant={orderDetails.side === 'buy' ? 'success' : 'danger'}
            onClick={onConfirm}
            disabled={!canConfirm}
            className="flex-1"
          >
            {canConfirm ? (
              `Confirm ${orderDetails.side.toUpperCase()}`
            ) : (
              `Wait ${countdown}s`
            )}
          </Button>
        </div>
      }
    >
      {/* Order Summary */}
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
          <div className="flex items-center gap-3">
            <Badge variant={orderDetails.side === 'buy' ? 'success' : 'danger'} size="lg">
              {orderDetails.side.toUpperCase()}
            </Badge>
            <Badge variant="info">{orderDetails.type.toUpperCase()}</Badge>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400">Symbol</div>
            <div className="text-xl font-bold text-white">{orderDetails.symbol}</div>
          </div>
        </div>

        {/* Order Details */}
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-gray-700">
            <span className="text-gray-400">Quantity</span>
            <span className="text-white font-medium">{orderDetails.quantity}</span>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-gray-700">
            <span className="text-gray-400">Order Type</span>
            <Badge variant="info">{orderDetails.type.toUpperCase()}</Badge>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-gray-700">
            <span className="text-gray-400">Price</span>
            <span className="text-white font-medium">
              {formatPrice(orderDetails.price)}
            </span>
          </div>

          {orderDetails.stopPrice && (
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">Stop Price</span>
              <span className="text-white font-medium">
                {formatPrice(orderDetails.stopPrice)}
              </span>
            </div>
          )}

          {orderDetails.leverage && orderDetails.leverage > 1 && (
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">Leverage</span>
              <Badge variant="warning">{orderDetails.leverage}x</Badge>
            </div>
          )}

          {orderDetails.timeInForce && (
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">Time in Force</span>
              <span className="text-white font-medium">{orderDetails.timeInForce}</span>
            </div>
          )}

          {orderDetails.reduceOnly && (
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">Reduce Only</span>
              <Badge variant="success">Yes</Badge>
            </div>
          )}

          {orderDetails.postOnly && (
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">Post Only</span>
              <Badge variant="success">Yes</Badge>
            </div>
          )}
        </div>

        {/* Financial Summary */}
        <div className="p-4 bg-gray-700/30 rounded-lg space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-400">Current Price</span>
            <span className="text-white font-medium">{formatPrice(currentPrice)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Estimated Value</span>
            <span className="text-white font-medium">
              {calculateEstimatedValue().toFixed(2)} USD
            </span>
          </div>
          {orderDetails.leverage && orderDetails.leverage > 1 && (
            <div className="flex justify-between">
              <span className="text-gray-400">Required Margin</span>
              <span className="text-white font-medium">
                {calculateRequiredMargin().toFixed(2)} USD
              </span>
            </div>
          )}
        </div>

        {/* Risk Warning */}
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="text-sm text-red-200">
              <p className="font-medium">Risk Warning</p>
              <p className="mt-1">
                Trading cryptocurrencies involves significant risk. You may lose more than your initial investment.
                Please ensure you understand the risks before proceeding.
              </p>
            </div>
          </div>
        </div>

        {/* Countdown */}
        {!canConfirm && (
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <svg className="w-5 h-5 text-yellow-500 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-yellow-200 font-medium">
                Please review your order carefully. Confirm in {countdown} seconds.
              </span>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
