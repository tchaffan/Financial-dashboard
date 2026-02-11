"use client";

import React, { useState, useMemo } from "react";
import {
  RiskRewardInput,
  RiskRewardResult,
  RiskRewardAnalysis,
} from "@/types/risk-management";

interface RiskRewardRatioToolsProps {
  onCalculate?: (result: RiskRewardAnalysis) => void;
}

export default function RiskRewardRatioTools({
  onCalculate,
}: RiskRewardRatioToolsProps) {
  const [input, setInput] = useState<RiskRewardInput>({
    entryPrice: 0,
    stopLossPrice: 0,
    takeProfitPrice: 0,
    additionalTargets: [],
  });

  const [newTarget, setNewTarget] = useState("");

  const result = useMemo<RiskRewardResult | null>(() => {
    const { entryPrice, stopLossPrice, takeProfitPrice, additionalTargets } = input;

    // Validate inputs
    if (entryPrice <= 0 || stopLossPrice <= 0 || takeProfitPrice <= 0) {
      return null;
    }

    // Calculate risk amount (distance from entry to stop-loss)
    const riskAmount = Math.abs(entryPrice - stopLossPrice);

    // Calculate reward amount (distance from entry to take-profit)
    const rewardAmount = Math.abs(takeProfitPrice - entryPrice);

    // Calculate risk/reward ratio
    const ratio = riskAmount > 0 ? rewardAmount / riskAmount : 0;

    // Calculate breakeven win rate
    const breakevenWinRate = ratio > 0 ? 100 / (1 + ratio) : 100;

    // Analyze all targets
    const allTargets = [takeProfitPrice, ...(additionalTargets || [])];
    const targets = allTargets.map((price) => {
      const distancePercent = ((price - entryPrice) / entryPrice) * 100;
      const rewardUSD = Math.abs(price - entryPrice);
      const targetRatio = riskAmount > 0 ? rewardUSD / riskAmount : 0;
      
      return {
        price,
        distancePercent,
        rewardUSD,
        ratio: targetRatio,
      };
    });

    // Determine assessment
    let assessment: "favorable" | "acceptable" | "risky" | "unfavorable";
    if (ratio >= 3) {
      assessment = "favorable";
    } else if (ratio >= 2) {
      assessment = "acceptable";
    } else if (ratio >= 1) {
      assessment = "risky";
    } else {
      assessment = "unfavorable";
    }

    return {
      entryPrice,
      stopLossPrice,
      takeProfitPrice,
      riskAmount,
      rewardAmount,
      ratio,
      breakevenWinRate,
      targets,
      assessment,
    };
  }, [input]);

  // Call onCalculate when result changes
  React.useEffect(() => {
    if (result) {
      const analysis: RiskRewardAnalysis = {
        input,
        result,
        calculatedAt: new Date(),
      };
      onCalculate?.(analysis);
    }
  }, [result, input, onCalculate]);

  const handleInputChange = (field: keyof RiskRewardInput, value: any) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  const addAdditionalTarget = () => {
    const price = parseFloat(newTarget);
    if (price > 0 && !input.additionalTargets?.includes(price)) {
      setInput((prev) => ({
        ...prev,
        additionalTargets: [...(prev.additionalTargets || []), price].sort((a, b) => a - b),
      }));
      setNewTarget("");
    }
  };

  const removeAdditionalTarget = (price: number) => {
    setInput((prev) => ({
      ...prev,
      additionalTargets: prev.additionalTargets?.filter((p) => p !== price) || [],
    }));
  };

  const getAssessmentColor = (assessment: string) => {
    switch (assessment) {
      case "favorable":
        return "text-green-400 bg-green-900/30 border-green-600";
      case "acceptable":
        return "text-blue-400 bg-blue-900/30 border-blue-600";
      case "risky":
        return "text-yellow-400 bg-yellow-900/30 border-yellow-600";
      case "unfavorable":
        return "text-red-400 bg-red-900/30 border-red-600";
      default:
        return "text-gray-400 bg-gray-700 border-gray-600";
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Risk/Reward Ratio Calculator
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-gray-300 mb-4">Price Levels</h4>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Entry Price ($)
            </label>
            <input
              type="number"
              value={input.entryPrice}
              onChange={(e) => handleInputChange("entryPrice", parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter stop-loss price"
              min="0"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Primary Take-Profit Price ($)
            </label>
            <input
              type="number"
              value={input.takeProfitPrice}
              onChange={(e) => handleInputChange("takeProfitPrice", parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter take-profit price"
              min="0"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Additional Take-Profit Targets
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="number"
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Add target price"
                min="0"
                step="0.01"
                onKeyPress={(e) => e.key === "Enter" && addAdditionalTarget()}
              />
              <button
                onClick={addAdditionalTarget}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
              >
                Add
              </button>
            </div>
            {input.additionalTargets && input.additionalTargets.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {input.additionalTargets.map((target) => (
                  <span
                    key={target}
                    className="inline-flex items-center gap-1 bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-sm"
                  >
                    ${target.toFixed(2)}
                    <button
                      onClick={() => removeAdditionalTarget(target)}
                      className="text-gray-400 hover:text-red-400"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-gray-300 mb-4">Analysis Results</h4>

          {result ? (
            <div className="space-y-4">
              {/* Main Ratio Display */}
              <div className={`rounded-lg p-4 border ${getAssessmentColor(result.assessment)}`}>
                <div className="text-center">
                  <div className="text-sm font-medium mb-1">Risk/Reward Ratio</div>
                  <div className="text-4xl font-bold mb-2">
                    1:{result.ratio.toFixed(2)}
                  </div>
                  <div className="text-sm font-medium capitalize">
                    {result.assessment}
                  </div>
                </div>
              </div>

              {/* Risk and Reward Breakdown */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                  <div className="text-sm text-gray-400 mb-1">Risk Amount</div>
                  <div className="text-xl font-bold text-red-400">
                    ${result.riskAmount.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {((result.riskAmount / result.entryPrice) * 100).toFixed(2)}%
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                  <div className="text-sm text-gray-400 mb-1">Reward Amount</div>
                  <div className="text-xl font-bold text-green-400">
                    ${result.rewardAmount.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {((result.rewardAmount / result.entryPrice) * 100).toFixed(2)}%
                  </div>
                </div>
              </div>

              {/* Breakeven Win Rate */}
              <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Breakeven Win Rate</span>
                  <span className="text-2xl font-bold text-blue-400">
                    {result.breakevenWinRate.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-2 bg-gray-600 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${result.breakevenWinRate}%` }}
                  />
                </div>
              </div>

              {/* Target Analysis */}
              {result.targets.length > 1 && (
                <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                  <div className="text-sm font-semibold text-gray-300 mb-3">Target Analysis</div>
                  <div className="space-y-2">
                    {result.targets.map((target, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center text-sm"
                      >
                        <span className="text-gray-400">
                          {index === 0 ? "Primary" : `Target ${index + 1}`}
                        </span>
                        <span className="text-white">${target.price.toFixed(2)}</span>
                        <span className={target.distancePercent >= 0 ? "text-green-400" : "text-red-400"}>
                          {target.distancePercent >= 0 ? "+" : ""}
                          {target.distancePercent.toFixed(2)}%
                        </span>
                        <span className="text-purple-400">1:{target.ratio.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tips */}
              <div className="bg-blue-900/30 border border-blue-600 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-blue-200">
                    You need to win at least {result.breakevenWinRate.toFixed(1)}% of trades to break even. 
                    Aim for ratios of 1:2 or higher for sustainable trading.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-700 rounded-lg p-8 border border-gray-600 text-center">
              <svg className="w-16 h-16 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-gray-400">Enter price levels to calculate risk/reward ratio</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
