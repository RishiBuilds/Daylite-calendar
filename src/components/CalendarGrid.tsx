"use client";

import { useState } from "react";
import EventPill from "./EventPill";
import type { CalendarEvent } from "@/types";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface CalendarGridProps {
  year: number;
  month: number;
  events: CalendarEvent[];
  onDayClick: (date: string) => void;
  onEventClick: (event: CalendarEvent) => void;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  const day = new Date(year, month, 1).getDay();
  // Convert Sunday=0 to Monday=0 based
  return day === 0 ? 6 : day - 1;
}

function formatDate(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export default function CalendarGrid({ year, month, events, onDayClick, onEventClick }: CalendarGridProps) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  // Previous month padding
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);

  const today = new Date();
  const todayStr = formatDate(today.getFullYear(), today.getMonth(), today.getDate());

  // Build calendar cells
  const cells: Array<{
    day: number;
    month: number;
    year: number;
    dateStr: string;
    isOutside: boolean;
    isToday: boolean;
  }> = [];

  // Previous month days
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const dateStr = formatDate(prevYear, prevMonth, d);
    cells.push({
      day: d,
      month: prevMonth,
      year: prevYear,
      dateStr,
      isOutside: true,
      isToday: dateStr === todayStr,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatDate(year, month, d);
    cells.push({
      day: d,
      month,
      year,
      dateStr,
      isOutside: false,
      isToday: dateStr === todayStr,
    });
  }

  // Next month padding
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;
  const remaining = 42 - cells.length; // Always show 6 rows
  for (let d = 1; d <= remaining; d++) {
    const dateStr = formatDate(nextYear, nextMonth, d);
    cells.push({
      day: d,
      month: nextMonth,
      year: nextYear,
      dateStr,
      isOutside: true,
      isToday: dateStr === todayStr,
    });
  }

  // Group events by date
  const eventsByDate: Record<string, CalendarEvent[]> = {};
  events.forEach((ev) => {
    if (!eventsByDate[ev.date]) eventsByDate[ev.date] = [];
    eventsByDate[ev.date].push(ev);
  });

  return (
    <div className="calendar-grid-container">
      <div className="calendar-weekdays">
        {WEEKDAYS.map((day) => (
          <div key={day} className="calendar-weekday">
            {day}
          </div>
        ))}
      </div>
      <div className="calendar-days">
        {cells.map((cell, idx) => {
          const dayEvents = eventsByDate[cell.dateStr] || [];
          const showCount = 3;
          const visibleEvents = dayEvents.slice(0, showCount);
          const moreCount = dayEvents.length - showCount;

          let className = "calendar-day";
          if (cell.isOutside) className += " calendar-day--outside";
          if (cell.isToday) className += " calendar-day--today";

          return (
            <div
              key={idx}
              className={className}
              onClick={() => onDayClick(cell.dateStr)}
              id={`day-${cell.dateStr}`}
            >
              <div className="calendar-day-number">{cell.day}</div>
              <div className="calendar-day-events">
                {visibleEvents.map((ev) => (
                  <EventPill
                    key={ev._id}
                    event={ev}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick(ev);
                    }}
                  />
                ))}
                {moreCount > 0 && (
                  <div className="event-pill event-pill--more">
                    +{moreCount} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
