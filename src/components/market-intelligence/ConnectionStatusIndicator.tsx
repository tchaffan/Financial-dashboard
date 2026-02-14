"use client";

import React, { useEffect, useState } from 'react';
import { useStore, type ConnectionStatus } from '../../lib/store';
import Badge from '../ui/Badge';

export interface ConnectionStatusIndicatorProps {
  showLatency?: boolean;
  showDetails?: boolean;
  className?: string;
}

const statusConfig: Record<ConnectionStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'info' | 'gray'; icon: string }> = {
  connected: {
    label: 'Connected',
    variant: 'success',
    icon: '●',
  },
  connecting: {
    label: 'Connecting...',
    variant: 'warning',
    icon: '○',
  },
  disconnected: {
    label: 'Disconnected',
    variant: 'gray',
    icon: '○',
  },
  error: {
    label: 'Connection Error',
    variant: 'danger',
    icon: '●',
  },
};

export default function ConnectionStatusIndicator({
  showLatency = true,
  showDetails = false,
  className = '',
}: ConnectionStatusIndicatorProps) {
  const connectionStatus = useStore((state) => state.connectionStatus);
  const lastUpdate = useStore((state) => state.lastUpdate);
  const [currentTime, setCurrentTime] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    return Date.now();
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const config = statusConfig[connectionStatus];
  const latency = lastUpdate > 0 ? currentTime - lastUpdate : null;

  const formatLatency = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const getLatencyColor = (ms: number) => {
    if (ms < 100) return 'text-green-400';
    if (ms < 500) return 'text-yellow-400';
    if (ms < 1000) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Status Badge */}
      <Badge variant={config.variant} dot>
        <span className="mr-1">{config.icon}</span>
        {config.label}
      </Badge>

      {/* Latency Display */}
      {showLatency && connectionStatus === 'connected' && latency !== null && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-400">Latency:</span>
          <span className={getLatencyColor(latency)}>
            {formatLatency(latency)}
          </span>
        </div>
      )}

      {/* Detailed Status */}
      {showDetails && (
        <div className="flex items-center gap-4 text-sm">
          <div>
            <span className="text-gray-400">Status:</span>
            <span className="ml-1 text-white">{connectionStatus}</span>
          </div>
          {lastUpdate > 0 && (
            <div>
              <span className="text-gray-400">Last Update:</span>
              <span className="ml-1 text-white">
                {new Date(lastUpdate).toLocaleTimeString()}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Compact version for use in headers
export function CompactConnectionStatus({ className = '' }: { className?: string }) {
  const connectionStatus = useStore((state) => state.connectionStatus);
  const config = statusConfig[connectionStatus];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className={`text-lg ${connectionStatus === 'connected' ? 'text-green-400' : connectionStatus === 'error' ? 'text-red-400' : 'text-gray-400'}`}>
        {config.icon}
      </span>
      <span className="text-sm text-gray-400">{config.label}</span>
    </div>
  );
}

// Status bar component
export function ConnectionStatusBar({ className = '' }: { className?: string }) {
  const connectionStatus = useStore((state) => state.connectionStatus);
  const lastUpdate = useStore((state) => state.lastUpdate);
  const config = statusConfig[connectionStatus];

  return (
    <div className={`bg-gray-800 border-t border-gray-700 px-4 py-2 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400' : connectionStatus === 'error' ? 'bg-red-400' : 'bg-gray-400'}`} />
            <span className="text-sm text-gray-300">{config.label}</span>
          </div>
          {lastUpdate > 0 && (
            <div className="text-sm text-gray-400">
              Last update: {new Date(lastUpdate).toLocaleTimeString()}
            </div>
          )}
        </div>
        <div className="text-xs text-gray-500">
          Trading Platform v1.0
        </div>
      </div>
    </div>
  );
}
