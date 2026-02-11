"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { DrawingTool } from "@/lib/utils/constants";
import Button from "@/components/ui/Button";
import Tooltip from "@/components/ui/Tooltip";

export interface DrawingToolbarProps {
  tools?: Array<{ value: DrawingTool; label: string; icon: string }>;
  selectedTool?: DrawingTool;
  onToolSelect?: (tool: DrawingTool) => void;
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
  showLabels?: boolean;
  className?: string;
}

const DEFAULT_TOOLS = [
  { value: "trendline" as DrawingTool, label: "Trendline", icon: "📏" },
  { value: "horizontal" as DrawingTool, label: "Horizontal Line", icon: "➖" },
  { value: "vertical" as DrawingTool, label: "Vertical Line", icon: "│" },
  { value: "rectangle" as DrawingTool, label: "Rectangle", icon: "⬜" },
  { value: "fibonacci" as DrawingTool, label: "Fibonacci", icon: "📊" },
  { value: "pitchfork" as DrawingTool, label: "Pitchfork", icon: "🔱" },
  { value: "gann" as DrawingTool, label: "Gann", icon: "📐" },
  { value: "elliott" as DrawingTool, label: "Elliott Wave", icon: "🌊" },
  { value: "text" as DrawingTool, label: "Text", icon: "📝" },
  { value: "arrow" as DrawingTool, label: "Arrow", icon: "➡️" },
  { value: "brush" as DrawingTool, label: "Brush", icon: "🖌️" },
  { value: "eraser" as DrawingTool, label: "Eraser", icon: "🧹" },
  { value: "measure" as DrawingTool, label: "Measure", icon: "📏" },
  { value: "crosshair" as DrawingTool, label: "Crosshair", icon: "✚" },
  { value: "zoom" as DrawingTool, label: "Zoom", icon: "🔍" },
  { value: "pan" as DrawingTool, label: "Pan", icon: "✋" },
];

export default function DrawingToolbar({
  tools = DEFAULT_TOOLS,
  selectedTool,
  onToolSelect,
  orientation = "horizontal",
  size = "md",
  showLabels = false,
  className,
}: DrawingToolbarProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const sizeClasses = {
    sm: "p-1",
    md: "p-2",
    lg: "p-3",
  };

  const buttonSizeClasses = {
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-base",
    lg: "w-12 h-12 text-lg",
  };

  const orientationClasses = {
    horizontal: "flex-row",
    vertical: "flex-col",
  };

  return (
    <div
      className={cn(
        "bg-gray-900 border border-gray-800 rounded-lg shadow-lg",
        orientationClasses[orientation],
        sizeClasses[size],
        className
      )}
    >
      {tools.map((tool) => (
        <Tooltip key={tool.value} content={showLabels ? undefined : tool.label}>
          <Button
            variant={selectedTool === tool.value ? "primary" : "ghost"}
            size={size}
            onClick={() => onToolSelect?.(tool.value)}
            className={cn(
              buttonSizeClasses[size],
              "flex items-center justify-center gap-2",
              selectedTool === tool.value && "ring-2 ring-blue-500"
            )}
          >
            <span>{tool.icon}</span>
            {showLabels && <span className="text-xs">{tool.label}</span>}
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}

// Drawing Properties Panel
export interface DrawingPropertiesProps {
  color?: string;
  lineWidth?: number;
  lineStyle?: "solid" | "dashed" | "dotted";
  opacity?: number;
  showFill?: boolean;
  fillColor?: string;
  onColorChange?: (color: string) => void;
  onLineWidthChange?: (width: number) => void;
  onLineStyleChange?: (style: "solid" | "dashed" | "dotted") => void;
  onOpacityChange?: (opacity: number) => void;
  onShowFillChange?: (show: boolean) => void;
  onFillColorChange?: (color: string) => void;
  className?: string;
}

export function DrawingProperties({
  color = "#3b82f6",
  lineWidth = 2,
  lineStyle = "solid",
  opacity = 100,
  showFill = false,
  fillColor = "#3b82f6",
  onColorChange,
  onLineWidthChange,
  onLineStyleChange,
  onOpacityChange,
  onShowFillChange,
  onFillColorChange,
  className,
}: DrawingPropertiesProps) {
  const COLORS = [
    "#3b82f6", // blue
    "#22c55e", // green
    "#ef4444", // red
    "#f59e0b", // yellow
    "#8b5cf6", // purple
    "#ec4899", // pink
    "#06b6d4", // cyan
    "#ffffff", // white
    "#9ca3af", // gray
    "#000000", // black
  ];

  const LINE_STYLES = [
    { value: "solid", label: "Solid" },
    { value: "dashed", label: "Dashed" },
    { value: "dotted", label: "Dotted" },
  ] as const;

  return (
    <div className={cn("bg-gray-900 border border-gray-800 rounded-lg p-4 space-y-4", className)}>
      {/* Color */}
      <div>
        <label className="block text-xs text-gray-400 mb-2">Color</label>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => onColorChange?.(c)}
              className={cn(
                "w-6 h-6 rounded-full border-2 transition-all",
                color === c ? "border-white scale-110" : "border-gray-700"
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* Line Width */}
      <div>
        <label className="block text-xs text-gray-400 mb-2">
          Line Width: {lineWidth}px
        </label>
        <input
          type="range"
          min="1"
          max="10"
          value={lineWidth}
          onChange={(e) => onLineWidthChange?.(parseInt(e.target.value))}
          className="w-full"
        />
      </div>

      {/* Line Style */}
      <div>
        <label className="block text-xs text-gray-400 mb-2">Line Style</label>
        <div className="flex gap-2">
          {LINE_STYLES.map((style) => (
            <button
              key={style.value}
              onClick={() => onLineStyleChange?.(style.value)}
              className={cn(
                "px-3 py-1 text-xs rounded border transition-all",
                lineStyle === style.value
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700"
              )}
            >
              {style.label}
            </button>
          ))}
        </div>
      </div>

      {/* Opacity */}
      <div>
        <label className="block text-xs text-gray-400 mb-2">
          Opacity: {opacity}%
        </label>
        <input
          type="range"
          min="0"
          max="100"
          value={opacity}
          onChange={(e) => onOpacityChange?.(parseInt(e.target.value))}
          className="w-full"
        />
      </div>

      {/* Fill */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs text-gray-400">Fill</label>
          <button
            onClick={() => onShowFillChange?.(!showFill)}
            className={cn(
              "w-10 h-5 rounded-full transition-all",
              showFill ? "bg-blue-600" : "bg-gray-700"
            )}
          >
            <div
              className={cn(
                "w-4 h-4 bg-white rounded-full transition-all",
                showFill ? "translate-x-5" : "translate-x-0.5"
              )}
            />
          </button>
        </div>
        {showFill && (
          <div className="flex flex-wrap gap-2 mt-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => onFillColorChange?.(c)}
                className={cn(
                  "w-6 h-6 rounded-full border-2 transition-all",
                  fillColor === c ? "border-white scale-110" : "border-gray-700"
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Drawing Actions Toolbar
export interface DrawingActionsProps {
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onClear?: () => void;
  onSave?: () => void;
  onLoad?: () => void;
  className?: string;
}

export function DrawingActions({
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  onClear,
  onSave,
  onLoad,
  className,
}: DrawingActionsProps) {
  return (
    <div className={cn("flex gap-2", className)}>
      <Tooltip content="Undo">
        <Button
          variant="ghost"
          size="sm"
          onClick={onUndo}
          disabled={!canUndo}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
        </Button>
      </Tooltip>

      <Tooltip content="Redo">
        <Button
          variant="ghost"
          size="sm"
          onClick={onRedo}
          disabled={!canRedo}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
          </svg>
        </Button>
      </Tooltip>

      <div className="w-px bg-gray-700" />

      <Tooltip content="Clear All">
        <Button variant="ghost" size="sm" onClick={onClear}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </Button>
      </Tooltip>

      <Tooltip content="Save">
        <Button variant="ghost" size="sm" onClick={onSave}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
          </svg>
        </Button>
      </Tooltip>

      <Tooltip content="Load">
        <Button variant="ghost" size="sm" onClick={onLoad}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </Button>
      </Tooltip>
    </div>
  );
}
