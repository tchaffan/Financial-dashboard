"use client";

import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  border?: boolean;
  shadow?: 'none' | 'sm' | 'md' | 'lg';
}

export interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
}

export interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

const shadowStyles = {
  none: '',
  sm: 'shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)]',
  md: 'shadow-[0_4px_6px_rgba(0,0,0,0.4),0_2px_4px_rgba(0,0,0,0.3)]',
  lg: 'shadow-[0_10px_25px_rgba(0,0,0,0.5),0_6px_10px_rgba(0,0,0,0.4)]',
};

export function Card({ children, className = '', hover = false, padding = 'md', border = true, shadow = 'md' }: CardProps) {
  const baseStyles = 'bg-[rgba(255,255,255,0.05)] backdrop-blur-xl rounded-2xl';
  const borderStyles = border ? 'border border-[rgba(255,255,255,0.15)]' : '';
  const hoverStyles = hover ? 'hover:bg-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(96,165,250,0.3),0_10px_25px_rgba(0,0,0,0.5),0_6px_10px_rgba(0,0,0,0.4)] hover:-translate-y-1 transition-all duration-250' : '';

  return (
    <div className={`${baseStyles} ${paddingStyles[padding]} ${borderStyles} ${shadowStyles[shadow]} ${hoverStyles} ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }: CardHeaderProps) {
  return (
    <div className={`mb-4 pb-4 border-b border-[rgba(255,255,255,0.1)] ${className}`}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '' }: CardBodyProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return (
    <div className={`mt-4 pt-4 border-t border-[rgba(255,255,255,0.1)] ${className}`}>
      {children}
    </div>
  );
}

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;

export default Card;
