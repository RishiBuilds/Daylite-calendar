"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const WEEKDAYS_MINI = ["M", "T", "W", "T", "F", "S", "S"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface MiniCalendarProps {
  currentYear: number;
  currentMonth: number;
  eventDates?: Set<string>;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

function formatDate(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export default function MiniCalendar({ currentYear, currentMonth, eventDates }: MiniCalendarProps) {
  const [viewYear, setViewYear] = useState(currentYear);
  const [viewMonth, setViewMonth] = useState(currentMonth);
  const router = useRouter();

  const today = new Date();
  const todayStr = formatDate(today.getFullYear(), today.getMonth(), today.getDate());

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
  const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);

  const cells: Array<{
    day: number;
    dateStr: string;
    isOutside: boolean;
    isToday: boolean;
    hasEvent: boolean;
  }> = [];

  // Previous month
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const dateStr = formatDate(prevYear, prevMonth, d);
    cells.push({ day: d, dateStr, isOutside: true, isToday: dateStr === todayStr, hasEvent: eventDates?.has(dateStr) || false });
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatDate(viewYear, viewMonth, d);
    cells.push({ day: d, dateStr, isOutside: false, isToday: dateStr === todayStr, hasEvent: eventDates?.has(dateStr) || false });
  }

  // Next month
  const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
  const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const dateStr = formatDate(nextYear, nextMonth, d);
    cells.push({ day: d, dateStr, isOutside: true, isToday: dateStr === todayStr, hasEvent: eventDates?.has(dateStr) || false });
  }

  const isCurrentView = viewYear === currentYear && viewMonth === currentMonth;

  const goPrev = () => {
    if (viewMonth === 0) { setViewYear(viewYear - 1); setViewMonth(11); }
    else { setViewMonth(viewMonth - 1); }
  };

  const goNext = () => {
    if (viewMonth === 11) { setViewYear(viewYear + 1); setViewMonth(0); }
    else { setViewMonth(viewMonth + 1); }
  };

  const handleDayClick = (cell: typeof cells[0]) => {
    const [y, m] = cell.dateStr.split("-").map(Number);
    const params = new URLSearchParams();
    params.set("year", String(y));
    params.set("month", String(m - 1));
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="mini-cal">
      <div className="mini-cal-header">
        <button className="mini-cal-nav" onClick={goPrev} aria-label="Previous month" id="mini-cal-prev">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <span className="mini-cal-title">{MONTHS[viewMonth].slice(0, 3)} {viewYear}</span>
        <button className="mini-cal-nav" onClick={goNext} aria-label="Next month" id="mini-cal-next">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <div className="mini-cal-weekdays">
        {WEEKDAYS_MINI.map((d, i) => (
          <div key={i} className="mini-cal-weekday">{d}</div>
        ))}
      </div>

      <div className="mini-cal-days">
        {cells.map((cell, idx) => {
          let cls = "mini-cal-day";
          if (cell.isOutside) cls += " mini-cal-day--outside";
          if (cell.isToday) cls += " mini-cal-day--today";
          if (!cell.isOutside && isCurrentView) cls += " mini-cal-day--current-month";

          return (
            <button
              key={idx}
              className={cls}
              onClick={() => handleDayClick(cell)}
              id={`mini-day-${cell.dateStr}`}
            >
              <span>{cell.day}</span>
              {cell.hasEvent && <span className="mini-cal-dot" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
