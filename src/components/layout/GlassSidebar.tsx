"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number | string;
  badgeColor?: string;
}

export interface SidebarNavSection {
  title: string;
  items: SidebarNavItem[];
}

export interface GlassSidebarProps {
  sections: SidebarNavSection[];
  activeItem: string;
  onItemClick: (id: string) => void;
  collapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  className?: string;
}

export function GlassSidebar({
  sections,
  activeItem,
  onItemClick,
  collapsed = false,
  onCollapse,
  className,
}: GlassSidebarProps) {
  return (
    <aside
      className={cn(
        "flex flex-col h-screen sticky top-0 transition-all duration-300",
        "bg-[rgba(10,13,19,0.95)] backdrop-blur-xl border-r border-[rgba(255,255,255,0.1)]",
        collapsed ? "w-20" : "w-72",
        className
      )}
    >
      {/* Logo Section */}
      <div className={cn(
        "flex items-center gap-3 px-4 py-5 border-b border-[rgba(255,255,255,0.1)]",
        collapsed && "justify-center px-2"
      )}>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
        {!collapsed && (
          <div>
            <h1 className="text-lg font-bold text-white">Trading</h1>
            <p className="text-xs text-[rgba(255,255,255,0.5)]">Dashboard</p>
          </div>
        )}
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {sections.map((section, sectionIndex) => (
          <div key={section.title} className={cn("mb-6", sectionIndex === 0 && "mt-0")}>
            {!collapsed && (
              <h3 className="px-3 mb-2 text-xs font-semibold text-[rgba(255,255,255,0.4)] uppercase tracking-wider">
                {section.title}
              </h3>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive = activeItem === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onItemClick(item.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                      "group relative overflow-hidden",
                      isActive
                        ? "bg-gradient-to-r from-blue-500/20 to-indigo-500/10 text-white border border-blue-500/30 shadow-lg shadow-blue-500/10"
                        : "text-[rgba(255,255,255,0.6)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white border border-transparent",
                      collapsed && "justify-center px-2"
                    )}
                  >
                    {/* Active indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-blue-400 to-indigo-500 rounded-r-full" />
                    )}
                    
                    {/* Icon */}
                    <span className={cn(
                      "flex-shrink-0 transition-transform duration-200",
                      isActive ? "text-blue-400" : "group-hover:scale-110",
                      collapsed && "mx-auto"
                    )}>
                      {item.icon}
                    </span>
                    
                    {/* Label */}
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left text-sm font-medium">
                          {item.label}
                        </span>
                        {item.badge && (
                          <span className={cn(
                            "px-2 py-0.5 text-xs font-medium rounded-full",
                            item.badgeColor === "green" && "bg-green-500/20 text-green-400 border border-green-500/30",
                            item.badgeColor === "red" && "bg-red-500/20 text-red-400 border border-red-500/30",
                            item.badgeColor === "blue" && "bg-blue-500/20 text-blue-400 border border-blue-500/30",
                            item.badgeColor === "yellow" && "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
                            !item.badgeColor && "bg-[rgba(255,255,255,0.1)] text-[rgba(255,255,255,0.6)]"
                          )}>
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapse Toggle */}
      <div className="px-3 py-3 border-t border-[rgba(255,255,255,0.1)]">
        <button
          onClick={() => onCollapse?.(!collapsed)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl",
            "text-[rgba(255,255,255,0.5)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white",
            "transition-all duration-200",
            collapsed && "justify-center"
          )}
        >
          <svg
            className={cn("w-5 h-5 transition-transform duration-300", collapsed && "rotate-180")}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
          {!collapsed && <span className="text-sm">Collapse</span>}
        </button>
      </div>
    </aside>
  );
}

export default GlassSidebar;
