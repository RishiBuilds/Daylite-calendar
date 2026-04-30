"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { CalendarEvent } from "@/types";

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatDatePretty(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return `${dayNames[date.getDay()]}, ${MONTHS_SHORT[m - 1]} ${d}, ${y}`;
}

function getColorVar(color: string): string {
  const map: Record<string, string> = {
    rose: "var(--color-rose)",
    sky: "var(--color-sky)",
    amber: "var(--color-amber)",
    violet: "var(--color-violet)",
    emerald: "var(--color-emerald)",
    slate: "var(--color-slate)",
  };
  return map[color] || map.sky;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: CalendarEvent[];
  onEventSelect: (event: CalendarEvent) => void;
}

export default function SearchModal({ isOpen, onClose, events, onEventSelect }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = query.trim()
    ? events.filter((ev) => {
        const q = query.toLowerCase();
        return (
          ev.title.toLowerCase().includes(q) ||
          (ev.description || "").toLowerCase().includes(q)
        );
      })
    : events.slice(0, 8);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, filtered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        onEventSelect(filtered[activeIndex]);
        onClose();
      } else if (e.key === "Escape") {
        onClose();
      }
    },
    [filtered, activeIndex, onEventSelect, onClose]
  );

  // Scroll active item into view
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const active = list.children[activeIndex] as HTMLElement;
    if (active) {
      active.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="search-overlay"
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div className="search-modal" role="dialog" aria-modal="true" id="search-modal">
        <div className="search-input-wrap">
          <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            className="search-input"
            type="text"
            placeholder="Search events..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            id="search-input"
          />
          <kbd className="search-kbd">ESC</kbd>
        </div>

        <div className="search-results" ref={listRef}>
          {filtered.length === 0 ? (
            <div className="search-empty">
              <span className="search-empty-icon">🔍</span>
              <span>No events found</span>
            </div>
          ) : (
            filtered.map((ev, idx) => (
              <button
                key={ev._id}
                className={`search-result${idx === activeIndex ? " search-result--active" : ""}`}
                onClick={() => { onEventSelect(ev); onClose(); }}
                onMouseEnter={() => setActiveIndex(idx)}
                id={`search-result-${ev._id}`}
              >
                <span className="search-result-dot" style={{ background: getColorVar(ev.color) }} />
                <div className="search-result-info">
                  <span className="search-result-title">{ev.title}</span>
                  <span className="search-result-meta">
                    {formatDatePretty(ev.date)}
                    {ev.startTime && ` · ${ev.startTime}`}
                    {ev.endTime && ` – ${ev.endTime}`}
                  </span>
                </div>
                <svg className="search-result-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            ))
          )}
        </div>

        <div className="search-footer">
          <span className="search-footer-hint">
            <kbd>↑↓</kbd> navigate
          </span>
          <span className="search-footer-hint">
            <kbd>↵</kbd> select
          </span>
          <span className="search-footer-hint">
            <kbd>esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
