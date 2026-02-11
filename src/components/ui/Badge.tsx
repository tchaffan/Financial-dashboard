"use client";

import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'info' | 'gray' | 'secondary' | 'primary';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  className?: string;
}

const variantStyles = {
  default: 'bg-blue-600 text-white',
  success: 'bg-green-600 text-white',
  danger: 'bg-red-600 text-white',
  warning: 'bg-yellow-600 text-white',
  info: 'bg-cyan-600 text-white',
  gray: 'bg-gray-600 text-white',
  secondary: 'bg-gray-700 text-gray-300',
  primary: 'bg-blue-600 text-white',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

const dotColors = {
  default: 'bg-blue-400',
  success: 'bg-green-400',
  danger: 'bg-red-400',
  warning: 'bg-yellow-400',
  info: 'bg-cyan-400',
  gray: 'bg-gray-400',
  secondary: 'bg-gray-400',
  primary: 'bg-blue-400',
};

export default function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
}: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}>
      {dot && <span className={`mr-1.5 h-2 w-2 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
}
