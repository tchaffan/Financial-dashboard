"use client";

import React, { useEffect, useState, useCallback } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Card from './ui/Card';
import Badge from './ui/Badge';

export interface KeyboardShortcut {
  key: string;
  description: string;
  action: () => void;
  category?: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
}

export interface KeyboardShortcutsProps {
  shortcuts: KeyboardShortcut[];
  className?: string;
  showHelpKey?: string;
}

export default function KeyboardShortcuts({
  shortcuts,
  className = '',
  showHelpKey = '?',
}: KeyboardShortcutsProps) {
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [activeShortcut, setActiveShortcut] = useState<string | null>(null);

  // Format key combination for display
  const formatKeyCombo = (shortcut: KeyboardShortcut): string => {
    const parts: string[] = [];
    if (shortcut.ctrl) parts.push('Ctrl');
    if (shortcut.meta) parts.push('Cmd');
    if (shortcut.shift) parts.push('Shift');
    if (shortcut.alt) parts.push('Alt');
    parts.push(shortcut.key.toUpperCase());
    return parts.join(' + ');
  };

  // Handle keyboard events
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Check if user is typing in an input field
    const target = event.target as HTMLElement;
    const isInputField = 
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable;

    // Show help
    if (event.key === showHelpKey && !isInputField) {
      event.preventDefault();
      setIsHelpOpen(prev => !prev);
      return;
    }

    // Close help on Escape
    if (event.key === 'Escape' && isHelpOpen) {
      setIsHelpOpen(false);
      return;
    }

    // Find matching shortcut
    const matchingShortcut = shortcuts.find(shortcut => {
      if (isInputField && !shortcut.category?.includes('Global')) {
        return false;
      }

      return (
        shortcut.key.toLowerCase() === event.key.toLowerCase() &&
        !!shortcut.ctrl === event.ctrlKey &&
        !!shortcut.shift === event.shiftKey &&
        !!shortcut.alt === event.altKey &&
        !!shortcut.meta === event.metaKey
      );
    });

    if (matchingShortcut) {
      event.preventDefault();
      setActiveShortcut(matchingShortcut.key);
      matchingShortcut.action();
      
      // Clear active shortcut after a short delay
      setTimeout(() => setActiveShortcut(null), 200);
    }
  }, [shortcuts, showHelpKey, isHelpOpen]);

  // Register keyboard event listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Group shortcuts by category
  const groupedShortcuts = shortcuts.reduce((acc, shortcut) => {
    const category = shortcut.category || 'General';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(shortcut);
    return acc;
  }, {} as Record<string, KeyboardShortcut[]>);

  return (
    <>
      {/* Help button */}
      <div className={`fixed bottom-4 right-4 z-40 ${className}`}>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setIsHelpOpen(true)}
          className="opacity-70 hover:opacity-100 transition-opacity"
        >
          <kbd className="px-2 py-1 bg-gray-700 rounded text-xs font-mono">
            {showHelpKey}
          </kbd>
          <span className="ml-2">Shortcuts</span>
        </Button>
      </div>

      {/* Help modal */}
      <Modal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        title="Keyboard Shortcuts"
        size="lg"
      >
        <div className="space-y-6">
          {Object.entries(groupedShortcuts).map(([category, categoryShortcuts]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                <Badge variant="info" size="sm">{category}</Badge>
              </h3>
              <div className="space-y-2">
                {categoryShortcuts.map((shortcut, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                      activeShortcut === shortcut.key
                        ? 'bg-blue-500/20 border border-blue-500/50'
                        : 'bg-gray-700/30'
                    }`}
                  >
                    <span className="text-gray-300">{shortcut.description}</span>
                    <kbd className="px-3 py-1.5 bg-gray-800 border border-gray-600 rounded text-sm font-mono text-gray-200">
                      {formatKeyCombo(shortcut)}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-4 border-t border-gray-700">
            <p className="text-sm text-gray-400">
              Press <kbd className="px-2 py-1 bg-gray-700 rounded text-xs font-mono">Esc</kbd> to close this help
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}

// Hook for managing keyboard shortcuts
export function useKeyboardShortcuts() {
  const [shortcuts, setShortcuts] = useState<KeyboardShortcut[]>([]);

  const addShortcut = useCallback((shortcut: KeyboardShortcut) => {
    setShortcuts(prev => [...prev, shortcut]);
  }, []);

  const removeShortcut = useCallback((key: string) => {
    setShortcuts(prev => prev.filter(s => s.key !== key));
  }, []);

  const clearShortcuts = useCallback(() => {
    setShortcuts([]);
  }, []);

  return {
    shortcuts,
    addShortcut,
    removeShortcut,
    clearShortcuts,
  };
}

// Predefined shortcuts for trading platform
export const tradingPlatformShortcuts: KeyboardShortcut[] = [
  // Navigation
  {
    key: '1',
    description: 'Go to Dashboard',
    action: () => console.log('Navigate to Dashboard'),
    category: 'Navigation',
  },
  {
    key: '2',
    description: 'Go to Market Intelligence',
    action: () => console.log('Navigate to Market Intelligence'),
    category: 'Navigation',
  },
  {
    key: '3',
    description: 'Go to Technical Analysis',
    action: () => console.log('Navigate to Technical Analysis'),
    category: 'Navigation',
  },
  {
    key: '4',
    description: 'Go to Risk Management',
    action: () => console.log('Navigate to Risk Management'),
    category: 'Navigation',
  },
  {
    key: '5',
    description: 'Go to Performance Analytics',
    action: () => console.log('Navigate to Performance Analytics'),
    category: 'Navigation',
  },

  // Trading
  {
    key: 'b',
    description: 'Quick Buy',
    action: () => console.log('Quick Buy'),
    category: 'Trading',
  },
  {
    key: 's',
    description: 'Quick Sell',
    action: () => console.log('Quick Sell'),
    category: 'Trading',
  },
  {
    key: 'c',
    description: 'Close Position',
    action: () => console.log('Close Position'),
    category: 'Trading',
  },
  {
    key: 'Enter',
    description: 'Execute Order',
    action: () => console.log('Execute Order'),
    category: 'Trading',
  },

  // Chart
  {
    key: 't',
    description: 'Toggle Drawing Tools',
    action: () => console.log('Toggle Drawing Tools'),
    category: 'Chart',
  },
  {
    key: 'i',
    description: 'Toggle Indicators',
    action: () => console.log('Toggle Indicators'),
    category: 'Chart',
  },
  {
    key: 'r',
    description: 'Reset Chart',
    action: () => console.log('Reset Chart'),
    category: 'Chart',
  },
  {
    key: 'z',
    ctrl: true,
    description: 'Undo Drawing',
    action: () => console.log('Undo Drawing'),
    category: 'Chart',
  },

  // Timeframes
  {
    key: 'm',
    description: '1 Minute Timeframe',
    action: () => console.log('1M Timeframe'),
    category: 'Timeframes',
  },
  {
    key: 'h',
    description: '1 Hour Timeframe',
    action: () => console.log('1H Timeframe'),
    category: 'Timeframes',
  },
  {
    key: 'd',
    description: 'Daily Timeframe',
    action: () => console.log('1D Timeframe'),
    category: 'Timeframes',
  },
  {
    key: 'w',
    description: 'Weekly Timeframe',
    action: () => console.log('1W Timeframe'),
    category: 'Timeframes',
  },

  // Global
  {
    key: 'f',
    description: 'Search',
    action: () => console.log('Open Search'),
    category: 'Global',
  },
  {
    key: 'k',
    ctrl: true,
    description: 'Command Palette',
    action: () => console.log('Open Command Palette'),
    category: 'Global',
  },
  {
    key: 'Escape',
    description: 'Close Modal / Cancel',
    action: () => console.log('Close/Cancel'),
    category: 'Global',
  },
  {
    key: 'l',
    ctrl: true,
    description: 'Toggle Dark/Light Mode',
    action: () => console.log('Toggle Theme'),
    category: 'Global',
  },
];
