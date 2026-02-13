"use client";

import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const variantStyles = {
  primary: 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-indigo-600 hover:to-blue-500 text-white border border-white/20 shadow-[0_1px_3px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(96,165,250,0.3),0_4px_6px_rgba(0,0,0,0.4)] hover:-translate-y-0.5',
  secondary: 'bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.08)] text-gray-100 border border-white/15 shadow-[0_1px_3px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(96,165,250,0.3),0_4px_6px_rgba(0,0,0,0.4)] hover:-translate-y-0.5',
  success: 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-emerald-600 hover:to-green-500 text-white border border-white/20 shadow-[0_1px_3px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(52,211,153,0.3),0_4px_6px_rgba(0,0,0,0.4)] hover:-translate-y-0.5',
  danger: 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-rose-600 hover:to-red-500 text-white border border-white/20 shadow-[0_1px_3px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(248,113,113,0.3),0_4px_6px_rgba(0,0,0,0.4)] hover:-translate-y-0.5',
  warning: 'bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-amber-600 hover:to-yellow-500 text-white border border-white/20 shadow-[0_1px_3px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(251,191,36,0.3),0_4px_6px_rgba(0,0,0,0.4)] hover:-translate-y-0.5',
  ghost: 'bg-transparent hover:bg-[rgba(255,255,255,0.05)] text-gray-300 border border-transparent hover:border-white/15 hover:shadow-[0_1px_3px_rgba(0,0,0,0.3)] hover:-translate-y-0.5',
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl backdrop-blur-sm transition-all duration-250 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed';
  const widthStyles = fullWidth ? 'w-full' : '';
  const focusRingColor = {
    primary: 'focus:ring-blue-500',
    secondary: 'focus:ring-gray-500',
    success: 'focus:ring-green-500',
    danger: 'focus:ring-red-500',
    warning: 'focus:ring-yellow-500',
    ghost: 'focus:ring-gray-500',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyles} ${focusRingColor[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {!loading && icon && iconPosition === 'left' && <span className="mr-2">{icon}</span>}
      {children}
      {!loading && icon && iconPosition === 'right' && <span className="ml-2">{icon}</span>}
    </button>
  );
}
