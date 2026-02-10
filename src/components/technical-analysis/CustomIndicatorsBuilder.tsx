"use client";

import { useState, useMemo } from "react";
import {
  Settings,
  Plus,
  Trash2,
  Save,
  Download,
  Play,
  Pause,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronDown,
  Code,
  Sliders,
  Palette,
  LineChart,
  BarChart3,
  Activity,
} from "lucide-react";
import type {
  IndicatorConfig,
  IndicatorTemplate,
  IndicatorParameter,
} from "@/types/technical-analysis";
import {
  mockIndicatorTemplates,
  mockCustomIndicators,
  mockPriceData,
} from "@/lib/mock-data/technical-analysis";

interface CustomIndicatorsBuilderProps {
  symbol?: string;
}

function getCategoryIcon(category: string) {
  switch (category) {
    case "trend":
      return <LineChart className="w-4 h-4 text-[#3b82f6]" />;
    case "momentum":
      return <Activity className="w-4 h-4 text-[#8b5cf6]" />;
    case "volatility":
      return <BarChart3 className="w-4 h-4 text-[#f59e0b]" />;
    case "volume":
      return <Sliders className="w-4 h-4 text-[#10b981]" />;
    default:
      return <Code className="w-4 h-4 text-[#6b7280]" />;
  }
}

function formatValue(value: number): string {
  if (value >= 1000) return value.toLocaleString();
  if (value >= 1) return value.toFixed(2);
  return value.toFixed(6);
}

export function CustomIndicatorsBuilder({ symbol = "BTC" }: CustomIndicatorsBuilderProps) {
  const [templates] = useState<IndicatorTemplate[]>(mockIndicatorTemplates);
  const [savedIndicators, setSavedIndicators] = useState<IndicatorConfig[]>(mockCustomIndicators);
  const [selectedTemplate, setSelectedTemplate] = useState<IndicatorTemplate | null>(null);
  const [parameters, setParameters] = useState<Record<string, number | boolean | string>>({});
  const [showPreview, setShowPreview] = useState(true);
  const [activeTab, setActiveTab] = useState<"templates" | "custom">("templates");
  const [savedTab, setSavedTab] = useState<"saved" | "builder">("saved");

  const initializeTemplate = (template: IndicatorTemplate) => {
    setSelectedTemplate(template);
    const initialParams: Record<string, number | boolean | string> = {};
    template.parameters.forEach((param) => {
      initialParams[param.name] = param.defaultValue;
    });
    setParameters(initialParams);
  };

  const handleParameterChange = (name: string, value: number | boolean | string) => {
    setParameters((prev) => ({ ...prev, [name]: value }));
  };

  const generateIndicatorValues = useMemo(() => {
    if (!selectedTemplate) return [];

    return mockPriceData.map((candle, index) => {
      let value = 0;
      const period = (parameters.period as number) || 14;

      // Simulate indicator calculation
      if (selectedTemplate.id === "ma-cross") {
        const fastPeriod = (parameters.fastPeriod as number) || 9;
        const slowPeriod = (parameters.slowPeriod as number) || 21;
        value = (candle.close * (fastPeriod / slowPeriod)) + (Math.sin(index / period) * 100);
      } else if (selectedTemplate.id === "rsi-divergence") {
        value = 50 + Math.sin(index / period) * 30;
      } else if (selectedTemplate.id === "bb-squeeze") {
        value = candle.close - 65000 + Math.sin(index / period) * 200;
      } else if (selectedTemplate.id === "macd-classic") {
        value = Math.sin(index / period) * 50;
      } else if (selectedTemplate.id === "stochastic") {
        value = 50 + Math.sin(index / period) * 40;
      } else {
        value = Math.sin(index / period) * 100;
      }

      return {
        timestamp: candle.timestamp,
        value: Math.max(-100, Math.min(100, value)),
      };
    });
  }, [selectedTemplate, parameters]);

  const getIndicatorRange = () => {
    if (generateIndicatorValues.length === 0) return { min: 0, max: 100 };
    const values = generateIndicatorValues.map((v) => v.value);
    return { min: Math.min(...values), max: Math.max(...values) };
  };

  const saveIndicator = () => {
    if (!selectedTemplate) return;

    const newIndicator: IndicatorConfig = {
      id: `custom-${Date.now()}`,
      name: `Custom ${selectedTemplate.name}`,
      description: `User created ${selectedTemplate.name} indicator`,
      formula: {
        expression: selectedTemplate.formula || "Custom formula",
        variables: [{ name: "close", description: "Closing Price", source: "price" }],
        operators: ["-", "+"],
        functions: ["SMA"],
      },
      parameters: selectedTemplate.parameters.map((p) => ({
        ...p,
        defaultValue: parameters[p.name] ?? p.defaultValue,
      })),
      visualization: {
        type: "line",
        colors: { primary: "#3b82f6", secondary: "#10b981" },
        lineWidth: 2,
        opacity: 1,
        panel: "main",
      },
      isCustom: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setSavedIndicators((prev) => [...prev, newIndicator]);
    setSelectedTemplate(null);
    setSavedTab("saved");
  };

  const deleteIndicator = (id: string) => {
    setSavedIndicators((prev) => prev.filter((i) => i.id !== id));
  };

  const renderParameterInput = (param: IndicatorParameter) => {
    const value = parameters[param.name] ?? param.defaultValue;

    if (param.type === "number") {
      return (
        <div key={param.name} className="mb-4">
          <label className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-2">
            <Sliders className="w-3 h-3" />
            {param.displayName}
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={param.min || 1}
              max={param.max || 100}
              step={param.step || 1}
              value={value as number}
              onChange={(e) => handleParameterChange(param.name, parseFloat(e.target.value))}
              className="flex-1 h-2 bg-[#1f1f2e] rounded-lg appearance-none cursor-pointer accent-[#3b82f6]"
            />
            <input
              type="number"
              value={value as number}
              onChange={(e) => handleParameterChange(param.name, parseFloat(e.target.value))}
              className="w-20 bg-[#12121a] border border-[#2a2a3a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#3b82f6]"
            />
          </div>
        </div>
      );
    }

    if (param.type === "boolean") {
      return (
        <div key={param.name} className="mb-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value as boolean}
              onChange={(e) => handleParameterChange(param.name, e.target.checked)}
              className="w-4 h-4 rounded border-[#2a2a3a] bg-[#12121a] text-[#3b82f6] focus:ring-[#3b82f6]"
            />
            <span className="text-white text-sm">{param.displayName}</span>
          </label>
        </div>
      );
    }

    if (param.type === "select" && param.options) {
      return (
        <div key={param.name} className="mb-4">
          <label className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-2">
            <Palette className="w-3 h-3" />
            {param.displayName}
          </label>
          <select
            value={value as string}
            onChange={(e) => handleParameterChange(param.name, e.target.value)}
            className="w-full bg-[#12121a] border border-[#2a2a3a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#3b82f6]"
          >
            {param.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#3b82f6]" />
          <h3 className="text-white font-semibold">Custom Indicators Builder</h3>
        </div>
        <button
          onClick={() => setShowPreview(!showPreview)}
          className={`p-2 rounded-lg transition-smooth ${
            showPreview ? "bg-[#3b82f6] text-white" : "bg-[#12121a] text-[#6b7280] hover:text-white"
          }`}
        >
          {showPreview ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => { setActiveTab("templates"); setSelectedTemplate(null); }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-smooth flex items-center gap-2 ${
            activeTab === "templates"
              ? "bg-[#3b82f6] text-white"
              : "bg-[#12121a] text-[#6b7280] hover:text-white border border-[#2a2a3a]"
          }`}
        >
          <Code className="w-4 h-4" />
          Templates
        </button>
        <button
          onClick={() => setActiveTab("custom")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-smooth flex items-center gap-2 ${
            activeTab === "custom"
              ? "bg-[#3b82f6] text-white"
              : "bg-[#12121a] text-[#6b7280] hover:text-white border border-[#2a2a3a]"
          }`}
        >
          <LineChart className="w-4 h-4" />
          My Indicators
        </button>
      </div>

      {activeTab === "templates" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Template List */}
          <div>
            <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-3">Indicator Templates</h4>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => initializeTemplate(template)}
                  className={`w-full text-left p-3 rounded-lg border transition-smooth ${
                    selectedTemplate?.id === template.id
                      ? "border-[#3b82f6] bg-[#3b82f6]/10"
                      : "border-[#2a2a3a] bg-[#12121a] hover:border-[#3b82f6]/30"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {getCategoryIcon(template.category)}
                    <span className="text-white font-medium">{template.name}</span>
                  </div>
                  <p className="text-[#6b7280] text-xs">{template.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Parameter Editor */}
          <div>
            {selectedTemplate ? (
              <>
                <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Sliders className="w-4 h-4" />
                  {selectedTemplate.name} Settings
                </h4>
                <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
                  {selectedTemplate.parameters.map(renderParameterInput)}

                  {/* Formula Display */}
                  <div className="mt-4 pt-4 border-t border-[#2a2a3a]">
                    <label className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-2">
                      <Code className="w-3 h-3" />
                      Formula
                    </label>
                    <div className="bg-[#0a0a0f] rounded-lg p-3 font-mono text-sm text-[#10b981]">
                      {selectedTemplate.id === "ma-cross" && `SMA(close, ${parameters.fastPeriod || 9}) - SMA(close, ${parameters.slowPeriod || 21})`}
                      {selectedTemplate.id === "rsi-divergence" && `RSI(close, ${parameters.period || 14})`}
                      {selectedTemplate.id === "bb-squeeze" && `BB(close, ${parameters.period || 20}, ${parameters.stdDev || 2})`}
                      {selectedTemplate.id === "macd-classic" && `MACD(close, ${parameters.fastPeriod || 12}, ${parameters.slowPeriod || 26}, ${parameters.signalPeriod || 9})`}
                      {selectedTemplate.id === "stochastic" && `STOCH(close, ${parameters.kPeriod || 14}, ${parameters.dPeriod || 3})`}
                    </div>
                  </div>

                  {/* Save Button */}
                  <button
                    onClick={saveIndicator}
                    className="w-full mt-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-lg text-sm font-medium transition-smooth flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Indicator
                  </button>
                </div>
              </>
            ) : (
              <div className="bg-[#12121a] rounded-lg p-8 border border-[#2a2a3a] text-center">
                <Code className="w-12 h-12 mx-auto mb-3 text-[#2a2a3a]" />
                <p className="text-[#6b7280] text-sm">Select a template to begin</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Saved Indicators List */}
          <div>
            <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-3">Saved Indicators</h4>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {savedIndicators.length > 0 ? (
                savedIndicators.map((indicator) => (
                  <div
                    key={indicator.id}
                    className="p-3 bg-[#12121a] rounded-lg border border-[#2a2a3a] hover:border-[#3b82f6]/30 transition-smooth"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium">{indicator.name}</span>
                      <div className="flex items-center gap-2">
                        <button className="p-1 text-[#6b7280] hover:text-[#3b82f6] transition-smooth">
                          <Play className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteIndicator(indicator.id)}
                          className="p-1 text-[#6b7280] hover:text-[#ef4444] transition-smooth"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[#6b7280] text-xs">{indicator.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs bg-[#1f1f2e] text-[#6b7280] px-2 py-0.5 rounded">
                        {indicator.parameters.length} parameters
                      </span>
                      <span className="text-xs bg-[#1f1f2e] text-[#6b7280] px-2 py-0.5 rounded">
                        Created {indicator.createdAt?.toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center border border-[#2a2a3a] rounded-lg">
                  <LineChart className="w-12 h-12 mx-auto mb-3 text-[#2a2a3a]" />
                  <p className="text-[#6b7280] text-sm">No custom indicators saved</p>
                  <button
                    onClick={() => setActiveTab("templates")}
                    className="mt-3 text-[#3b82f6] text-sm hover:underline"
                  >
                    Create your first indicator
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Indicator Preview */}
          {showPreview && selectedTemplate && (
            <div>
              <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Preview
              </h4>
              <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a] h-[250px]">
                {/* Mini Chart Preview */}
                <div className="h-full flex items-end gap-0.5">
                  {generateIndicatorValues.slice(-50).map((point, index) => {
                    const range = getIndicatorRange();
                    const height = ((point.value - range.min) / (range.max - range.min)) * 100;
                    return (
                      <div
                        key={index}
                        className="flex-1 bg-[#3b82f6] opacity-70 hover:opacity-100 transition-all rounded-t"
                        style={{ height: `${Math.max(height, 5)}%` }}
                        title={`${point.value.toFixed(2)}`}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between mt-2 text-xs text-[#6b7280]">
                  <span>50 bars ago</span>
                  <span>Current: {generateIndicatorValues.length > 0 ? formatValue(generateIndicatorValues[generateIndicatorValues.length - 1]?.value || 0) : "N/A"}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
