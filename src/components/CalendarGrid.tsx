"use client";

import React from "react";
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

function getDaysInMonth(y: number, m: number) { return new Date(y, m + 1, 0).getDate(); }
function getFirstDayOfMonth(y: number, m: number) { const d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d - 1; }
function fmtDate(y: number, m: number, d: number) { return `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`; }
function getISOWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export default function CalendarGrid({ year, month, events, onDayClick, onEventClick }: CalendarGridProps) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);
  const today = new Date();
  const todayStr = fmtDate(today.getFullYear(), today.getMonth(), today.getDate());

  type Cell = { day: number; month: number; year: number; dateStr: string; isOutside: boolean; isToday: boolean; };
  const cells: Cell[] = [];
  for (let i = firstDay - 1; i >= 0; i--) { const d = daysInPrevMonth - i; const ds = fmtDate(prevYear, prevMonth, d); cells.push({ day: d, month: prevMonth, year: prevYear, dateStr: ds, isOutside: true, isToday: ds === todayStr }); }
  for (let d = 1; d <= daysInMonth; d++) { const ds = fmtDate(year, month, d); cells.push({ day: d, month, year, dateStr: ds, isOutside: false, isToday: ds === todayStr }); }
  const nxM = month === 11 ? 0 : month + 1; const nxY = month === 11 ? year + 1 : year; const rem = 42 - cells.length;
  for (let d = 1; d <= rem; d++) { const ds = fmtDate(nxY, nxM, d); cells.push({ day: d, month: nxM, year: nxY, dateStr: ds, isOutside: true, isToday: ds === todayStr }); }

  const eventsByDate: Record<string, CalendarEvent[]> = {};
  events.forEach((ev) => { if (!eventsByDate[ev.date]) eventsByDate[ev.date] = []; eventsByDate[ev.date].push(ev); });

  const weekNums: number[] = [];
  for (let r = 0; r < 6; r++) { const c = cells[r * 7]; weekNums.push(getISOWeek(new Date(c.year, c.month, c.day))); }

  return (
    <div className="calendar-grid-container">
      <div className="calendar-weekdays">
        <div className="calendar-weekday calendar-weekday--week-num">W</div>
        {WEEKDAYS.map((day) => (<div key={day} className="calendar-weekday">{day}</div>))}
      </div>
      <div className="calendar-days">
        {cells.map((cell, idx) => {
          const dayEvts = eventsByDate[cell.dateStr] || [];
          const visible = dayEvts.slice(0, 3);
          const more = dayEvts.length - 3;
          const row = Math.floor(idx / 7);
          const isFirst = idx % 7 === 0;
          let cls = "calendar-day";
          if (cell.isOutside) cls += " calendar-day--outside";
          if (cell.isToday) cls += " calendar-day--today";
          if (dayEvts.length > 0) cls += " calendar-day--has-events";

          return (
            <React.Fragment key={idx}>
              {isFirst && <div className="calendar-week-num" title={`Week ${weekNums[row]}`}>{weekNums[row]}</div>}
              <div className={cls} onClick={() => onDayClick(cell.dateStr)} id={`day-${cell.dateStr}`} style={{ animationDelay: `${idx * 12}ms` }}>
                <div className="calendar-day-top">
                  <div className="calendar-day-number">{cell.day}</div>
                  {dayEvts.length > 0 && !cell.isOutside && <span className="calendar-day-count">{dayEvts.length}</span>}
                </div>
                <div className="calendar-day-events">
                  {visible.map((ev) => (<EventPill key={ev._id} event={ev} onClick={(e) => { e.stopPropagation(); onEventClick(ev); }} />))}
                  {more > 0 && <div className="event-pill event-pill--more">+{more} more</div>}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
