"use client";

import React, { forwardRef, useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  variant?: 'default' | 'filled' | 'outlined';
}

const variantStyles = {
  default: 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.15)] focus:border-[rgba(96,165,250,0.5)]',
  filled: 'bg-[rgba(255,255,255,0.08)] border-transparent focus:border-[rgba(96,165,250,0.5)]',
  outlined: 'bg-transparent border-[rgba(255,255,255,0.15)] focus:border-[rgba(96,165,250,0.5)]',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      variant = 'default',
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const widthStyles = fullWidth ? 'w-full' : '';
    const errorStyles = error ? 'border-red-500 focus:border-red-500' : '';
    const disabledStyles = props.disabled ? 'opacity-50 cursor-not-allowed' : '';

    return (
      <div className={`${widthStyles} ${className}`}>
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-gray-300 mb-1">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400">{leftIcon}</span>
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`
              block w-full rounded-xl border px-4 py-2 text-white
              placeholder-gray-400
              backdrop-blur-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900
              focus:shadow-[0_0_20px_rgba(96,165,250,0.3)] focus:-translate-y-0.5
              transition-all duration-250
              ${variantStyles[variant]}
              ${errorStyles}
              ${disabledStyles}
              ${leftIcon ? 'pl-10' : ''}
              ${rightIcon ? 'pr-10' : ''}
            `}
            {...props}
          />
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <span className="text-gray-400">{rightIcon}</span>
            </div>
          )}
        </div>
        {error && (
          <p className="mt-1 text-sm text-red-500">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-sm text-gray-400">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
