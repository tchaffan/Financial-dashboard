"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { useStore } from '../../lib/store';

export interface EconomicEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  impact: 'low' | 'medium' | 'high';
  currency: string;
  actual?: number;
  forecast?: number;
  previous?: number;
  alertEnabled: boolean;
  alertMinutesBefore: number;
}

export interface EventAlertsProps {
  className?: string;
}

export default function EventAlerts({ className = '' }: EventAlertsProps) {
  const [events, setEvents] = useState<EconomicEvent[]>([
    {
      id: '1',
      title: 'US Non-Farm Payrolls',
      description: 'Change in the number of employed people during the previous month',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '08:30',
      impact: 'high',
      currency: 'USD',
      forecast: 200000,
      previous: 175000,
      alertEnabled: true,
      alertMinutesBefore: 15,
    },
    {
      id: '2',
      title: 'CPI m/m',
      description: 'Consumer Price Index, measures changes in the price level of consumer goods',
      date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
      time: '08:30',
      impact: 'high',
      currency: 'USD',
      forecast: 0.3,
      previous: 0.4,
      alertEnabled: true,
      alertMinutesBefore: 30,
    },
    {
      id: '3',
      title: 'FOMC Interest Rate Decision',
      description: 'Federal Reserve announces its interest rate decision',
      date: new Date(Date.now() + 259200000).toISOString().split('T')[0],
      time: '14:00',
      impact: 'high',
      currency: 'USD',
      forecast: 5.25,
      previous: 5.00,
      alertEnabled: true,
      alertMinutesBefore: 60,
    },
    {
      id: '4',
      title: 'GDP q/q',
      description: 'Gross Domestic Product, measures the total value of goods and services',
      date: new Date(Date.now() + 345600000).toISOString().split('T')[0],
      time: '08:30',
      impact: 'medium',
      currency: 'USD',
      forecast: 2.1,
      previous: 2.0,
      alertEnabled: false,
      alertMinutesBefore: 15,
    },
  ]);

  const [filter, setFilter] = useState<'all' | 'upcoming' | 'alerted'>('all');
  const addAlert = useStore((state) => state.addAlert);

  // Check for upcoming events and trigger alerts
  useEffect(() => {
    const checkEvents = () => {
      const now = new Date();
      events.forEach((event) => {
        if (!event.alertEnabled) return;

        const eventDateTime = new Date(`${event.date}T${event.time}`);
        const timeUntilEvent = eventDateTime.getTime() - now.getTime();
        const minutesUntil = timeUntilEvent / (1000 * 60);

        // Trigger alert if within the alert window
        if (minutesUntil > 0 && minutesUntil <= event.alertMinutesBefore) {
          addAlert({
            type: 'economic',
            severity: event.impact === 'high' ? 'critical' : event.impact === 'medium' ? 'warning' : 'info',
            title: `Upcoming: ${event.title}`,
            message: `${event.title} in ${Math.ceil(minutesUntil)} minutes`,
            data: {
              eventId: event.id,
              eventTitle: event.title,
              eventTime: event.time,
              impact: event.impact,
            },
          });
        }
      });
    };

    const interval = setInterval(checkEvents, 60000); // Check every minute
    checkEvents(); // Check immediately on mount

    return () => clearInterval(interval);
  }, [events, addAlert]);

  const toggleAlert = (eventId: string) => {
    setEvents(events =>
      events.map(event =>
        event.id === eventId ? { ...event, alertEnabled: !event.alertEnabled } : event
      )
    );
  };

  const updateAlertTime = (eventId: string, minutes: number) => {
    setEvents(events =>
      events.map(event =>
        event.id === eventId ? { ...event, alertMinutesBefore: minutes } : event
      )
    );
  };

  const filteredEvents = useMemo(() => {
    const now = new Date();
    return events.filter((event) => {
      const eventDateTime = new Date(`${event.date}T${event.time}`);
      const isUpcoming = eventDateTime > now;

      if (filter === 'upcoming') return isUpcoming;
      if (filter === 'alerted') return event.alertEnabled && isUpcoming;
      return true;
    });
  }, [events, filter]);

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getImpactBadge = (impact: string) => {
    switch (impact) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'gray';
    }
  };

  const formatDateTime = (date: string, time: string) => {
    const eventDate = new Date(`${date}T${time}`);
    const now = new Date();
    const diffMs = eventDate.getTime() - now.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffDays > 0) {
      return `In ${diffDays} day${diffDays > 1 ? 's' : ''}`;
    } else if (diffHours > 0) {
      return `In ${diffHours} hour${diffHours > 1 ? 's' : ''}`;
    } else if (diffMinutes > 0) {
      return `In ${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
    } else {
      return 'Now';
    }
  };

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Event Alerts</h3>
          <Badge variant="info">
            {filteredEvents.filter(e => e.alertEnabled).length} alerts active
          </Badge>
        </div>
      </Card.Header>

      <Card.Body>
        {/* Filters */}
        <div className="mb-4 flex gap-2">
          {(['all', 'upcoming', 'alerted'] as const).map((filterType) => (
            <Button
              key={filterType}
              size="sm"
              variant={filter === filterType ? 'primary' : 'secondary'}
              onClick={() => setFilter(filterType)}
            >
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </Button>
          ))}
        </div>

        {/* Events List */}
        {filteredEvents.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>No events found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className={`p-4 rounded-lg border-2 transition-all ${
                  event.alertEnabled
                    ? 'bg-gray-700/50 border-gray-600'
                    : 'bg-gray-800/30 border-gray-700 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-3 h-3 rounded-full mt-1.5 ${getImpactColor(event.impact)}`}
                    />
                    <div>
                      <h4 className="font-medium text-white">{event.title}</h4>
                      <p className="text-sm text-gray-400 mt-1">{event.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant={getImpactBadge(event.impact) as any} size="sm">
                          {event.impact}
                        </Badge>
                        <span className="text-xs text-gray-400">{event.currency}</span>
                        <span className="text-xs text-gray-400">
                          {formatDateTime(event.date, event.time)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={event.alertEnabled}
                      onChange={() => toggleAlert(event.id)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500" />
                  </label>
                </div>

                {event.alertEnabled && (
                  <div className="pt-3 border-t border-gray-600">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Alert me</span>
                      <div className="flex items-center gap-2">
                        <select
                          value={event.alertMinutesBefore}
                          onChange={(e) => updateAlertTime(event.id, Number(e.target.value))}
                          className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-1 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value={5}>5 min before</option>
                          <option value={15}>15 min before</option>
                          <option value={30}>30 min before</option>
                          <option value={60}>1 hour before</option>
                          <option value={120}>2 hours before</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Event Data */}
                {(event.actual !== undefined || event.forecast !== undefined || event.previous !== undefined) && (
                  <div className="mt-3 pt-3 border-t border-gray-600 grid grid-cols-3 gap-2 text-sm">
                    {event.previous !== undefined && (
                      <div>
                        <div className="text-xs text-gray-400">Previous</div>
                        <div className="text-white font-medium">{event.previous}</div>
                      </div>
                    )}
                    {event.forecast !== undefined && (
                      <div>
                        <div className="text-xs text-gray-400">Forecast</div>
                        <div className="text-blue-400 font-medium">{event.forecast}</div>
                      </div>
                    )}
                    {event.actual !== undefined && (
                      <div>
                        <div className="text-xs text-gray-400">Actual</div>
                        <div className="text-green-400 font-medium">{event.actual}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Info */}
        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-blue-200">
              Enable alerts for high-impact economic events to stay informed about market-moving news.
            </p>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
