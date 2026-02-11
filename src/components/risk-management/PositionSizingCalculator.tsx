"use client";

import React, { useState, useMemo } from "react";
import {
  PositionSizeInput,
  PositionSizeResult,
  PositionSizing,
} from "@/types/risk-management";

interface PositionSizingCalculatorProps {
  onCalculate?: (result: PositionSizing) => void;
}

export default function PositionSizingCalculator({
  onCalculate,
}: PositionSizingCalculatorProps) {
  const [input, setInput] = useState<PositionSizeInput>({
    accountBalance: 10000,
    riskPercentage: 1,
    stopLossPrice: 0,
    entryPrice: 0,
    accountMode: "USD",
    leverage: 1,
  });

  const result = useMemo<PositionSizeResult | null>(() => {
    const { accountBalance, riskPercentage, stopLossPrice, entryPrice, accountMode, leverage = 1 } = input;

    // Validate inputs
    if (accountBalance <= 0 || riskPercentage <= 0 || stopLossPrice <= 0 || entryPrice <= 0) {
      return null;
    }

    // Calculate risk amount
    const riskAmountUSD = (accountBalance * riskPercentage) / 100;

    // Calculate price distance (risk per token)
    const priceDistance = Math.abs(entryPrice - stopLossPrice);

    if (priceDistance === 0) {
      return null;
    }

    // Calculate position size in tokens
    let positionSizeInTokens = riskAmountUSD / priceDistance;

    // Apply leverage
    positionSizeInTokens = positionSizeInTokens * leverage;

    // Calculate position size in USD
    const positionSizeInUSD = positionSizeInTokens * entryPrice;

    // Calculate required margin
    const requiredMargin = positionSizeInUSD / leverage;

    // Calculate liquidation price (simplified)
    const liquidationPrice = accountMode === "USD"
      ? entryPrice - (entryPrice / leverage)
      : entryPrice * (1 - 1 / leverage);

    return {
      positionSizeInTokens,
      positionSizeInUSD,
      riskAmountUSD,
      riskAmountInTokens: accountMode === "CRYPTO" ? riskAmountUSD / entryPrice : undefined,
      requiredMargin,
      liquidationPrice,
    };
  }, [input]);

  // Call onCalculate when result changes
  React.useEffect(() => {
    if (result) {
      const sizing: PositionSizing = {
        input,
        result,
        calculatedAt: new Date(),
      };
      onCalculate?.(sizing);
    }
  }, [result, input, onCalculate]);

  const handleInputChange = (field: keyof PositionSizeInput, value: any) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        Position Sizing Calculator
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-gray-300 mb-4">Input Parameters</h4>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Account Balance ({input.accountMode})
            </label>
            <input
              type="number"
              value={input.accountBalance}
              onChange={(e) => handleInputChange("accountBalance", parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter account balance"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Risk Per Trade (%)
            </label>
            <input
              type="number"
              value={input.riskPercentage}
              onChange={(e) => handleInputChange("riskPercentage", parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter risk percentage"
              min="0"
              max="100"
              step="0.1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Entry Price ($)
            </label>
            <input
              type="number"
              value={input.entryPrice}
              onChange={(e) => handleInputChange("entryPrice", parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter entry price"
              min="0"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Stop-Loss Price ($)
            </label>
            <input
              type="number"
              value={input.stopLossPrice}
              onChange={(e) => handleInputChange("stopLossPrice", parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter stop-loss price"
              min="0"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Account Mode
            </label>
            <select
              value={input.accountMode}
              onChange={(e) => handleInputChange("accountMode", e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="USD">USD</option>
              <option value="CRYPTO">Crypto</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Leverage (x)
            </label>
            <input
              type="number"
              value={input.leverage}
              onChange={(e) => handleInputChange("leverage", parseFloat(e.target.value) || 1)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter leverage"
              min="1"
              step="0.1"
            />
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-gray-300 mb-4">Calculated Results</h4>

          {result ? (
            <div className="space-y-4">
              <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Position Size (Tokens)</span>
                  <span className="text-2xl font-bold text-blue-400">
                    {result.positionSizeInTokens.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Position Value (USD)</span>
                  <span className="text-xl font-semibold text-white">
                    ${result.positionSizeInUSD.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Risk Amount (USD)</span>
                  <span className="text-xl font-semibold text-red-400">
                    ${result.riskAmountUSD.toFixed(2)}
                  </span>
                </div>
                {result.riskAmountInTokens && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Risk Amount (Tokens)</span>
                    <span className="text-lg text-gray-300">
                      {result.riskAmountInTokens.toFixed(4)}
                    </span>
                  </div>
                )}
              </div>

              {input.leverage && input.leverage > 1 && (
                <>
                  <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-400">Required Margin</span>
                      <span className="text-xl font-semibold text-yellow-400">
                        ${result.requiredMargin?.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Liquidation Price</span>
                      <span className="text-lg text-red-400">
                        ${result.liquidationPrice?.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-yellow-900/30 border border-yellow-600 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <svg className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <p className="text-sm text-yellow-200">
                        Trading with {input.leverage}x leverage increases both potential profits and losses. 
                        Liquidation may occur if price reaches ${result.liquidationPrice?.toFixed(2)}.
                      </p>
                    </div>
                  </div>
                </>
              )}

              <div className="bg-blue-900/30 border border-blue-600 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-blue-200">
                    This position size ensures you risk exactly ${result.riskAmountUSD.toFixed(2)} 
                    ({input.riskPercentage}% of your ${input.accountBalance} account) if stopped out.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-700 rounded-lg p-8 border border-gray-600 text-center">
              <svg className="w-16 h-16 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <p className="text-gray-400">Enter your parameters to calculate position size</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
