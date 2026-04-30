"use client";

import { useState, useTransition, useRef, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CalendarGrid from "./CalendarGrid";
import SearchModal from "./SearchModal";
import KeyboardShortcuts from "./KeyboardShortcuts";
import { createEvent, updateEvent, deleteEvent } from "@/app/actions";
import type { CalendarEvent } from "@/types";

const COLORS = ["rose", "sky", "amber", "violet", "emerald", "slate"] as const;

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return `${dayNames[date.getDay()]}, ${MONTHS_SHORT[m - 1]} ${d}`;
}

interface CalendarViewProps {
  year: number;
  month: number;
  events: CalendarEvent[];
  allEvents: CalendarEvent[];
}

export default function CalendarView({ year, month, events, allEvents }: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Modal form state
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("sky");
  const [isPending, startTransition] = useTransition();
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const router = useRouter();
  const searchParams = useSearchParams();

  const isEditing = !!editingEvent;

  const resetForm = () => {
    setTitle("");
    setStartTime("");
    setEndTime("");
    setDescription("");
    setColor("sky");
    setShowDeleteConfirm(false);
  };

  const handleDayClick = (dateStr: string) => {
    setEditingEvent(null);
    resetForm();
    setSelectedDate(dateStr);
  };

  const handleEventClick = (event: CalendarEvent) => {
    setEditingEvent(event);
    setTitle(event.title);
    setStartTime(event.startTime || "");
    setEndTime(event.endTime || "");
    setDescription(event.description || "");
    setColor(event.color || "sky");
    setSelectedDate(event.date);
  };

  const handleCloseModal = () => {
    setSelectedDate(null);
    setEditingEvent(null);
    resetForm();
  };

  useEffect(() => {
    if (selectedDate) {
      titleRef.current?.focus();
    }
  }, [selectedDate]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedDate) handleCloseModal();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  });

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) handleCloseModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !selectedDate) return;

    startTransition(async () => {
      const data = {
        title: title.trim(),
        date: selectedDate,
        startTime,
        endTime,
        description: description.trim(),
        color,
      };

      if (isEditing && editingEvent) {
        await updateEvent(editingEvent._id, data);
      } else {
        await createEvent(data);
      }
      handleCloseModal();
    });
  };

  const handleDelete = () => {
    if (!editingEvent) return;
    startTransition(async () => {
      await deleteEvent(editingEvent._id);
      handleCloseModal();
    });
  };

  // Keyboard shortcut handlers
  const navigate = useCallback((newYear: number, newMonth: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("year", String(newYear));
    params.set("month", String(newMonth));
    router.push(`/?${params.toString()}`);
  }, [router, searchParams]);

  const handlePrevMonth = useCallback(() => {
    if (month === 0) navigate(year - 1, 11);
    else navigate(year, month - 1);
  }, [year, month, navigate]);

  const handleNextMonth = useCallback(() => {
    if (month === 11) navigate(year + 1, 0);
    else navigate(year, month + 1);
  }, [year, month, navigate]);

  const handleGoToToday = useCallback(() => {
    const now = new Date();
    navigate(now.getFullYear(), now.getMonth());
  }, [navigate]);

  const handleNewEvent = useCallback(() => {
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    setEditingEvent(null);
    resetForm();
    setSelectedDate(todayStr);
  }, []);

  const handleSearchEventSelect = useCallback((event: CalendarEvent) => {
    // Navigate to the event's month
    const [y, m] = event.date.split("-").map(Number);
    const params = new URLSearchParams();
    params.set("year", String(y));
    params.set("month", String(m - 1));
    router.push(`/?${params.toString()}`);
    // Open the event for editing
    setTimeout(() => handleEventClick(event), 300);
  }, [router]);

  return (
    <>
      <KeyboardShortcuts
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onToday={handleGoToToday}
        onNewEvent={handleNewEvent}
        onSearch={() => setSearchOpen(true)}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        events={allEvents}
        onEventSelect={handleSearchEventSelect}
      />

      <CalendarGrid
        year={year}
        month={month}
        events={events}
        onDayClick={handleDayClick}
        onEventClick={handleEventClick}
      />

      {selectedDate && (
        <div className="modal-overlay" ref={overlayRef} onClick={handleOverlayClick}>
          <div className="modal" role="dialog" aria-modal="true" id="event-form-modal">
            <div className="modal-header">
              <div>
                <h2 className="modal-title">
                  {isEditing ? "Edit Event" : "New Event"}
                </h2>
                <span className="modal-date-badge">{formatDateLabel(selectedDate)}</span>
              </div>
              <button
                className="modal-close"
                onClick={handleCloseModal}
                aria-label="Close"
                id="modal-close-btn"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form className="modal-body" onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="event-title">
                  Title
                </label>
                <input
                  ref={titleRef}
                  id="event-title"
                  className="form-input"
                  type="text"
                  placeholder="Meeting with team..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={100}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="event-start-time">
                    Start Time
                  </label>
                  <input
                    id="event-start-time"
                    className="form-input"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="event-end-time">
                    End Time
                  </label>
                  <input
                    id="event-end-time"
                    className="form-input"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="event-description">
                  Description
                </label>
                <textarea
                  id="event-description"
                  className="form-textarea"
                  placeholder="Add details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Color</label>
                <div className="color-picker">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`color-swatch color-swatch--${c}${color === c ? " color-swatch--selected" : ""}`}
                      onClick={() => setColor(c)}
                      aria-label={c}
                      id={`color-${c}`}
                    />
                  ))}
                </div>
              </div>

              <div className="form-actions">
                {isEditing && !showDeleteConfirm && (
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={isPending}
                    id="delete-event-btn"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                    Delete
                  </button>
                )}

                {showDeleteConfirm && (
                  <div className="delete-confirm">
                    <span className="delete-confirm-text">Delete this event?</span>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={handleDelete}
                      disabled={isPending}
                      id="confirm-delete-btn"
                    >
                      {isPending ? <span className="loading-spinner" /> : "Yes, delete"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={isPending}
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {!showDeleteConfirm && (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleCloseModal}
                      disabled={isPending}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isPending || !title.trim()}
                      id="save-event-btn"
                    >
                      {isPending ? (
                        <span className="loading-spinner" />
                      ) : isEditing ? (
                        <>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          Update
                        </>
                      ) : (
                        <>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                          Save Event
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
