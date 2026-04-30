"use client";

import { useState, useRef } from "react";
import type { CalendarEvent } from "@/types";

function formatTimeRange(start?: string, end?: string): string {
  if (!start) return "All day";
  if (end) return `${start} – ${end}`;
  return start;
}

export default function EventPill({
  event,
  onClick,
}: {
  event: CalendarEvent;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const colorClass = `event-pill--${event.color || "sky"}`;
  const [showTooltip, setShowTooltip] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    timeoutRef.current = setTimeout(() => setShowTooltip(true), 400);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setShowTooltip(false);
  };

  return (
    <div
      className={`event-pill ${colorClass}`}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
    >
      <span className="event-pill-dot" />
      <span className="event-pill-title">{event.title}</span>
      {event.startTime && (
        <span className="event-pill-time">{event.startTime}</span>
      )}

      {showTooltip && (
        <div className="event-tooltip">
          <div className="event-tooltip-title">{event.title}</div>
          <div className="event-tooltip-time">
            {formatTimeRange(event.startTime, event.endTime)}
          </div>
          {event.description && (
            <div className="event-tooltip-desc">{event.description}</div>
          )}
        </div>
      )}
    </div>
  );
}
