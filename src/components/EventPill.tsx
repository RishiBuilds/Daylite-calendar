import type { CalendarEvent } from "@/types";

export default function EventPill({
  event,
  onClick,
}: {
  event: CalendarEvent;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const colorClass = `event-pill--${event.color || "sky"}`;

  return (
    <div className={`event-pill ${colorClass}`} onClick={onClick} role="button" tabIndex={0}>
      <span className="event-pill-dot" />
      <span className="event-pill-title">{event.title}</span>
      {event.startTime && (
        <span className="event-pill-time">{event.startTime}</span>
      )}
    </div>
  );
}
