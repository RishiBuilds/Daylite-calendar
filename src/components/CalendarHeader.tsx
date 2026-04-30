"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "./ThemeProvider";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function CalendarHeader({
  year,
  month,
}: {
  year: number;
  month: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme, toggleTheme } = useTheme();

  const navigate = (newYear: number, newMonth: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("year", String(newYear));
    params.set("month", String(newMonth));
    router.push(`/?${params.toString()}`);
  };

  const goToPrev = () => {
    if (month === 0) {
      navigate(year - 1, 11);
    } else {
      navigate(year, month - 1);
    }
  };

  const goToNext = () => {
    if (month === 11) {
      navigate(year + 1, 0);
    } else {
      navigate(year, month + 1);
    }
  };

  const goToToday = () => {
    const now = new Date();
    navigate(now.getFullYear(), now.getMonth());
  };

  return (
    <header className="header">
      <div className="header-brand">
        <div className="header-logo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <h1 className="header-title">Daylite</h1>
      </div>

      <nav className="header-nav">
        <button
          className="header-nav-btn"
          onClick={goToPrev}
          aria-label="Previous month"
          id="nav-prev-month"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <span className="header-month-label" id="current-month-label">
          {MONTHS[month]} {year}
        </span>
        <button
          className="header-nav-btn"
          onClick={goToNext}
          aria-label="Next month"
          id="nav-next-month"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
        <button
          className="header-today-btn"
          onClick={goToToday}
          id="nav-today-btn"
        >
          Today
        </button>
      </nav>

      <div className="header-actions">
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          id="theme-toggle-btn"
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          <div className="theme-toggle-track">
            <div className={`theme-toggle-thumb ${theme === "dark" ? "theme-toggle-thumb--dark" : ""}`}>
              {theme === "light" ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </div>
          </div>
        </button>
        <kbd className="header-shortcut-hint" title="Press ? to view all shortcuts">?</kbd>
      </div>
    </header>
  );
}
