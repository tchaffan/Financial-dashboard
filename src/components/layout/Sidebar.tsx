"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Tooltip from "@/components/ui/Tooltip";

export interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  badge?: number | string;
  disabled?: boolean;
  onClick?: () => void;
  children?: SidebarItem[];
}

export interface SidebarProps {
  items: SidebarItem[];
  collapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  activeItem?: string;
  onItemClick?: (item: SidebarItem) => void;
  className?: string;
  logo?: React.ReactNode;
  footer?: React.ReactNode;
}

export default function Sidebar({
  items,
  collapsed = false,
  onCollapse,
  activeItem,
  onItemClick,
  className,
  logo,
  footer,
}: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpanded = (itemId: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  const renderSidebarItem = (item: SidebarItem, depth = 0) => {
    const isActive = activeItem === item.id;
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);

    return (
      <div key={item.id}>
        <Tooltip content={collapsed ? item.label : undefined} position="right">
          <button
            onClick={() => {
              if (hasChildren) {
                toggleExpanded(item.id);
              } else if (item.onClick) {
                item.onClick();
              } else if (onItemClick) {
                onItemClick(item);
              }
            }}
            disabled={item.disabled}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
              "hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500",
              "disabled:cursor-not-allowed disabled:opacity-50",
              isActive
                ? "bg-blue-600/20 text-blue-400 border border-blue-600/30"
                : "text-gray-400 hover:text-white",
              collapsed && "justify-center px-2"
            )}
            style={{ paddingLeft: collapsed ? undefined : `${depth * 12 + 12}px` }}
          >
            <span className={cn("flex-shrink-0", isActive && "text-blue-400")}>
              {item.icon}
            </span>
            {!collapsed && (
              <>
                <span className="flex-1 text-left text-sm font-medium">
                  {item.label}
                </span>
                {item.badge && (
                  <Badge variant={isActive ? "primary" : "secondary"} size="sm">
                    {item.badge}
                  </Badge>
                )}
                {hasChildren && (
                  <svg
                    className={cn(
                      "w-4 h-4 transition-transform",
                      isExpanded && "rotate-90"
                    )}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                )}
              </>
            )}
          </button>
        </Tooltip>

        {hasChildren && !collapsed && isExpanded && (
          <div className="mt-1 space-y-1">
            {item.children!.map((child) => renderSidebarItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-gray-900 border-r border-gray-800 transition-all duration-300",
        collapsed ? "w-16" : "w-64",
        className
      )}
    >
      {/* Logo */}
      {logo && (
        <div className={cn("flex items-center gap-3 px-4 py-4 border-b border-gray-800", collapsed && "justify-center px-2")}>
          {logo}
          {!collapsed && (
            <span className="text-lg font-semibold text-white">Trading Platform</span>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <div className="space-y-1">{items.map((item) => renderSidebarItem(item))}</div>
      </nav>

      {/* Collapse Toggle */}
      <div className="px-2 pb-2">
        <Tooltip content={collapsed ? "Expand sidebar" : "Collapse sidebar"} position="right">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onCollapse?.(!collapsed)}
            className={cn("w-full", collapsed && "justify-center")}
          >
            <svg
              className={cn(
                "w-5 h-5 transition-transform",
                collapsed && "rotate-180"
              )}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
              />
            </svg>
            {!collapsed && <span className="ml-2">Collapse</span>}
          </Button>
        </Tooltip>
      </div>

      {/* Footer */}
      {footer && (
        <div className={cn("px-4 py-4 border-t border-gray-800", collapsed && "px-2")}>
          {footer}
        </div>
      )}
    </aside>
  );
}
