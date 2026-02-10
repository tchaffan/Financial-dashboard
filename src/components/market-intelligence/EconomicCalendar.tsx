"use client";

import { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Bell,
  BellOff,
  Filter,
  Globe,
  ChevronLeft,
  ChevronRight,
  Info,
} from "lucide-react";
import type { EconomicEvent, EventAlert } from "@/types/market-intelligence";
import {
  mockEconomicEvents,
  mockEventAlerts,
  mockHistoricalVolatility,
  getTimeUntilEvent,
  formatEventDateTime,
} from "@/lib/mock-data/market-intelligence";

interface EconomicCalendarProps {
  selectedSymbol?: string;
}

export function EconomicCalendar({ selectedSymbol = "BTC" }: EconomicCalendarProps) {
  const [events, setEvents] = useState<EconomicEvent[]>(mockEconomicEvents);
  const [alerts, setAlerts] = useState<EventAlert[]>(mockEventAlerts);
  const [selectedImpact, setSelectedImpact] = useState<"all" | "high" | "medium" | "low">("all");
  const [showAlerts, setShowAlerts] = useState(true);
  const [timezone, setTimezone] = useState("UTC");
  const [showVolatility, setShowVolatility] = useState(true);

  // Countdown timer
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getImpactColor = (impact: "high" | "medium" | "low") => {
    switch (impact) {
      case "high":
        return {
          bg: "bg-[#ef4444]/20",
          text: "text-[#ef4444]",
          border: "border-[#ef4444]/30",
          dot: "bg-[#ef4444]",
        };
      case "medium":
        return {
          bg: "bg-[#f59e0b]/20",
          text: "text-[#f59e0b]",
          border: "border-[#f59e0b]/30",
          dot: "bg-[#f59e0b]",
        };
      case "low":
        return {
          bg: "bg-[#10b981]/20",
          text: "text-[#10b981]",
          border: "border-[#10b981]/30",
          dot: "bg-[#10b981]",
        };
    }
  };

  const filteredEvents = events.filter((event) => {
    if (selectedImpact === "all") return true;
    return event.impact === selectedImpact;
  });

  const upcomingEvents = filteredEvents
    .filter((e) => new Date(e.datetime) > currentTime)
    .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());

  const recentEvents = filteredEvents
    .filter((e) => new Date(e.datetime) <= currentTime)
    .sort((a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime())
    .slice(0, 3);

  return (
    <div className="glass-card rounded-xl p-5 card-lift">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#3b82f6]" />
          <h3 className="text-white font-semibold">Economic Calendar</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className={`p-2 rounded-lg transition-smooth ${
              showAlerts
                ? "bg-[#3b82f6] text-white"
                : "bg-[#12121a] text-[#6b7280] hover:text-white"
            }`}
            title={showAlerts ? "Hide alerts" : "Show alerts"}
          >
            {showAlerts ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setShowVolatility(!showVolatility)}
            className={`p-2 rounded-lg transition-smooth ${
              showVolatility
                ? "bg-[#3b82f6] text-white"
                : "bg-[#12121a] text-[#6b7280] hover:text-white"
            }`}
            title={showVolatility ? "Hide volatility" : "Show volatility"}
          >
            <TrendingUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#6b7280]" />
          <span className="text-[#6b7280] text-sm">Filter:</span>
        </div>
        {(["all", "high", "medium", "low"] as const).map((impact) => (
          <button
            key={impact}
            onClick={() => setSelectedImpact(impact)}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-smooth ${
              selectedImpact === impact
                ? impact === "high"
                  ? "bg-[#ef4444] text-white"
                  : impact === "medium"
                  ? "bg-[#f59e0b] text-white"
                  : impact === "low"
                  ? "bg-[#10b981] text-white"
                  : "bg-[#3b82f6] text-white"
                : "bg-[#12121a] text-[#6b7280] hover:text-white border border-[#2a2a3a]"
            }`}
          >
            {impact.charAt(0).toUpperCase() + impact.slice(1)}
          </button>
        ))}
      </div>

      {/* Timezone */}
      <div className="flex items-center gap-2 mb-4 text-sm">
        <Globe className="w-4 h-4 text-[#6b7280]" />
        <span className="text-[#6b7280]">Timezone:</span>
        <select
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="bg-[#12121a] text-white rounded-lg px-2 py-1 border border-[#2a2a3a] focus:border-[#3b82f6] outline-none"
        >
          <option value="UTC">UTC</option>
          <option value="EST">EST (New York)</option>
          <option value="PST">PST (Los Angeles)</option>
          <option value="GMT">GMT (London)</option>
          <option value="JST">JST (Tokyo)</option>
        </select>
      </div>

      {/* Active Alerts */}
      {showAlerts && alerts.filter((a) => a.isActive).length > 0 && (
        <div className="mb-4 p-3 bg-[#3b82f6]/10 border border-[#3b82f6]/20 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-[#3b82f6]" />
            <span className="text-[#3b82f6] text-sm font-medium">
              {alerts.filter((a) => a.isActive).length} Active Alert
              {alerts.filter((a) => a.isActive).length > 1 ? "s" : ""}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {alerts
              .filter((a) => a.isActive)
              .map((alert) => (
                <span
                  key={alert.id}
                  className="text-xs bg-[#12121a] text-[#6b7280] px-2 py-1 rounded"
                >
                  {alert.condition}
                </span>
              ))}
          </div>
        </div>
      )}

      {/* Upcoming Events */}
      <div className="space-y-3 mb-6">
        <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Upcoming Events
        </h4>
        {upcomingEvents.slice(0, 5).map((event) => {
          const colors = getImpactColor(event.impact);
          const timeUntil = getTimeUntilEvent(new Date(event.datetime));

          return (
            <div
              key={event.id}
              className={`${colors.bg} ${colors.border} border rounded-lg p-3 transition-smooth hover:brightness-110`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`${colors.text} text-xs font-bold uppercase`}>
                      {event.impact}
                    </span>
                    <span className="flex items-center gap-1 text-[#6b7280] text-xs">
                      <Globe className="w-3 h-3" />
                      {event.country}
                    </span>
                  </div>
                  <h5 className="text-white font-medium">{event.title}</h5>
                  <div className="flex items-center gap-2 mt-1 text-xs text-[#6b7280]">
                    <Clock className="w-3 h-3" />
                    <span>{formatEventDateTime(new Date(event.datetime))}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`${colors.text} text-lg font-bold`}
                  >
                    {timeUntil}
                  </div>
                  {event.forecast && (
                    <div className="text-[#6b7280] text-xs mt-1">
                      Forecast: <span className="text-white">{event.forecast}</span>
                    </div>
                  )}
                </div>
              </div>
              {event.previous && (
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[#2a2a3a]/30 text-xs">
                  <span className="text-[#6b7280]">Previous:</span>
                  <span className="text-white">{event.previous}</span>
                  {event.forecast && event.previous && (
                    <span
                      className={`flex items-center gap-1 ml-auto ${
                        parseFloat(event.forecast.replace("%", "")) >
                        parseFloat(event.previous.replace("%", ""))
                          ? "text-[#10b981]"
                          : "text-[#ef4444]"
                      }`}
                    >
                      {parseFloat(event.forecast.replace("%", "")) >
                      parseFloat(event.previous.replace("%", ""))
                        ? <TrendingUp className="w-3 h-3" />
                        : <TrendingDown className="w-3 h-3" />}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent Events */}
      {recentEvents.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2">
            <Info className="w-4 h-4" />
            Recent Releases
          </h4>
          {recentEvents.map((event) => {
            const colors = getImpactColor(event.impact);

            return (
              <div
                key={event.id}
                className="bg-[#12121a] rounded-lg p-3 border border-[#2a2a3a]"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={`${colors.text} text-xs font-bold uppercase`}>
                    {event.impact}
                  </span>
                  <span className="text-[#6b7280] text-xs">{event.country}</span>
                </div>
                <h5 className="text-white font-medium text-sm">{event.title}</h5>
                <div className="flex items-center gap-2 mt-2 text-xs">
                  {event.actual && (
                    <span className="text-[#3b82f6]">
                      Actual: <span className="text-white font-medium">{event.actual}</span>
                    </span>
                  )}
                  {event.forecast && (
                    <span className="text-[#6b7280]">
                      Forecast: <span className="text-white">{event.forecast}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Historical Volatility Overlay */}
      {showVolatility && (
        <div className="mt-6 pt-4 border-t border-[#2a2a3a]">
          <h4 className="text-[#6b7280] text-xs uppercase tracking-wider flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4" />
            30-Day Volatility
          </h4>
          <div className="h-16 flex items-end gap-1">
            {mockHistoricalVolatility.slice(-30).map((vol, index) => {
              const height = (vol.volatility / 50) * 100;
              const hasEvent = vol.eventImpact !== undefined;
              
              return (
                <div
                  key={index}
                  className={`flex-1 rounded-t transition-smooth ${
                    hasEvent
                      ? "bg-[#ef4444]/60"
                      : vol.volatility > 30
                      ? "bg-[#f59e0b]/40"
                      : "bg-[#10b981]/30"
                  }`}
                  style={{ height: `${Math.max(height, 5)}%` }}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-[#6b7280]">
            <span>30 days ago</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-[#ef4444]/60 rounded" />
                High impact event
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-[#f59e0b]/40 rounded" />
                Elevated volatility
              </span>
            </div>
            <span>Today</span>
          </div>
        </div>
      )}
    </div>
  );
}
