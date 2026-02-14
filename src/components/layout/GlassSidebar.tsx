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
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export default function GlassSidebar({
  sections,
  activeItem,
  onItemClick,
  collapsed = false,
  onCollapse,
  className,
  isMobileOpen = false,
  onMobileClose,
}: GlassSidebarProps) {
  const handleItemClick = (id: string) => {
    onItemClick(id);
    // Close mobile sidebar when item is clicked
    if (onMobileClose) {
      onMobileClose();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden",
          "transition-opacity duration-300",
          isMobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onMobileClose}
      />
      
      {/* Sidebar */}
      <aside
        className={cn(
          "flex flex-col h-screen sticky top-0 transition-all duration-300 z-50",
          "bg-[rgba(10,13,19,0.98)] backdrop-blur-xl border-r border-[rgba(255,255,255,0.1)]",
          collapsed ? "w-20" : "w-72",
          // Mobile styles
          "fixed lg:relative inset-y-0 left-0",
          "transform",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          className
        )}
      >
        {/* Logo Section */}
        <div className={cn(
          "flex items-center gap-3 px-4 py-5 border-b border-[rgba(255,255,255,0.1)]",
          collapsed && "justify-center px-2"
        )}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 flex-shrink-0">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-white truncate">Trading</h1>
              <p className="text-xs text-[rgba(255,255,255,0.5)]">Dashboard</p>
            </div>
          )}
          {/* Mobile close button */}
          <button
            onClick={onMobileClose}
            className="lg:hidden p-2 ml-auto hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 scrollable-container">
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
                      onClick={() => handleItemClick(item.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                        "group relative overflow-hidden tap-target",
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
                        "flex-shrink-0 transition-transform duration-200 w-5 h-5",
                        isActive ? "text-blue-400" : "group-hover:scale-110",
                        collapsed && "mx-auto"
                      )}>
                        {item.icon}
                      </span>
                      
                      {/* Label */}
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-left text-sm font-medium truncate">
                            {item.label}
                          </span>
                          {item.badge && (
                            <span className={cn(
                              "px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0",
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

        {/* Collapse Toggle - Desktop only */}
        <div className="hidden lg:block px-3 py-3 border-t border-[rgba(255,255,255,0.1)]">
          <button
            onClick={() => onCollapse?.(!collapsed)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl tap-target",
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
    </>
  );
}
