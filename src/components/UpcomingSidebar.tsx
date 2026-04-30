"use client";

import MiniCalendar from "./MiniCalendar";
import type { CalendarEvent } from "@/types";

const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function formatDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date(); const tmr = new Date(today); tmr.setDate(tmr.getDate() + 1);
  if (date.getFullYear()===today.getFullYear()&&date.getMonth()===today.getMonth()&&date.getDate()===today.getDate()) return "Today";
  if (date.getFullYear()===tmr.getFullYear()&&date.getMonth()===tmr.getMonth()&&date.getDate()===tmr.getDate()) return "Tomorrow";
  const dn = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  return `${dn[date.getDay()]}, ${MONTHS_SHORT[m-1]} ${d}`;
}

function formatTime(s?: string, e?: string): string {
  if (!s) return "All day";
  if (e) return `${s} – ${e}`;
  return s;
}

function getColorVar(c: string): string {
  const m: Record<string,string> = { rose:"var(--color-rose)", sky:"var(--color-sky)", amber:"var(--color-amber)", violet:"var(--color-violet)", emerald:"var(--color-emerald)", slate:"var(--color-slate)" };
  return m[c] || m.sky;
}

interface UpcomingSidebarProps {
  events: CalendarEvent[];
  currentYear: number;
  currentMonth: number;
  allEventDates: string[];
}

export default function UpcomingSidebar({ events, currentYear, currentMonth, allEventDates }: UpcomingSidebarProps) {
  const grouped: Record<string, CalendarEvent[]> = {};
  events.forEach((ev) => { if (!grouped[ev.date]) grouped[ev.date] = []; grouped[ev.date].push(ev); });
  const dateKeys = Object.keys(grouped).sort();

  const eventDatesSet = new Set(allEventDates);

  // Stats
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
  const todayCount = events.filter(e => e.date === todayStr).length;

  // This week: next 7 days
  const weekEnd = new Date(today); weekEnd.setDate(weekEnd.getDate() + 7);
  const weekEndStr = `${weekEnd.getFullYear()}-${String(weekEnd.getMonth()+1).padStart(2,"0")}-${String(weekEnd.getDate()).padStart(2,"0")}`;
  const weekCount = events.filter(e => e.date >= todayStr && e.date <= weekEndStr).length;

  return (
    <aside className="sidebar">
      <div className="sidebar-card">
        <MiniCalendar currentYear={currentYear} currentMonth={currentMonth} eventDates={eventDatesSet} />

        <div className="sidebar-stats">
          <div className="sidebar-stat">
            <span className="sidebar-stat-number">{todayCount}</span>
            <span className="sidebar-stat-label">Today</span>
          </div>
          <div className="sidebar-stat">
            <span className="sidebar-stat-number">{weekCount}</span>
            <span className="sidebar-stat-label">This week</span>
          </div>
          <div className="sidebar-stat">
            <span className="sidebar-stat-number">{events.length}</span>
            <span className="sidebar-stat-label">Upcoming</span>
          </div>
        </div>

        <div className="sidebar-header">
          <h2 className="sidebar-title">Upcoming</h2>
          <p className="sidebar-subtitle">{events.length} event{events.length !== 1 ? "s" : ""} coming up</p>
        </div>

        <div className="sidebar-list">
          {dateKeys.length === 0 ? (
            <div className="sidebar-empty">
              <div className="sidebar-empty-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{opacity:0.4}}>
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <p className="sidebar-empty-text">No upcoming events.<br />Click a day to add one!</p>
            </div>
          ) : (
            dateKeys.map((ds) => (
              <div key={ds} className="sidebar-date-group">
                <div className="sidebar-date-label">{formatDateLabel(ds)}</div>
                {grouped[ds].map((ev) => (
                  <div key={ev._id} className="sidebar-event" id={`sidebar-event-${ev._id}`}>
                    <div className="sidebar-event-color" style={{ background: getColorVar(ev.color) }} />
                    <div className="sidebar-event-info">
                      <div className="sidebar-event-title">{ev.title}</div>
                      <div className="sidebar-event-time">{formatTime(ev.startTime, ev.endTime)}</div>
                      {ev.description && <div className="sidebar-event-desc">{ev.description}</div>}
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
