"use client";

import { cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

export interface FooterProps {
  version?: string;
  status?: "online" | "offline" | "maintenance";
  latency?: number;
  links?: Array<{ label: string; href: string }>;
  actions?: React.ReactNode;
  className?: string;
}

export default function Footer({
  version = "1.0.0",
  status = "online",
  latency,
  links,
  actions,
  className,
}: FooterProps) {
  const statusConfig = {
    online: { color: "bg-green-500", label: "Online" },
    offline: { color: "bg-red-500", label: "Offline" },
    maintenance: { color: "bg-yellow-500", label: "Maintenance" },
  };

  const currentStatus = statusConfig[status];

  return (
    <footer
      className={cn(
        "flex items-center justify-between px-4 py-3 bg-gray-900 border-t border-gray-800",
        className
      )}
    >
      {/* Left side - Status and Version */}
      <div className="flex items-center gap-4">
        {/* Status Indicator */}
        <div className="flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", currentStatus.color)} />
          <span className="text-sm text-gray-400">{currentStatus.label}</span>
        </div>

        {/* Latency */}
        {latency !== undefined && (
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            <span className="text-sm text-gray-400">{latency}ms</span>
          </div>
        )}

        {/* Version */}
        <Badge variant="secondary" size="sm">
          v{version}
        </Badge>
      </div>

      {/* Center - Links */}
      {links && links.length > 0 && (
        <div className="hidden md:flex items-center gap-4">
          {links.map((link, index) => (
            <a
              key={index}
              href={link.href}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}

      {/* Right side - Actions */}
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </footer>
  );
}
