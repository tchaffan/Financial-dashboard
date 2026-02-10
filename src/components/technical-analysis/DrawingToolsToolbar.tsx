"use client";

import { useState, useRef } from "react";
import {
  Pencil,
  Trash2,
  Save,
  Download,
  Upload,
  Copy,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Settings,
  ChevronDown,
  ChevronUp,
  Grid3X3,
  Type,
  Tag,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
  Waves,
  Box,
  Triangle,
  ArrowRight,
  Circle,
  Square,
} from "lucide-react";
import type {
  DrawingTool,
  DrawingTemplate,
  SavedDrawings,
  DrawingStyle,
  DrawingToolType,
} from "@/types/technical-analysis";
import {
  mockDrawingTemplates,
  mockSavedDrawings,
} from "@/lib/mock-data/technical-analysis";

interface DrawingToolsToolbarProps {
  symbol?: string;
  onDrawingChange?: (drawings: DrawingTool[]) => void;
}

const toolIcons: Record<DrawingToolType, React.ReactNode> = {
  trendline: <TrendingUp className="w-4 h-4" />,
  horizontal_line: <Minus className="w-4 h-4" />,
  vertical_line: <Grid3X3 className="w-4 h-4" />,
  fibonacci_retracement: <Zap className="w-4 h-4" />,
  fibonacci_extension: <Zap className="w-4 h-4" />,
  pitchfork: <Triangle className="w-4 h-4" />,
  gann_fan: <Waves className="w-4 h-4" />,
  elliott_wave: <Waves className="w-4 h-4" />,
  channel: <Box className="w-4 h-4" />,
  rectangle: <Square className="w-4 h-4" />,
  triangle: <Triangle className="w-4 h-4" />,
  parallel_channel: <Box className="w-4 h-4" />,
  resistance_zone: <TrendingDown className="w-4 h-4" />,
  support_zone: <TrendingUp className="w-4 h-4" />,
  arrow: <ArrowRight className="w-4 h-4" />,
  text: <Type className="w-4 h-4" />,
  price_label: <Tag className="w-4 h-4" />,
  time_marker: <Clock className="w-4 h-4" />,
};

const lineStyles = [
  { value: "solid", label: "Solid" },
  { value: "dashed", label: "Dashed" },
  { value: "dotted", label: "Dotted" },
];

const colorPresets = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

function getCategoryIcon(category: string) {
  switch (category) {
    case "trend":
      return <TrendingUp className="w-4 h-4" />;
    case "fibonacci":
      return <Zap className="w-4 h-4" />;
    case "gann":
      return <Waves className="w-4 h-4" />;
    case "elliott":
      return <Waves className="w-4 h-4" />;
    case "patterns":
      return <Box className="w-4 h-4" />;
    default:
      return <Pencil className="w-4 h-4" />;
  }
}

export function DrawingToolsToolbar({ symbol = "BTC", onDrawingChange }: DrawingToolsToolbarProps) {
  const [templates] = useState<DrawingTemplate[]>(mockDrawingTemplates);
  const [savedDrawings, setSavedDrawings] = useState<SavedDrawings>(mockSavedDrawings);
  const [activeTool, setActiveTool] = useState<DrawingToolType | null>(null);
  const [selectedDrawing, setSelectedDrawing] = useState<string | null>(null);
  const [currentStyle, setCurrentStyle] = useState<DrawingStyle>({
    color: "#3b82f6",
    lineWidth: 2,
    lineStyle: "solid",
    opacity: 1,
  });
  const [showToolbar, setShowToolbar] = useState(true);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSavedDrawings, setShowSavedDrawings] = useState(false);
  const [activeTab, setActiveTab] = useState<"tools" | "templates" | "saved">("tools");
  const idCounterRef = useRef(0);

  const generateId = () => {
    const newId = `drawing-${idCounterRef.current}`;
    idCounterRef.current += 1;
    return newId;
  };

  const handleStyleChange = (key: keyof DrawingStyle, value: string | number) => {
    setCurrentStyle((prev) => ({ ...prev, [key]: value }));
  };

  const applyTemplate = (template: DrawingTemplate) => {
    const newDrawing: DrawingTool = {
      id: generateId(),
      type: template.drawing.type || "trendline",
      name: template.drawing.name || template.name,
      points: [],
      style: template.drawing.style || currentStyle,
      properties: template.drawing.properties || {},
      annotations: [],
      locked: false,
      visible: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setSavedDrawings((prev) => ({
      ...prev,
      drawings: [...prev.drawings, newDrawing],
    }));

    onDrawingChange?.([...savedDrawings.drawings, newDrawing]);
    setActiveTool(newDrawing.type);
  };

  const toggleDrawingVisibility = (id: string) => {
    setSavedDrawings((prev) => ({
      ...prev,
      drawings: prev.drawings.map((d) =>
        d.id === id ? { ...d, visible: !d.visible } : d
      ),
    }));
  };

  const toggleDrawingLock = (id: string) => {
    setSavedDrawings((prev) => ({
      ...prev,
      drawings: prev.drawings.map((d) =>
        d.id === id ? { ...d, locked: !d.locked } : d
      ),
    }));
  };

  const deleteDrawing = (id: string) => {
    setSavedDrawings((prev) => ({
      ...prev,
      drawings: prev.drawings.filter((d) => d.id !== id),
    }));
    onDrawingChange?.(savedDrawings.drawings.filter((d) => d.id !== id));
  };

  const clearAllDrawings = () => {
    setSavedDrawings((prev) => ({ ...prev, drawings: [] }));
    onDrawingChange?.([]);
  };

  const visibleDrawings = savedDrawings.drawings.filter((d) => d.visible);

  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Pencil className="w-5 h-5 text-[#f59e0b]" />
          <h3 className="text-white font-semibold">Drawing Tools</h3>
          <span className="text-xs text-[#6b7280] bg-[#12121a] px-2 py-0.5 rounded">
            {visibleDrawings.length} active
          </span>
        </div>
        <button
          onClick={() => setShowToolbar(!showToolbar)}
          className="p-2 bg-[#12121a] text-[#6b7280] hover:text-white rounded-lg transition-smooth"
        >
          {showToolbar ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {showToolbar && (
        <>
          {/* Tab Navigation */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setActiveTab("tools")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth flex items-center gap-2 ${
                activeTab === "tools"
                  ? "bg-[#3b82f6] text-white"
                  : "bg-[#12121a] text-[#6b7280] hover:text-white border border-[#2a2a3a]"
              }`}
            >
              <Pencil className="w-4 h-4" />
              Tools
            </button>
            <button
              onClick={() => setActiveTab("templates")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth flex items-center gap-2 ${
                activeTab === "templates"
                  ? "bg-[#3b82f6] text-white"
                  : "bg-[#12121a] text-[#6b7280] hover:text-white border border-[#2a2a3a]"
              }`}
            >
              <Zap className="w-4 h-4" />
              Templates
            </button>
            <button
              onClick={() => setActiveTab("saved")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth flex items-center gap-2 ${
                activeTab === "saved"
                  ? "bg-[#3b82f6] text-white"
                  : "bg-[#12121a] text-[#6b7280] hover:text-white border border-[#2a2a3a]"
              }`}
            >
              <Save className="w-4 h-4" />
              Saved
            </button>
          </div>

          {/* Tools Tab */}
          {activeTab === "tools" && (
            <div className="space-y-4">
              {/* Drawing Tools Grid */}
              <div>
                <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-3">Drawing Tools</h4>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    "trendline",
                    "horizontal_line",
                    "vertical_line",
                    "rectangle",
                    "channel",
                    "triangle",
                    "parallel_channel",
                    "fibonacci_retracement",
                    "pitchfork",
                    "gann_fan",
                    "elliott_wave",
                    "resistance_zone",
                    "support_zone",
                    "text",
                    "price_label",
                    "time_marker",
                  ].map((tool) => (
                    <button
                      key={tool}
                      onClick={() => setActiveTool(tool as DrawingToolType)}
                      className={`p-3 rounded-lg border transition-smooth flex flex-col items-center gap-1 ${
                        activeTool === tool
                          ? "border-[#3b82f6] bg-[#3b82f6]/10 text-white"
                          : "border-[#2a2a3a] bg-[#12121a] text-[#6b7280] hover:text-white hover:border-[#3b82f6]/30"
                      }`}
                      title={tool.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                    >
                      {toolIcons[tool as DrawingToolType]}
                      <span className="text-xs capitalize">{tool.replace(/_/g, " ").slice(0, 6)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Style Settings */}
              <div>
                <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Style Settings
                </h4>
                <div className="bg-[#12121a] rounded-lg p-4 border border-[#2a2a3a]">
                  {/* Color Picker */}
                  <div className="mb-4">
                    <label className="text-[#6b7280] text-xs uppercase tracking-wider mb-2 block">Color</label>
                    <div className="flex gap-2">
                      {colorPresets.map((color) => (
                        <button
                          key={color}
                          onClick={() => handleStyleChange("color", color)}
                          className={`w-8 h-8 rounded-lg transition-smooth ${
                            currentStyle.color === color
                              ? "ring-2 ring-white ring-offset-2 ring-offset-[#12121a]"
                              : "hover:scale-110"
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                      <input
                        type="color"
                        value={currentStyle.color}
                        onChange={(e) => handleStyleChange("color", e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Line Width */}
                  <div className="mb-4">
                    <label className="text-[#6b7280] text-xs uppercase tracking-wider mb-2 block">
                      Line Width: {currentStyle.lineWidth}px
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={currentStyle.lineWidth}
                      onChange={(e) => handleStyleChange("lineWidth", parseInt(e.target.value))}
                      className="w-full h-2 bg-[#1f1f2e] rounded-lg appearance-none cursor-pointer accent-[#3b82f6]"
                    />
                  </div>

                  {/* Line Style */}
                  <div className="mb-4">
                    <label className="text-[#6b7280] text-xs uppercase tracking-wider mb-2 block">Line Style</label>
                    <div className="flex gap-2">
                      {lineStyles.map((style) => (
                        <button
                          key={style.value}
                          onClick={() => handleStyleChange("lineStyle", style.value)}
                          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-smooth border ${
                            currentStyle.lineStyle === style.value
                              ? "border-[#3b82f6] bg-[#3b82f6]/10 text-white"
                              : "border-[#2a2a3a] bg-[#12121a] text-[#6b7280] hover:text-white"
                          }`}
                        >
                          <div
                            className={`h-1 ${
                              style.value === "solid"
                                ? "border-t border-[currentColor]"
                                : style.value === "dashed"
                                ? "border-t-2 border-dashed border-[currentColor]"
                                : "border-t-2 border-dotted border-[currentColor]"
                            }`}
                          />
                          <span className="block mt-1">{style.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Opacity */}
                  <div>
                    <label className="text-[#6b7280] text-xs uppercase tracking-wider mb-2 block">
                      Opacity: {Math.round(currentStyle.opacity * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={currentStyle.opacity * 100}
                      onChange={(e) => handleStyleChange("opacity", parseInt(e.target.value) / 100)}
                      className="w-full h-2 bg-[#1f1f2e] rounded-lg appearance-none cursor-pointer accent-[#3b82f6]"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2">
                <button
                  onClick={clearAllDrawings}
                  className="flex-1 py-2 bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border border-[#ef4444]/30 rounded-lg text-[#ef4444] text-sm font-medium transition-smooth flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All
                </button>
              </div>
            </div>
          )}

          {/* Templates Tab */}
          {activeTab === "templates" && (
            <div>
              <h4 className="text-[#6b7280] text-xs uppercase tracking-wider mb-3">Drawing Templates</h4>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {templates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => applyTemplate(template)}
                    className="w-full text-left p-3 rounded-lg border border-[#2a2a3a] bg-[#12121a] hover:border-[#3b82f6]/30 transition-smooth"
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
          )}

          {/* Saved Drawings Tab */}
          {activeTab === "saved" && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-[#6b7280] text-xs uppercase tracking-wider">
                  Active Drawings ({savedDrawings.drawings.length})
                </h4>
                <button className="flex items-center gap-1 text-xs text-[#3b82f6] hover:underline">
                  <Upload className="w-3 h-3" />
                  Export
                </button>
              </div>

              {savedDrawings.drawings.length > 0 ? (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {savedDrawings.drawings.map((drawing) => (
                    <div
                      key={drawing.id}
                      className={`p-3 rounded-lg border transition-smooth ${
                        selectedDrawing === drawing.id
                          ? "border-[#3b82f6] bg-[#3b82f6]/10"
                          : "border-[#2a2a3a] bg-[#12121a]"
                      }`}
                      onClick={() => setSelectedDrawing(selectedDrawing === drawing.id ? null : drawing.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: drawing.style.color }}
                          />
                          <span className="text-white text-sm">{drawing.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleDrawingVisibility(drawing.id);
                            }}
                            className="p-1 text-[#6b7280] hover:text-white transition-smooth"
                          >
                            {drawing.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleDrawingLock(drawing.id);
                            }}
                            className="p-1 text-[#6b7280] hover:text-white transition-smooth"
                          >
                            {drawing.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteDrawing(drawing.id);
                            }}
                            className="p-1 text-[#6b7280] hover:text-[#ef4444] transition-smooth"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#6b7280]">
                        <span className="capitalize">{drawing.type.replace(/_/g, " ")}</span>
                        <span>•</span>
                        <span>{drawing.points.length} points</span>
                        {drawing.annotations.length > 0 && (
                          <>
                            <span>•</span>
                            <span>{drawing.annotations.length} annotations</span>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center border border-[#2a2a3a] rounded-lg">
                  <Pencil className="w-12 h-12 mx-auto mb-3 text-[#2a2a3a]" />
                  <p className="text-[#6b7280] text-sm">No drawings yet</p>
                  <p className="text-[#4b5563] text-xs mt-1">Use tools or templates to add drawings</p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
