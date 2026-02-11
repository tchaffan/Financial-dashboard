"use client";

import React, { useState } from "react";
import { PositionType } from "@/types/risk-management";

interface OrderEntryProps {
  onSubmit?: (order: Order) => void;
}

export interface Order {
  symbol: string;
  side: "buy" | "sell";
  type: "market" | "limit" | "stop" | "stop_limit";
  positionType: PositionType;
  quantity: number;
  price?: number;
  stopPrice?: number;
  timeInForce: "GTC" | "IOC" | "FOK" | "DAY";
  leverage?: number;
  reduceOnly?: boolean;
  postOnly?: boolean;
  notes?: string;
}

export default function OrderEntry({ onSubmit }: OrderEntryProps) {
  const [symbol, setSymbol] = useState("BTC");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<"market" | "limit" | "stop" | "stop_limit">("market");
  const [positionType, setPositionType] = useState<PositionType>("long");
  const [quantity, setQuantity] = useState<number>(0.1);
  const [price, setPrice] = useState<number>(0);
  const [stopPrice, setStopPrice] = useState<number>(0);
  const [timeInForce, setTimeInForce] = useState<"GTC" | "IOC" | "FOK" | "DAY">("GTC");
  const [leverage, setLeverage] = useState<number>(1);
  const [reduceOnly, setReduceOnly] = useState(false);
  const [postOnly, setPostOnly] = useState(false);
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    const order: Order = {
      symbol,
      side,
      type: orderType,
      positionType,
      quantity,
      price: orderType !== "market" ? price : undefined,
      stopPrice: orderType === "stop" || orderType === "stop_limit" ? stopPrice : undefined,
      timeInForce,
      leverage: leverage > 1 ? leverage : undefined,
      reduceOnly,
      postOnly,
      notes,
    };
    onSubmit?.(order);
  };

  const calculateEstimatedValue = () => {
    const effectivePrice = orderType === "market" ? 50000 : price || 50000;
    return quantity * effectivePrice * (leverage || 1);
  };

  const getSideColor = () => {
    return side === "buy" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700";
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Order Entry
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Order Parameters */}
        <div className="space-y-4">
          {/* Symbol Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Symbol
            </label>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="BTC">BTC/USDT</option>
              <option value="ETH">ETH/USDT</option>
              <option value="SOL">SOL/USDT</option>
              <option value="BNB">BNB/USDT</option>
              <option value="XRP">XRP/USDT</option>
              <option value="ADA">ADA/USDT</option>
              <option value="DOGE">DOGE/USDT</option>
              <option value="AVAX">AVAX/USDT</option>
              <option value="DOT">DOT/USDT</option>
              <option value="MATIC">MATIC/USDT</option>
            </select>
          </div>

          {/* Side Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Side
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSide("buy")}
                className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                  side === "buy" ? "bg-green-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                Buy
              </button>
              <button
                onClick={() => setSide("sell")}
                className={`px-4 py-3 rounded-lg font-semibold transition-colors ${
                  side === "sell" ? "bg-red-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                Sell
              </button>
            </div>
          </div>

          {/* Order Type */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Order Type
            </label>
            <select
              value={orderType}
              onChange={(e) => setOrderType(e.target.value as any)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="market">Market</option>
              <option value="limit">Limit</option>
              <option value="stop">Stop</option>
              <option value="stop_limit">Stop Limit</option>
            </select>
          </div>

          {/* Position Type */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Position Type
            </label>
            <select
              value={positionType}
              onChange={(e) => setPositionType(e.target.value as PositionType)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="long">Long</option>
              <option value="short">Short</option>
            </select>
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Quantity
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter quantity"
              min="0"
              step="0.0001"
            />
          </div>

          {/* Price (for limit/stop orders) */}
          {orderType !== "market" && (
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                {orderType === "stop" ? "Stop Price" : "Limit Price"} ($)
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter price"
                min="0"
                step="0.01"
              />
            </div>
          )}

          {/* Stop Price (for stop limit orders) */}
          {orderType === "stop_limit" && (
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Stop Price ($)
              </label>
              <input
                type="number"
                value={stopPrice}
                onChange={(e) => setStopPrice(parseFloat(e.target.value) || 0)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter stop price"
                min="0"
                step="0.01"
              />
            </div>
          )}

          {/* Time in Force */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Time in Force
            </label>
            <select
              value={timeInForce}
              onChange={(e) => setTimeInForce(e.target.value as any)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="GTC">Good Till Cancelled (GTC)</option>
              <option value="IOC">Immediate or Cancel (IOC)</option>
              <option value="FOK">Fill or Kill (FOK)</option>
              <option value="DAY">Day Order</option>
            </select>
          </div>
        </div>

        {/* Right Column - Advanced Options & Summary */}
        <div className="space-y-4">
          {/* Leverage */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Leverage (x)
            </label>
            <input
              type="number"
              value={leverage}
              onChange={(e) => setLeverage(parseFloat(e.target.value) || 1)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter leverage"
              min="1"
              step="0.1"
            />
            {leverage > 1 && (
              <div className="mt-2 text-sm text-yellow-400">
                Trading with {leverage}x leverage increases both potential profits and losses.
              </div>
            )}
          </div>

          {/* Order Options */}
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Order Options</h4>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reduceOnly}
                  onChange={(e) => setReduceOnly(e.target.checked)}
                  className="w-4 h-4 text-indigo-500 bg-gray-600 border-gray-500 rounded focus:ring-indigo-500"
                />
                <span className="text-sm text-gray-300">Reduce Only</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={postOnly}
                  onChange={(e) => setPostOnly(e.target.checked)}
                  className="w-4 h-4 text-indigo-500 bg-gray-600 border-gray-500 rounded focus:ring-indigo-500"
                />
                <span className="text-sm text-gray-300">Post Only</span>
              </label>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Order Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Symbol</span>
                <span className="text-white">{symbol}/USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Side</span>
                <span className={side === "buy" ? "text-green-400" : "text-red-400"}>
                  {side.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Type</span>
                <span className="text-white">{orderType.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Quantity</span>
                <span className="text-white">{quantity}</span>
              </div>
              {orderType !== "market" && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Price</span>
                  <span className="text-white">${price.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-600 pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Estimated Value</span>
                  <span className="text-white font-semibold">
                    ${calculateEstimatedValue().toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Add notes about this order..."
              rows={2}
            />
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            className={`w-full px-6 py-3 font-semibold rounded-lg transition-colors ${getSideColor()}`}
          >
            {side === "buy" ? "Place Buy Order" : "Place Sell Order"}
          </button>

          {/* Warning */}
          {leverage > 1 && (
            <div className="bg-yellow-900/30 border border-yellow-600 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <svg className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-sm text-yellow-200">
                  Trading with leverage involves significant risk. You may lose more than your initial investment.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
