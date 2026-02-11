"use client";

import { ReactNode, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface GridLayoutProps extends HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2 | 3 | 4 | 6 | 12;
  gap?: "sm" | "md" | "lg" | "xl";
  children: ReactNode;
}

export function GridLayout({
  columns = 3,
  gap = "md",
  className,
  children,
  ...props
}: GridLayoutProps) {
  const columnsClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
    6: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
    12: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6",
  };

  const gapClasses = {
    sm: "gap-2",
    md: "gap-4",
    lg: "gap-6",
    xl: "gap-8",
  };

  return (
    <div
      className={cn("grid", columnsClasses[columns], gapClasses[gap], className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface GridItemProps extends HTMLAttributes<HTMLDivElement> {
  colSpan?: 1 | 2 | 3 | 4 | 6 | 12;
  rowSpan?: 1 | 2 | 3;
  children: ReactNode;
}

export function GridItem({
  colSpan = 1,
  rowSpan = 1,
  className,
  children,
  ...props
}: GridItemProps) {
  const colSpanClasses = {
    1: "col-span-1",
    2: "col-span-1 md:col-span-2",
    3: "col-span-1 md:col-span-2 lg:col-span-3",
    4: "col-span-1 md:col-span-2 lg:col-span-4",
    6: "col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-6",
    12: "col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-4 2xl:col-span-6",
  };

  const rowSpanClasses = {
    1: "row-span-1",
    2: "row-span-2",
    3: "row-span-3",
  };

  return (
    <div
      className={cn(colSpanClasses[colSpan], rowSpanClasses[rowSpan], className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface DashboardLayoutProps extends HTMLAttributes<HTMLDivElement> {
  sidebar?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  sidebarCollapsed?: boolean;
}

export function DashboardLayout({
  sidebar,
  header,
  footer,
  children,
  sidebarCollapsed = false,
  className,
  ...props
}: DashboardLayoutProps) {
  return (
    <div className={cn("flex h-screen bg-gray-950", className)} {...props}>
      {/* Sidebar */}
      {sidebar && (
        <aside
          className={cn(
            "flex-shrink-0 transition-all duration-300",
            sidebarCollapsed ? "w-16" : "w-64"
          )}
        >
          {sidebar}
        </aside>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Header */}
        {header && <header className="flex-shrink-0">{header}</header>}

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>

        {/* Footer */}
        {footer && <footer className="flex-shrink-0">{footer}</footer>}
      </div>
    </div>
  );
}
