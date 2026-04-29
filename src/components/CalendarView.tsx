"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import CalendarGrid from "./CalendarGrid";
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
}

export default function CalendarView({ year, month, events }: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  // Modal form state
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("sky");
  const [isPending, startTransition] = useTransition();
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const isEditing = !!editingEvent;

  const resetForm = () => {
    setTitle("");
    setStartTime("");
    setEndTime("");
    setDescription("");
    setColor("sky");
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

  return (
    <>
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
                ✕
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
                {isEditing && (
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={handleDelete}
                    disabled={isPending}
                    id="delete-event-btn"
                  >
                    Delete
                  </button>
                )}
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
                    "Update"
                  ) : (
                    "Save Event"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
