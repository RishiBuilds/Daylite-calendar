"use client";

import { useRouter, useSearchParams } from "next/navigation";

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
        <div className="header-logo">D</div>
        <h1 className="header-title">Daylite</h1>
      </div>

      <nav className="header-nav">
        <button
          className="header-nav-btn"
          onClick={goToPrev}
          aria-label="Previous month"
          id="nav-prev-month"
        >
          ‹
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
          ›
        </button>
        <button
          className="header-today-btn"
          onClick={goToToday}
          id="nav-today-btn"
        >
          Today
        </button>
      </nav>

      <div style={{ width: 120 }} />
    </header>
  );
}
