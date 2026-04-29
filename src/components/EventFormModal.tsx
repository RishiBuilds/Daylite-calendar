"use client";

import { useState, useTransition, useRef, useEffect } from "react";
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

interface EventFormModalProps {
  date: string;
  event?: CalendarEvent | null;
  onClose: () => void;
}

export default function EventFormModal({ date, event, onClose }: EventFormModalProps) {
  const [title, setTitle] = useState(event?.title || "");
  const [startTime, setStartTime] = useState(event?.startTime || "");
  const [endTime, setEndTime] = useState(event?.endTime || "");
  const [description, setDescription] = useState(event?.description || "");
  const [color, setColor] = useState(event?.color || "sky");
  const [isPending, startTransition] = useTransition();
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const isEditing = !!event;

  useEffect(() => {
    titleRef.current?.focus();

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    startTransition(async () => {
      const data = {
        title: title.trim(),
        date,
        startTime,
        endTime,
        description: description.trim(),
        color,
      };

      if (isEditing && event) {
        await updateEvent(event._id, data);
      } else {
        await createEvent(data);
      }
      onClose();
    });
  };

  const handleDelete = () => {
    if (!event) return;
    startTransition(async () => {
      await deleteEvent(event._id);
      onClose();
    });
  };

  return (
    <div className="modal-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <div className="modal" role="dialog" aria-modal="true" id="event-form-modal">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">
              {isEditing ? "Edit Event" : "New Event"}
            </h2>
            <span className="modal-date-badge">{formatDateLabel(date)}</span>
          </div>
          <button
            className="modal-close"
            onClick={onClose}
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
              onClick={onClose}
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
  );
}
