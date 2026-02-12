"use client";

import { useState, useRef, useEffect, ReactNode, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, "content"> {
  content: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  delay?: number;
  disabled?: boolean;
  children: ReactNode;
}

export function Tooltip({
  content,
  position = "top",
  delay = 200,
  disabled = false,
  className,
  children,
  ...props
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (isHovered && !disabled) {
      timeoutRef.current = setTimeout(() => {
        if (mountedRef.current) {
          setIsVisible(true);
        }
      }, delay);
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (mountedRef.current) {
        setIsVisible(false);
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isHovered, delay, disabled]);

  const positionClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  const arrowClasses = {
    top: "top-full left-1/2 -translate-x-1/2 border-t-gray-800 border-b-transparent",
    bottom: "bottom-full left-1/2 -translate-x-1/2 border-b-gray-800 border-t-transparent",
    left: "left-full top-1/2 -translate-y-1/2 border-l-gray-800 border-r-transparent",
    right: "right-full top-1/2 -translate-y-1/2 border-r-gray-800 border-l-transparent",
  };

  return (
    <div
      ref={triggerRef}
      className="relative inline-block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      {isVisible && !disabled && (
        <div
          ref={tooltipRef}
          className={cn(
            "absolute z-50 px-3 py-2 text-sm text-white bg-gray-800 rounded-lg shadow-lg",
            "pointer-events-none whitespace-nowrap",
            "animate-in fade-in-50 zoom-in-95 duration-200",
            positionClasses[position],
            className
          )}
          {...props}
        >
          {content}
          <div
            className={cn(
              "absolute w-2 h-2 border-4",
              arrowClasses[position]
            )}
          />
        </div>
      )}
    </div>
  );
}

export interface TooltipGroupProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function TooltipGroup({ className, children, ...props }: TooltipGroupProps) {
  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      {children}
    </div>
  );
}

// Default export for convenience
export default Tooltip;
