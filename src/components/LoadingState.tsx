"use client";

import React from 'react';

export interface LoadingStateProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'dots' | 'pulse' | 'skeleton';
  text?: string;
  fullScreen?: boolean;
  className?: string;
}

const sizeStyles = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
};

const textSizeStyles = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
};

export default function LoadingState({
  size = 'md',
  variant = 'spinner',
  text,
  fullScreen = false,
  className = '',
}: LoadingStateProps) {
  const containerStyles = fullScreen
    ? 'fixed inset-0 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm z-50'
    : 'flex items-center justify-center';

  const renderSpinner = () => (
    <svg
      className={`animate-spin ${sizeStyles[size]} text-blue-500`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  );

  const renderDots = () => {
    const dotSize = {
      sm: 'w-1 h-1',
      md: 'w-2 h-2',
      lg: 'w-3 h-3',
      xl: 'w-4 h-4',
    };

    return (
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`${dotSize[size]} bg-blue-500 rounded-full animate-bounce`}
            style={{
              animationDelay: `${i * 0.15}s`,
              animationDuration: '0.6s',
            }}
          />
        ))}
      </div>
    );
  };

  const renderPulse = () => (
    <div className={`relative ${sizeStyles[size]}`}>
      <div className={`absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75`} />
      <div className={`relative bg-blue-500 rounded-full`} />
    </div>
  );

  const renderSkeleton = () => (
    <div className="space-y-3 w-full max-w-md">
      <div className="h-4 bg-gray-700 rounded animate-pulse" />
      <div className="h-4 bg-gray-700 rounded animate-pulse w-5/6" />
      <div className="h-4 bg-gray-700 rounded animate-pulse w-4/6" />
    </div>
  );

  const renderVariant = () => {
    switch (variant) {
      case 'dots':
        return renderDots();
      case 'pulse':
        return renderPulse();
      case 'skeleton':
        return renderSkeleton();
      case 'spinner':
      default:
        return renderSpinner();
    }
  };

  return (
    <div className={`${containerStyles} ${className}`}>
      <div className="flex flex-col items-center gap-3">
        {renderVariant()}
        {text && (
          <p className={`text-gray-400 ${textSizeStyles[size]}`}>
            {text}
          </p>
        )}
      </div>
    </div>
  );
}

// Skeleton components for specific use cases
export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-gray-800 rounded-xl p-4 ${className}`}>
      <div className="h-6 bg-gray-700 rounded w-1/3 mb-4 animate-pulse" />
      <div className="space-y-2">
        <div className="h-4 bg-gray-700 rounded animate-pulse" />
        <div className="h-4 bg-gray-700 rounded w-5/6 animate-pulse" />
        <div className="h-4 bg-gray-700 rounded w-4/6 animate-pulse" />
      </div>
    </div>
  );
}

export function SkeletonRow({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="h-10 w-10 bg-gray-700 rounded-full animate-pulse" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-700 rounded w-1/4 animate-pulse" />
        <div className="h-3 bg-gray-700 rounded w-1/3 animate-pulse" />
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5, className = '' }: { rows?: number; className?: string }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}
