"use client";

import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular" | "rounded";
  width?: string | number;
  height?: string | number;
  animation?: "pulse" | "wave" | "none";
}

export function Skeleton({
  variant = "rectangular",
  width,
  height,
  animation = "pulse",
  className,
  ...props
}: SkeletonProps) {
  const variantClasses = {
    text: "h-4 rounded",
    circular: "rounded-full",
    rectangular: "rounded-none",
    rounded: "rounded-lg",
  };

  const animationClasses = {
    pulse: "animate-pulse",
    wave: "animate-shimmer",
    none: "",
  };

  const style: React.CSSProperties = {
    width: width ?? "100%",
    height: height ?? (variant === "text" ? "1rem" : "100%"),
    ...props.style,
  };

  return (
    <div
      className={cn(
        "bg-gray-800",
        variantClasses[variant],
        animationClasses[animation],
        className
      )}
      style={style}
      {...props}
    />
  );
}

export interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement> {
  lines?: number;
  width?: string | number;
  lineSpacing?: string;
}

export function SkeletonText({
  lines = 3,
  width = "100%",
  lineSpacing = "0.5rem",
  className,
  ...props
}: SkeletonTextProps) {
  return (
    <div className={cn("flex flex-col", className)} {...props}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          variant="text"
          width={index === lines - 1 ? `${parseInt(String(width)) * 0.7}%` : width}
          style={{ marginBottom: index < lines - 1 ? lineSpacing : 0 }}
        />
      ))}
    </div>
  );
}

export interface SkeletonAvatarProps extends HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl";
  customSize?: string | number;
}

export function SkeletonAvatar({
  size = "md",
  customSize,
  className,
  ...props
}: SkeletonAvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
  };

  return (
    <Skeleton
      variant="circular"
      className={cn(sizeClasses[size], className)}
      style={customSize ? { width: customSize, height: customSize } : undefined}
      {...props}
    />
  );
}

export interface SkeletonCardProps extends HTMLAttributes<HTMLDivElement> {
  showAvatar?: boolean;
  showTitle?: boolean;
  showSubtitle?: boolean;
  showContent?: boolean;
  avatarSize?: "sm" | "md" | "lg";
}

export function SkeletonCard({
  showAvatar = true,
  showTitle = true,
  showSubtitle = true,
  showContent = true,
  avatarSize = "md",
  className,
  ...props
}: SkeletonCardProps) {
  return (
    <div className={cn("p-4 bg-gray-900 rounded-lg border border-gray-800", className)} {...props}>
      <div className="flex items-start gap-4">
        {showAvatar && <SkeletonAvatar size={avatarSize} />}
        <div className="flex-1 min-w-0">
          {showTitle && <Skeleton variant="text" width="60%" className="mb-2" />}
          {showSubtitle && <Skeleton variant="text" width="40%" className="mb-3" />}
          {showContent && <SkeletonText lines={2} />}
        </div>
      </div>
    </div>
  );
}

export interface SkeletonTableProps extends HTMLAttributes<HTMLDivElement> {
  rows?: number;
  columns?: number;
  showHeader?: boolean;
}

export function SkeletonTable({
  rows = 5,
  columns = 4,
  showHeader = true,
  className,
  ...props
}: SkeletonTableProps) {
  return (
    <div className={cn("w-full", className)} {...props}>
      {showHeader && (
        <div className="flex gap-4 mb-4 pb-2 border-b border-gray-800">
          {Array.from({ length: columns }).map((_, index) => (
            <Skeleton key={`header-${index}`} variant="text" width="20%" />
          ))}
        </div>
      )}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={`row-${rowIndex}`} className="flex gap-4 py-3">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={`cell-${rowIndex}-${colIndex}`} variant="text" width="20%" />
          ))}
        </div>
      ))}
    </div>
  );
}

// Default export
export default Skeleton;
